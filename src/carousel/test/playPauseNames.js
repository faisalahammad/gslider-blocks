/**
 * The names and icons a saved play/pause button gets on the page.
 */

/**
 * WordPress dependencies
 */
import { renderToString } from '@wordpress/element';

/**
 * Internal dependencies
 */
import initPlayPause from '../playPause';
import { createPlayPause, namePlayPause } from '../playPauseNames';
import PlayPauseButton from '../PlayPauseButton';

const LABELS = { pause: 'Pausar', play: 'Reproducir' };

const page = ( html ) => {
	document.body.innerHTML = `<div class="wrapper"><div class="swiper">${ html }<div class="swiper-wrapper"></div></div></div>`;
	return document.querySelector( '.gslider-play-pause' );
};
const savedButton = () => page( renderToString( <PlayPauseButton /> ) );
const namesOf = ( button ) =>
	[ 'aria-label', 'data-label-pause', 'data-label-play' ].map( ( name ) =>
		button.getAttribute( name )
	);

describe( 'createPlayPause', () => {
	it( 'makes the button that is saved', () => {
		expect( createPlayPause().outerHTML ).toBe( savedButton().outerHTML );
	} );
} );

describe( 'namePlayPause', () => {
	it( 'makes a saved button the same as the preview', () => {
		const button = savedButton();
		namePlayPause( button, LABELS );
		const named = button.cloneNode( true );
		const preview = page(
			renderToString(
				<PlayPauseButton
					labelPause={ LABELS.pause }
					labelPlay={ LABELS.play }
				/>
			)
		);
		expect( named.isEqualNode( preview ) ).toBe( true );
	} );

	it.each( [
		[ 'no names', undefined, 'Pause carousel', 'Play carousel' ],
		[ 'an empty object', {}, 'Pause carousel', 'Play carousel' ],
		[ 'one name', { play: 'Reproducir' }, 'Pause carousel', 'Reproducir' ],
		[
			'values that are no text',
			{ pause: 7, play: { a: 1 } },
			'Pause carousel',
			'Play carousel',
		],
		[
			'empty text',
			{ pause: '', play: ' ' },
			'Pause carousel',
			'Play carousel',
		],
	] )( 'falls back to English with %s', ( name, labels, pause, play ) => {
		const button = savedButton();
		namePlayPause( button, labels );
		expect( namesOf( button ) ).toEqual( [ pause, pause, play ] );
		expect( button.classList.contains( 'is-unnamed' ) ).toBe( false );
	} );

	it( 'writes a name as text', () => {
		const button = savedButton();
		const pause = '"><img src=x onerror=alert(1)>';
		namePlayPause( button, { ...LABELS, pause } );
		expect( namesOf( button ) ).toEqual( [ pause, pause, LABELS.play ] );
		expect( document.querySelector( 'img' ) ).toBeNull();
	} );

	it( 'leaves a button with names as it is', () => {
		const button = page(
			renderToString(
				<PlayPauseButton labelPause="Pause it" labelPlay="Play it" />
			)
		);
		const before = button.outerHTML;
		namePlayPause( button, LABELS );
		expect( button.outerHTML ).toBe( before );
	} );

	it( 'does not add icons twice', () => {
		const button = savedButton();
		button.innerHTML =
			'<svg class="gslider-play-pause-icon is-pause"></svg><svg class="gslider-play-pause-icon is-play"></svg>';
		namePlayPause( button, LABELS );
		expect( button.children ).toHaveLength( 2 );

		const saved = savedButton();
		namePlayPause( saved, LABELS );
		namePlayPause( saved, LABELS );
		expect( saved.children ).toHaveLength( 2 );
	} );

	it( 'fits the code that runs the button', () => {
		window.matchMedia = () => ( {
			matches: false,
			addEventListener: () => {},
		} );
		const button = savedButton();
		const wrapper = document.querySelector( '.wrapper' );
		const autoplay = {
			running: true,
			start: jest.fn(),
			stop: jest.fn(),
		};
		document.querySelector( '.swiper' ).swiper = {
			autoplay,
			params: { autoplay: { enabled: true } },
		};

		namePlayPause( button, LABELS );
		initPlayPause( wrapper );
		expect( button.hidden ).toBe( false );
		expect( button.getAttribute( 'aria-label' ) ).toBe( 'Pausar' );

		button.click();
		expect( autoplay.stop ).toHaveBeenCalledTimes( 1 );
		expect( wrapper.classList.contains( 'is-paused' ) ).toBe( true );
		expect( button.getAttribute( 'aria-label' ) ).toBe( 'Reproducir' );

		button.click();
		expect( autoplay.start ).toHaveBeenCalledTimes( 1 );
		expect( wrapper.classList.contains( 'is-paused' ) ).toBe( false );
		expect( button.getAttribute( 'aria-label' ) ).toBe( 'Pausar' );
	} );
} );
