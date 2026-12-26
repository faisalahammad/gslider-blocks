/**
 * Internal dependencies
 */
import { initEmbedVideos } from '../embedVideo';
import { initVideoPlayback, pauseVideosIn } from '../videoPlayback';

const POSTER = 'https://example.org/poster.jpg';
const box = ( player = '<video></video>', type = 'file', alt = 'A clip' ) =>
	`<div class="gslider-embed-video" data-embed-type="${ type }" data-embed-id="https://example.org/clip.mp4"><img class="gslider-embed-video-poster" src="${ POSTER }" alt="${ alt }" /><button class="gslider-embed-video-play"></button>${ player }</div>`;
const READY = '<iframe data-loaded="true" data-ready="true"></iframe>';

const show = ( inScope, outside = '' ) => {
	document.body.innerHTML = `<div class="video-scope">${ inScope }</div><div class="other-scope">${ outside }</div>`;
	return [ ...document.querySelectorAll( 'video' ) ];
};
// Neither event bubbles in a browser.
const send = ( video, type ) => video.dispatchEvent( new window.Event( type ) );
const messagesOf = ( iframe ) =>
	jest
		.spyOn( iframe.contentWindow, 'postMessage' )
		.mockImplementation( () => {} ).mock.calls;

describe( 'playback rules for videos in sliders', () => {
	let pause;
	const paused = () => pause.mock.contexts;

	beforeAll( () => {
		initEmbedVideos( '.video-scope' );
		initVideoPlayback( '.video-scope' );
	} );
	beforeEach( () => {
		pause = jest
			.spyOn( window.HTMLMediaElement.prototype, 'pause' )
			.mockImplementation( () => {} );
	} );
	afterEach( () => jest.restoreAllMocks() );

	it( 'pauses the other videos when one starts', () => {
		const [ first, second, third ] = show(
			box() +
				box() +
				box() +
				box( READY, 'youtube' ) +
				box( READY, 'vimeo' ),
			box()
		);
		const [ youtube, vimeo ] = [
			...document.querySelectorAll( 'iframe' ),
		].map( messagesOf );
		send( second, 'play' );
		expect( paused() ).toEqual( [ first, third ] );
		expect( youtube ).toEqual( [
			[
				expect.stringContaining( 'pauseVideo' ),
				'https://www.youtube-nocookie.com',
			],
		] );
		expect( vimeo ).toEqual( [
			[ '{"method":"pause"}', 'https://player.vimeo.com' ],
		] );
	} );

	it( 'sends nothing to a player that has not answered', () => {
		const [ video ] = show( box() + box( '<iframe></iframe>', 'youtube' ) );
		const messages = messagesOf( document.querySelector( 'iframe' ) );
		send( video, 'play' );
		expect( messages ).toEqual( [] );
	} );

	it( 'leaves videos outside the scope and the boxes alone', () => {
		const [ plain, inOther ] = show( '<video></video>', box() );
		[ plain, inOther ].forEach( ( video ) => {
			send( video, 'play' );
			send( video, 'loadstart' );
			expect( video.poster ).toBe( '' );
			expect( video.className ).toBe( '' );
		} );
		expect( pause ).not.toHaveBeenCalled();
	} );

	it( 'pauses the others on a press on a play button, not the new one', () => {
		const [ playing ] = show( box() + box( '' ) );
		const button = document.querySelectorAll( 'button' )[ 1 ];
		button.click();
		expect( document.querySelectorAll( 'video' ) ).toHaveLength( 2 );
		expect( paused() ).toEqual( [ playing ] );
	} );

	it( 'does nothing for the click at the end of a drag', () => {
		show( box() + box( '' ) );
		const scope = document.querySelector( '.video-scope' );
		scope.addEventListener( 'click', ( event ) => event.preventDefault() );
		document.querySelectorAll( 'button' )[ 1 ].click();
		expect( pause ).not.toHaveBeenCalled();
	} );

	it( 'gives a player its poster and its name', () => {
		const [ video ] = show( box() );
		send( video, 'loadstart' );
		expect( video.poster ).toBe( POSTER );
		expect( video.getAttribute( 'aria-label' ) ).toBe( 'A clip' );
	} );

	it( 'marks the slide of a video file', () => {
		const [ video ] = show(
			`<div class="swiper-slide">${ box() }</div><div class="swiper-slide">${ box(
				READY,
				'youtube'
			) }</div>`
		);
		send( video, 'loadstart' );
		expect(
			[ ...document.querySelectorAll( '.swiper-slide' ) ].map(
				( slide ) => slide.classList.contains( 'has-video-player' )
			)
		).toEqual( [ true, false ] );
	} );

	it.each( [
		[ 'the controls of a high player', 300, 230, 'touch', false, true ],
		[ 'its picture with a finger', 300, 210, 'touch', true, false ],
		[ 'its picture with a mouse', 300, 210, 'mouse', true, true ],
		[ 'the picture of a low player', 100, 40, 'touch', true, false ],
		[ 'the controls of a low player', 100, 60, 'touch', false, true ],
	] )(
		'a press on %s',
		( name, height, clientY, pointerType, reaches, keepsFocus ) => {
			const [ video ] = show( box( '<video tabindex="0"></video>' ) );
			send( video, 'loadstart' );
			video.getBoundingClientRect = () => ( { bottom: height, height } );
			video.focus();
			const seen = jest.fn();
			document
				.querySelector( '.video-scope' )
				.addEventListener( 'pointerdown', seen );
			const press = new window.MouseEvent( 'pointerdown', {
				bubbles: true,
				cancelable: true,
				clientY,
			} );
			Object.assign( press, { pointerType } );
			video.dispatchEvent( press );
			expect( seen ).toHaveBeenCalledTimes( reaches ? 1 : 0 );
			expect( press.defaultPrevented ).toBe( false );
			expect( document.activeElement === video ).toBe( keepsFocus );
		}
	);

	it( 'keeps a poster and a name that are there, and adds no empty name', () => {
		const [ own, unnamed ] = show(
			box(
				'<video poster="https://example.org/own.jpg" aria-label="Own"></video>'
			) + box( '<video></video>', 'file', '' )
		);
		send( own, 'loadstart' );
		send( unnamed, 'loadstart' );
		expect( own.poster ).toBe( 'https://example.org/own.jpg' );
		expect( own.getAttribute( 'aria-label' ) ).toBe( 'Own' );
		expect( unnamed.hasAttribute( 'aria-label' ) ).toBe( false );
	} );

	it( 'keeps the left and right arrow keys on a player from the slider', () => {
		const [ video, outside ] = show( box(), box() );
		send( video, 'loadstart' );
		send( outside, 'loadstart' );
		const seek = jest.fn();
		video.addEventListener( 'keydown', seek );
		const seen = jest.fn();
		const listener = ( { key } ) => seen( key );
		document.addEventListener( 'keydown', listener );
		const press = ( element, key ) => {
			const event = new window.KeyboardEvent( 'keydown', {
				key,
				bubbles: true,
				cancelable: true,
			} );
			element.dispatchEvent( event );
			// So the player still seeks.
			expect( event.defaultPrevented ).toBe( false );
		};
		press( video, 'ArrowLeft' );
		press( video, 'ArrowRight' );
		expect( seen ).not.toHaveBeenCalled();
		expect( seek ).toHaveBeenCalledTimes( 2 );
		press( video, 'ArrowUp' );
		press( document.querySelector( 'button' ), 'ArrowLeft' );
		press( outside, 'ArrowRight' );
		expect( seen.mock.calls ).toEqual( [
			[ 'ArrowUp' ],
			[ 'ArrowLeft' ],
			[ 'ArrowRight' ],
		] );
		document.removeEventListener( 'keydown', listener );
	} );

	it( 'pauses every video inside an element', () => {
		const [ first, second ] = show(
			box() + box() + box( READY, 'vimeo' ),
			box()
		);
		const messages = messagesOf( document.querySelector( 'iframe' ) );
		pauseVideosIn( document.querySelector( '.video-scope' ) );
		expect( paused() ).toEqual( [ first, second ] );
		expect( messages ).toHaveLength( 1 );
	} );

	it( 'is set up once for a selector', () => {
		const listen = jest.spyOn( document, 'addEventListener' );
		initVideoPlayback( '.video-scope' );
		expect( listen ).not.toHaveBeenCalled();
	} );
} );
