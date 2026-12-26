/**
 * Internal dependencies
 */
import { shapeDividers } from '../shapeDividerMarkup';
import { SHAPE_DIVIDER_PATHS, fillShapeDividers } from '../shapeDividerPaths';
import { getShapeDividersCss } from '../styling/shapeDividers';
import baseAttributes from '../../blocks/base/attributes';
import imageAttributes from '../../blocks/image-slider/attributes';

const ON = { Desktop: true, Tablet: false, Mobile: false };

describe( 'Shape dividers', () => {
	it.each( [
		[ 'base', baseAttributes ],
		[ 'image slider', imageAttributes ],
	] )( 'are off by default in the %s block', ( name, definitions ) => {
		const attributes = Object.fromEntries(
			Object.entries( definitions ).map( ( [ key, value ] ) => [
				key,
				value.default,
			] )
		);

		expect( shapeDividers( attributes, 'front' ) ).toEqual( [
			null,
			null,
		] );
		expect( shapeDividers( attributes, 'behind' ) ).toEqual( [
			null,
			null,
		] );
		expect(
			getShapeDividersCss( '.a > .swiper', attributes, 'Desktop' )
		).toBe( '' );
	} );

	it( 'are saved as an empty element in the chosen place', () => {
		const attributes = {
			enableTopDivider: ON,
			topDividerShape: 'tilt',
			topDividerLayer: 'behind',
		};
		const [ top, bottom ] = shapeDividers( attributes, 'behind' );

		expect( top.props ).toEqual( {
			className: 'gslider-shape-divider gslider-shape-divider-top',
			'data-shape': 'tilt',
		} );
		expect( bottom ).toBeNull();
		expect( shapeDividers( attributes, 'front' )[ 0 ] ).toBeNull();
	} );

	it( 'are drawn once on the page, only for known shapes', () => {
		const root = document.createElement( 'div' );
		root.innerHTML =
			'<div class="gslider-shape-divider" data-shape="tilt"></div><div class="gslider-shape-divider" data-shape="toString"></div>';

		fillShapeDividers( root );
		fillShapeDividers( root );

		const [ known, unknown ] = root.children;
		expect( known.getAttribute( 'aria-hidden' ) ).toBe( 'true' );
		expect( known.querySelectorAll( 'svg' ) ).toHaveLength( 1 );
		expect( known.querySelector( 'path' ).getAttribute( 'd' ) ).toBe(
			SHAPE_DIVIDER_PATHS.tilt
		);
		expect( unknown.childNodes ).toHaveLength( 0 );
	} );

	it( 'flip, invert, fall back and hide per device', () => {
		const attributes = {
			enableBottomDivider: ON,
			bottomDividerColor: '',
			bottomDividerHeight: { Desktop: '80' },
			bottomDividerFlip: ON,
			bottomDividerInvert: ON,
		};
		const desktop = getShapeDividersCss(
			'.a > .swiper',
			attributes,
			'Desktop'
		);

		expect( desktop ).toContain(
			'.a > .swiper .gslider-shape-divider-bottom'
		);
		// Inverted and on the bottom edge: the two vertical flips cancel out.
		expect( desktop ).toContain( 'scale(-1, 1)' );
		expect( desktop ).toContain( 'height: 80px;' );
		expect( desktop ).toContain( 'fill: #ffffff;' );
		expect(
			getShapeDividersCss( '.a > .swiper', attributes, 'Mobile' )
		).toContain( 'display: none;' );
	} );
} );
