/**
 * The autoplay progress line of the base slider. Off, it must leave the saved
 * markup and blockStyle of existing posts as they were.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import styling from '../styling';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const DEFAULTS = Object.fromEntries(
	Object.entries( attributes ).map( ( [ key, value ] ) => [
		key,
		value.default,
	] )
);
const ON = {
	autoplay: true,
	enableAutoplayProgress: { Desktop: true, Tablet: false, Mobile: false },
};
const markup = ( settings ) => serializedBlock( metadata.name, settings );
const css = ( settings ) =>
	styling( { ...DEFAULTS, blockId: 'gslider-test', ...settings } );

describe( 'Base Slider autoplay progress', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	it.each( [
		[ 'by default', { autoplay: true } ],
		[ 'without autoplay', { ...ON, autoplay: false } ],
	] )( 'prints nothing %s', ( name, settings ) => {
		expect( markup( settings ) ).not.toContain( 'autoplay-progress' );
		expect( css( settings ) ).not.toContain( 'autoplay-progress' );
	} );

	it( 'prints a hidden bar and its CSS when enabled', () => {
		expect( markup( ON ) ).toContain(
			'<div class="gslider-autoplay-progress bottom" aria-hidden="true"><div class="gslider-autoplay-progress-fill"></div></div>'
		);
		expect( css( ON ) ).toContain( 'prefers-reduced-motion: reduce' );
	} );

	it( 'keeps a visible bar when position, color and height are empty', () => {
		const empty = {
			...ON,
			autoplayProgressPosition: '',
			autoplayProgressColor: '',
			autoplayProgressHeight: { Desktop: '' },
		};

		expect( markup( empty ) ).toContain(
			'gslider-autoplay-progress bottom'
		);
		expect( css( empty ) ).toContain( 'background-color: #007cba;' );
		expect( css( empty ) ).toContain( 'height: 3px;' );
	} );
} );
