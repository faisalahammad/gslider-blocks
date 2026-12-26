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

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, schema ] ) => [
		name,
		schema.default,
	] )
);

const settingsOf = ( extra ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, extra );
	return JSON.parse( element.firstElementChild.dataset.swiperSettings );
};

const cssOf = ( extra ) =>
	styling( { ...defaults, blockId: 'gslider-test', ...extra } );

const sliderHeight =
	/\.gslider-base-wrapper > \.swiper \{ height: ([^;]+); \}/g;
const heightsOf = ( css ) =>
	[ ...css.matchAll( sliderHeight ) ].map( ( match ) => match[ 1 ] );

describe( 'Base slider direction', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	it( 'leaves a horizontal slider as it was', () => {
		expect( settingsOf( {} ) ).not.toHaveProperty( 'direction' );
		expect(
			settingsOf( { layoutHeightSwitcher: 'adapt' } ).autoHeight
		).toBe( true );
		expect( heightsOf( cssOf( {} ) ) ).toEqual( [] );
		expect( cssOf( {} ) ).toContain( 'min-height: 500px;' );
	} );

	it( 'slides vertically without autoHeight', () => {
		const settings = settingsOf( {
			direction: 'vertical',
			layoutHeightSwitcher: 'adapt',
			slideEffect: 'creative',
		} );
		expect( settings.direction ).toBe( 'vertical' );
		expect( settings ).not.toHaveProperty( 'autoHeight' );
		expect( settings.creativeEffect.next.translate ).toEqual( [
			0,
			'100%',
			0,
		] );
	} );

	it( 'gives each device its own height', () => {
		const css = cssOf( { direction: 'vertical' } );
		expect( heightsOf( css ) ).toEqual( [ '500px', '420px', '350px' ] );
		expect( css ).not.toContain( 'min-height: 500px;' );
	} );

	it( 'leaves an empty, zero or percent height to the fallback', () => {
		expect(
			heightsOf(
				cssOf( {
					direction: 'vertical',
					verticalHeight: {
						Desktop: '',
						Tablet: '0',
						Mobile: '50',
					},
					verticalHeightUnits: { Mobile: '%' },
				} )
			)
		).toEqual( [] );
	} );

	it( 'offsets the outside dots per device', () => {
		const css = cssOf( {
			direction: 'vertical',
			paginationPositionType: 'outside',
			paginationType: 'bullets',
			paginationOutsideOffset: {
				Desktop: '40',
				Tablet: '',
				Mobile: '10',
			},
		} );
		expect(
			[ ...css.matchAll( /vertical \{ right: -(\w+);/g ) ].map(
				( match ) => match[ 1 ]
			)
		).toEqual( [ '40px', '40px', '10px' ] );
	} );
} );
