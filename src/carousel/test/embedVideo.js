/**
 * Internal dependencies
 */
import {
	initEmbedVideos,
	parseVideo,
	pauseAllEmbedVideos,
	pauseEmbedVideos,
	syncEmbedVideos,
} from '../embedVideo';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

/*
 * The same links as tests/phpunit/Carousel/EmbedVideoBuilderTest.php, so
 * the editor preview and the server read a video field the same way.
 */
describe( 'Shared video facade: parseVideo', () => {
	it.each( [
		'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42',
		'https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
		'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
		'https://youtu.be/dQw4w9WgXcQ?si=abc',
		'https://www.youtube.com/shorts/dQw4w9WgXcQ',
		'https://www.youtube.com/embed/dQw4w9WgXcQ',
		'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
		'  https://www.youtube.com/live/dQw4w9WgXcQ  ',
	] )( 'YouTube: %s', ( link ) => {
		expect( parseVideo( link ) ).toEqual( {
			type: 'youtube',
			id: 'dQw4w9WgXcQ',
		} );
	} );

	it( 'reads Vimeo links with the hash of an unlisted video', () => {
		expect( parseVideo( 'https://vimeo.com/76979871' ) ).toEqual( {
			type: 'vimeo',
			id: '76979871',
		} );
		expect( parseVideo( 'https://vimeo.com/76979871/a1b2c3d4e5' ) ).toEqual(
			{ type: 'vimeo', id: '76979871/a1b2c3d4e5' }
		);
		expect(
			parseVideo(
				'https://player.vimeo.com/video/76979871?h=a1b2c3&badge=0'
			)
		).toEqual( { type: 'vimeo', id: '76979871/a1b2c3' } );
		expect( parseVideo( 'https://vimeo.com/channels/staffpicks' ) ).toBe(
			null
		);
	} );

	it( 'reads video files', () => {
		expect(
			parseVideo( 'https://example.org/wp-content/uploads/demo.mp4' )
		).toEqual( {
			type: 'file',
			id: 'https://example.org/wp-content/uploads/demo.mp4',
		} );
		expect( parseVideo( 'http://example.org/clip.WEBM?v=2' )?.type ).toBe(
			'file'
		);
		expect( parseVideo( 'https://example.org/photo.jpg' ) ).toBe( null );
	} );

	it.each( [
		'',
		'not a link',
		'/clip.mp4',
		'javascript:alert(1)//x.mp4',
		'ftp://example.org/clip.mp4',
		'https://example.org/page',
		'https://www.youtube.com/watch?v=short',
	] )( 'gives nothing for "%s"', ( link ) => {
		expect( parseVideo( link ) ).toBe( null );
	} );
} );

describe( 'Shared video facade: pauseAllEmbedVideos', () => {
	const slide = ( type, player ) =>
		`<div class="swiper-slide"><div class="gslider-embed-video" data-embed-type="${ type }"><img class="gslider-embed-video-poster" alt="" hidden /><button class="gslider-embed-video-play" hidden></button>${ player }</div></div>`;
	const createSwiper = ( slides, autoplay = false ) => {
		document.body.innerHTML = `<div class="swiper">${ slides }</div>`;
		const el = document.querySelector( '.swiper' );
		return {
			el,
			slides: [ ...el.querySelectorAll( '.swiper-slide' ) ],
			activeIndex: 0,
			params: { autoplay },
			autoplay: { start: jest.fn() },
		};
	};
	const READY = '<iframe data-loaded="true" data-ready="true"></iframe>';

	it( 'pauses a file and both players, also in view', () => {
		const swiper = createSwiper(
			slide( 'file', '<video></video>' ) +
				slide( 'youtube', READY ) +
				slide( 'vimeo', READY )
		);
		const pause = jest.fn();
		document.querySelector( 'video' ).pause = pause;
		const posts = [ ...document.querySelectorAll( 'iframe' ) ].map(
			( { contentWindow } ) =>
				jest
					.spyOn( contentWindow, 'postMessage' )
					.mockImplementation( () => {} )
		);
		pauseAllEmbedVideos( swiper );
		expect( pause ).toHaveBeenCalledTimes( 1 );
		expect( posts[ 0 ].mock.calls ).toEqual( [
			[
				expect.stringContaining( 'pauseVideo' ),
				'https://www.youtube-nocookie.com',
			],
		] );
		expect( posts[ 1 ].mock.calls ).toEqual( [
			[ expect.stringContaining( 'pause' ), 'https://player.vimeo.com' ],
		] );
	} );

	it( 'puts the play button back for a player that is not ready', () => {
		const swiper = createSwiper( slide( 'youtube', '<iframe></iframe>' ) );
		pauseAllEmbedVideos( swiper );
		expect( document.querySelector( 'iframe' ) ).toBe( null );
		expect( document.querySelector( 'button' ).hidden ).toBe( false );
		expect( document.querySelector( 'img' ).hidden ).toBe( false );
	} );

	it.each( [
		[ 'starts autoplay that a video stopped', true, true, 1 ],
		[ 'starts none where it is off', false, true, 0 ],
		[ 'leaves autoplay that no video stopped', true, false, 0 ],
	] )( '%s', ( name, autoplay, isStopped, times ) => {
		const swiper = createSwiper( slide( 'youtube', READY ), autoplay );
		if ( isStopped ) {
			swiper.el.dataset.embedAutoplayStopped = 'true';
		}
		pauseAllEmbedVideos( swiper );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( times );
		expect( swiper.el.dataset.embedAutoplayStopped ).toBe( undefined );
	} );
} );

