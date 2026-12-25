/**
 * Internal dependencies
 */
import {
	buildCardFooterStyles,
	buildCategoryStyles,
} from '../styling/buildMetaReadmoreStyles';
import { presetStyles } from '../preset';

jest.mock(
	'@Carousel/styling/styleHelpers',
	() => ( {
		buildBackgroundStyles: () => '',
		buildTypographyCss: () => '',
		buildFlexJustify: () => '',
	} ),
	{ virtual: true }
);

const padded = ( attributes ) => ( {
	blockId: 'gslider-x',
	postCategoryItemDesktopPaddingCssStyle: '4px 8px 4px 8px',
	...attributes,
} );
const PULLED = 'margin-left: calc(-1 * 8px); margin-right: calc(-1 * 8px);';

describe( 'Post Carousel: category label', () => {
	it( 'lines up with the title in the split and timeline presets only', () => {
		const pulled = Object.keys( presetStyles ).filter( ( preset ) =>
			buildCategoryStyles(
				padded( presetStyles[ preset ] ),
				'Desktop'
			).includes( PULLED )
		);
		expect( pulled.sort() ).toEqual( [
			'changelog-timeline',
			'editorial-split',
			'split-hero',
		] );
	} );

	it( 'stays where it is with a look or a margin of its own', () => {
		[
			{ postCategoryNormalClassicColor: '#ffe4e6' },
			{ postCategoryNormalBackgroundType: 'gradient' },
			{ postCategoryBorder: 'solid' },
			{ postCategoryBoxShadowCssValue: '0 1px 2px #000' },
			{ postCategoryDesktopMarginCssStyle: '0 0 12px 0' },
			{ postCategoryItemDesktopPaddingCssStyle: '' },
		].forEach( ( own ) =>
			expect(
				buildCategoryStyles(
					padded( { postLayoutMode: 'horizontal', ...own } ),
					'Desktop'
				)
			).not.toContain( 'margin-left' )
		);
		// A margin set for desktop also applies on a tablet.
		expect(
			buildCategoryStyles(
				padded( {
					postLayoutMode: 'horizontal',
					postCategoryDesktopMarginCssStyle: '0px 20px 12px 20px',
					postCategoryItemTabletPaddingCssStyle: '4px 8px 4px 8px',
				} ),
				'Tablet'
			)
		).not.toContain( 'margin-left' );
	} );
} );

describe( 'Post Carousel: free space in a split card', () => {
	const space = (
		carouselPerColumn,
		device,
		postLayoutMode = 'horizontal'
	) =>
		buildCardFooterStyles(
			{ blockId: 'gslider-x', postLayoutMode, carouselPerColumn },
			device
		).match( /footer-space: (\w+)/ )?.[ 1 ];

	it( 'keeps the text together where one card shows at a time', () => {
		const one = { Desktop: 1, Tablet: 1, Mobile: 1 };
		expect( space( one, 'Desktop' ) ).toBe( '0' );
		expect( space( one, 'Tablet' ) ).toBe( '0' );
		expect( space( one, 'Mobile' ) ).toBe( 'auto' );
	} );

	it( 'counts the columns of the desktop grid', () => {
		const spaceInGrid = ( desktopGridColumns ) =>
			buildCardFooterStyles(
				{
					blockId: 'gslider-x',
					postLayoutMode: 'horizontal',
					carouselMode: 'mobile-only',
					carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
					desktopGridColumns,
				},
				'Desktop'
			);
		expect( spaceInGrid( 2 ) ).toContain( 'footer-space: auto' );
		expect( spaceInGrid( 1 ) ).toContain( 'footer-space: 0' );
	} );

	it( 'lines the rows up where cards sit side by side', () => {
		const mixed = { Desktop: 2, Tablet: 1, Mobile: 1.2 };
		expect( space( mixed, 'Desktop' ) ).toBe( 'auto' );
		expect( space( mixed, 'Tablet' ) ).toBe( '0' );
		const several = { Desktop: 3, Tablet: 2, Mobile: 1 };
		expect( space( several, 'Desktop' ) ).toBeUndefined();
		expect(
			space( { Desktop: 1, Tablet: 1, Mobile: 1 }, 'Desktop', 'classic' )
		).toBeUndefined();
	} );
} );
