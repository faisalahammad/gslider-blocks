/**
 * Internal dependencies
 */
import initVideoBackgrounds from '../videoBackground';
import { getVideoFileUrl } from '../VideoBackgroundMarkup';

const slide =
	'<div class="swiper-slide"><div><video class="gslider-video-bg"></video>' +
	'<button type="button" class="gslider-video-toggle" hidden></button></div></div>';

/**
 * Two slides with a video, and a Swiper stand-in.
 *
 * @param {boolean} reduced Whether the visitor asks for reduced motion.
 * @return {Object} Videos, buttons and the slide change.
 */
const render = ( reduced = false ) => {
	window.matchMedia = () => ( {
		matches: reduced,
		addEventListener: () => {},
	} );
	document.body.innerHTML = `<div id="wrapper"><div class="swiper">${ slide }${ slide }</div></div>`;

	const videos = [ ...document.querySelectorAll( 'video' ) ];
	videos.forEach( ( video ) => {
		let paused = true;
		Object.defineProperty( video, 'paused', { get: () => paused } );
		video.play = jest.fn( () => {
			paused = false;
			return Promise.resolve();
		} );
		video.pause = jest.fn( () => {
			paused = true;
		} );
	} );

	let change;
	const swiper = {
		el: document.querySelector( '.swiper' ),
		slides: [ ...document.querySelectorAll( '.swiper-slide' ) ],
		activeIndex: 0,
		params: {},
		isHorizontal: () => true,
		on: ( events, callback ) => {
			if ( events.startsWith( 'slideChange' ) ) {
				change = callback;
			}
		},
	};
	swiper.el.swiper = swiper;
	initVideoBackgrounds( document.getElementById( 'wrapper' ), swiper );

	return {
		videos,
		buttons: [ ...document.querySelectorAll( 'button' ) ],
		goTo: ( index ) => {
			swiper.activeIndex = index;
			change();
		},
	};
};

describe( 'video backgrounds', () => {
	it( 'plays only the video of the active slide', () => {
		const { videos, buttons, goTo } = render();
		expect( videos.map( ( video ) => video.paused ) ).toEqual( [
			false,
			true,
		] );
		expect( buttons.map( ( button ) => button.hidden ) ).toEqual( [
			false,
			true,
		] );

		goTo( 1 );
		expect( videos.map( ( video ) => video.paused ) ).toEqual( [
			true,
			false,
		] );
	} );

	it( 'keeps the pause of the visitor', () => {
		const { videos, buttons, goTo } = render();
		buttons[ 0 ].click();
		goTo( 1 );
		goTo( 0 );
		expect( videos[ 0 ].paused ).toBe( true );
		expect( buttons[ 0 ].getAttribute( 'aria-label' ) ).toBe(
			'Play video'
		);
	} );

	it( 'starts nothing on its own with reduced motion', () => {
		const { videos, buttons } = render( true );
		expect( videos[ 0 ].play ).not.toHaveBeenCalled();
		buttons[ 0 ].click();
		expect( videos[ 0 ].paused ).toBe( false );
	} );

	it( 'takes http and https URLs only', () => {
		expect( getVideoFileUrl( 'https://example.com/a.mp4' ) ).toBe(
			'https://example.com/a.mp4'
		);
		expect( getVideoFileUrl( 'javascript:alert(1)' ) ).toBe( '' );
		expect( getVideoFileUrl( 'data:video/mp4;base64,AA' ) ).toBe( '' );
	} );
} );