describe( 'Shared video facade: a video file', () => {
	const URL = 'https://example.org/clip.mp4';
	const facade = ( id = URL ) => {
		document.body.innerHTML = `<div class="file-scope"><div class="gslider-embed-video" data-embed-type="file" data-embed-id="${ id }"><img class="gslider-embed-video-poster" alt="" /><button class="gslider-embed-video-play"></button></div></div>`;
		return document.querySelector( 'button' );
	};
	beforeAll( () => initEmbedVideos( '.file-scope' ) );

	it( 'becomes a player on a click', () => {
		const button = facade();
		expect( document.querySelector( 'video' ) ).toBe( null );
		button.click();
		const video = document.querySelector( 'video' );
		expect( video.src ).toBe( URL );
		expect( video.controls ).toBe( true );
		expect( video.autoplay ).toBe( true );
		expect( video.playsInline ).toBe( true );
		expect( video.previousElementSibling ).toBe( button );
		expect( button.hidden ).toBe( true );
		expect( document.querySelector( 'img' ).hidden ).toBe( true );
	} );

	it.each( [
		'',
		'/clip.mp4',
		'javascript:alert(1)',
		'https://a.b/c d.mp4',
	] )( 'stays as it is with "%s"', ( id ) => {
		const button = facade( id );
		button.click();
		expect( document.querySelector( 'video' ) ).toBe( null );
		expect( button.hidden ).toBe( false );
		expect( document.querySelector( 'img' ).hidden ).toBe( false );
	} );

	it.each( [
		[ 'is paused outside the view', 0, false, 1 ],
		[ 'goes on in view', 1, true, 0 ],
	] )( '%s', ( name, activeIndex, hasVisible, times ) => {
		document.body.innerHTML =
			'<div class="swiper-slide"></div><div class="swiper-slide"><div class="gslider-embed-video"><video></video></div></div>';
		const video = document.querySelector( 'video' );
		video.pause = jest.fn();
		expect(
			pauseEmbedVideos( {
				slides: [ ...document.querySelectorAll( '.swiper-slide' ) ],
				activeIndex,
				slidesPerViewDynamic: () => 1,
			} )
		).toBe( hasVisible );
		expect( video.pause ).toHaveBeenCalledTimes( times );
	} );

	it( 'counts the slides of a column as one with rows', () => {
		document.body.innerHTML =
			'<div class="swiper-slide"></div><div class="swiper-slide"></div><div class="swiper-slide"></div><div class="swiper-slide"><div class="gslider-embed-video"><video></video></div></div>';
		document.querySelector( 'video' ).pause = jest.fn();
		const isShownAt = ( activeIndex ) =>
			pauseEmbedVideos( {
				slides: [ ...document.querySelectorAll( '.swiper-slide' ) ],
				params: { grid: { rows: 2 } },
				activeIndex,
				slidesPerViewDynamic: () => 1,
			} );
		expect( isShownAt( 1 ) ).toBe( true );
		expect( isShownAt( 0 ) ).toBe( false );
	} );

	it( 'is paused in an older Swiper, whose autoplay goes on without it', () => {
		document.body.innerHTML = `<div class="swiper" data-embed-autoplay-stopped="true">${ '<div class="swiper-slide"><div class="gslider-embed-video"><video></video></div></div>'.repeat(
			2
		) }</div>`;
		const videos = [ ...document.querySelectorAll( 'video' ) ];
		videos.forEach( ( video ) => ( video.pause = jest.fn() ) );
		const slides = [ ...document.querySelectorAll( '.swiper-slide' ) ];
		const swiper = {
			el: document.querySelector( '.swiper' ),
			slides: olderSwiperList( slides ),
			activeIndex: 1,
			slidesPerViewDynamic: () => 1,
			params: { autoplay: { delay: 3000 } },
			autoplay: { start: jest.fn() },
		};
		syncEmbedVideos( swiper );
		expect( videos[ 0 ].pause ).toHaveBeenCalledTimes( 1 );
		expect( videos[ 1 ].pause ).not.toHaveBeenCalled();
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();

		videos[ 1 ].remove();
		syncEmbedVideos( swiper );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );

		pauseAllEmbedVideos( swiper );
		expect( videos[ 0 ].pause ).toHaveBeenCalledTimes( 3 );
	} );
} );
