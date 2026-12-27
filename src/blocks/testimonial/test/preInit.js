/**
 * The size of a slide before Swiper starts.
 */

/**
 * WordPress dependencies
 */
import { getSaveContent } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import { preInitDeclarations } from '../pre-init';
import save from '../save';
import generateStyle from '../styling';
import { registerForTest } from '../../../test/helpers/savedContent';

const DEFAULTS = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, schema ] ) => [
		name,
		schema.default,
	] )
);
const BREAKPOINTS = { Desktop: 1025, Tablet: 768, Mobile: 0 };
const DEVICES = Object.keys( BREAKPOINTS );
const carousel = ( set ) => ( { ...DEFAULTS, sliderType: 'carousel', ...set } );
const print = ( set, device = 'Desktop' ) =>
	preInitDeclarations( { ...DEFAULTS, ...set }, device );

/**
 * The columns and the gap save.js gives Swiper on a device.
 *
 * @param {Object} set    Block attributes.
 * @param {string} device `Desktop`, `Tablet` or `Mobile`.
 * @return {Object} The breakpoint of the device.
 */
const swiperValues = ( set, device ) => {
	const holder = document.createElement( 'div' );
	holder.innerHTML = getSaveContent( metadata.name, set );
	return JSON.parse( holder.firstChild.dataset.swiperSettings ).breakpoints[
		BREAKPOINTS[ device ]
	];
};

describe( 'the layout of a testimonial before Swiper starts', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	it.each( [
		[ 'the default columns', {} ],
		[
			'columns and gaps per device',
			{
				carouselPerColumn: { Desktop: 4, Tablet: '3', Mobile: 2 },
				carouselPerColumnGap: { Desktop: 40, Tablet: '10', Mobile: 5 },
			},
		],
		[
			'a gap of 0',
			{ carouselPerColumnGap: { Desktop: 0, Tablet: 0, Mobile: 0 } },
		],
		[
			'values for one device only',
			{
				carouselPerColumn: { Desktop: 3 },
				carouselPerColumnGap: { Desktop: 30 },
			},
		],
	] )( 'has the columns and the gap of Swiper with %s', ( name, set ) => {
		for ( const device of DEVICES ) {
			const { slidesPerView, spaceBetween } = swiperValues(
				carousel( set ),
				device
			);
			expect( preInitDeclarations( carousel( set ), device ) ).toBe(
				`--gslider-per-view: ${ slidesPerView }; --gslider-gap: ${ spaceBetween }px;`
			);
		}
	} );

	it( 'shows one slide where the type is not a carousel', () => {
		const columns = { Desktop: 3, Tablet: 3, Mobile: 3 };
		expect( print( { carouselPerColumn: columns } ) ).toBe(
			'--gslider-per-view: 1; --gslider-gap: 0px;'
		);
	} );

	it( 'puts the slides of a vertical slider below each other', () => {
		const vertical = { sliderType: 'carousel', direction: 'vertical' };
		expect( print( vertical ) ).toBe(
			'--gslider-per-view: 1; --gslider-gap: 0px; --gslider-slide-flow: column; --gslider-slide-space: 20px; --gslider-slide-height: calc((500px - 20px) / 2);'
		);
		expect( print( vertical, 'Mobile' ) ).toContain(
			'--gslider-slide-height: calc((350px - 0px) / 1);'
		);
	} );

	it( 'uses the height of the larger device where one gives no CSS', () => {
		const set = {
			direction: 'vertical',
			verticalHeight: { Desktop: 600, Tablet: 50, Mobile: 300 },
			verticalHeightUnits: { Desktop: 'px', Tablet: '%', Mobile: 'px' },
		};
		expect( print( set, 'Tablet' ) ).toContain( 'calc((600px - 0px) / 1)' );
		set.verticalHeightUnits.Desktop = '%';
		expect( print( set ) ).not.toContain( '--gslider-slide-height' );
	} );

	it( 'is in the generated CSS once for each device', () => {
		const css = generateStyle( carousel( { blockId: 'gslider-test' } ) );
		expect( css.match( /--gslider-per-view: \d/g ) ).toEqual( [
			'--gslider-per-view: 2',
			'--gslider-per-view: 2',
			'--gslider-per-view: 1',
		] );
	} );
} );
