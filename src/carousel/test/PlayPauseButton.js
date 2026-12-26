/**
 * The button a static block saves, and its preview in the editor.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * WordPress dependencies
 */
import { renderToString } from '@wordpress/element';

/**
 * Internal dependencies
 */
import PlayPauseButton from '../PlayPauseButton';
import { expectFrozenFile } from '../../test/helpers/frozenFile';

/** What NavigationBuilder::render_play_pause() prints in English. */
const PHP_BUTTON =
	'<button type="button" class="gslider-play-pause" aria-label="Pause carousel"' +
	' data-label-pause="Pause carousel" data-label-play="Play carousel">' +
	'<svg class="gslider-play-pause-icon is-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' +
	'<svg class="gslider-play-pause-icon is-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>' +
	'</button>';

const NAMES = { labelPause: 'Pause carousel', labelPlay: 'Play carousel' };

const elementOf = ( html ) => {
	const { body } = document.implementation.createHTMLDocument();
	body.innerHTML = html;
	expect( body.children ).toHaveLength( 1 );
	return body.firstElementChild;
};

describe( 'PlayPauseButton', () => {
	it( 'keeps the form that is stored in posts', () => {
		const file = path.join( __dirname, 'fixtures/play-pause-button.html' );
		expect( () =>
			expectFrozenFile( file, renderToString( <PlayPauseButton /> ) )
		).not.toThrow();
	} );

	it( 'saves an empty button without a name', () => {
		const button = elementOf( renderToString( <PlayPauseButton /> ) );
		expect( button.childNodes ).toHaveLength( 0 );
		expect( button.getAttributeNames().sort() ).toEqual( [
			'class',
			'type',
		] );
		expect( [ ...button.classList ] ).toEqual( [
			'gslider-play-pause',
			'is-unnamed',
		] );
	} );

	it( 'previews the button that PHP prints', () => {
		const button = elementOf(
			renderToString( <PlayPauseButton { ...NAMES } /> )
		);
		expect( button.isEqualNode( elementOf( PHP_BUTTON ) ) ).toBe( true );
	} );

	it( 'names what a press does next', () => {
		const nameOf = ( paused ) =>
			elementOf(
				renderToString(
					<PlayPauseButton { ...NAMES } paused={ paused } />
				)
			).getAttribute( 'aria-label' );
		expect( nameOf( false ) ).toBe( 'Pause carousel' );
		expect( nameOf( true ) ).toBe( 'Play carousel' );
	} );

	it( 'passes a click on the preview on', () => {
		const onClick = jest.fn();
		const { props } = PlayPauseButton( { ...NAMES, onClick } );
		props.onClick();
		expect( onClick ).toHaveBeenCalledTimes( 1 );
	} );
} );
