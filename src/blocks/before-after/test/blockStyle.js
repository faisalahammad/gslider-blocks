/**
 * The editor saves the generated CSS in the post, and replaces it when it
 * differs by one character. So the CSS of settings that exist must not change.
 */

/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/**
 * Internal dependencies
 */
import generateBeforeAfterStyle from '../styling';
import cases, { caseLook, defaults, sameAs } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';

const FOLDER = path.join( __dirname, 'fixtures', 'style' );

describe( 'Before/After blockStyle', () => {
	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( cases )( 'is the frozen one: $name', ( { name, attributes } ) => {
		expectFrozenFile(
			path.join( FOLDER, `${ sameAs[ name ] ?? name }.txt` ),
			generateBeforeAfterStyle( attributes )
		);
	} );

	it( 'has one file for each different CSS and no other', () => {
		expect( fs.readdirSync( FOLDER ).sort() ).toEqual(
			cases
				.filter( ( { name } ) => ! sameAs[ name ] )
				.map( ( { name } ) => `${ name }.txt` )
				.sort()
		);
	} );

	it( 'is empty while nothing is set', () => {
		expect( generateBeforeAfterStyle( defaults ) ).toBe( '' );
	} );

	it( 'prints nothing for a shadow that was reset, and keeps a real one', () => {
		const reset = '0px 0px 0px 0px  ';
		const style = ( normal, hover ) =>
			generateBeforeAfterStyle( {
				...defaults,
				blockId: 'gslider-before-after-test0001',
				globalBoxShadowCssValue: normal,
				globalBoxShadowHoverCssValue: hover,
			} );
		expect( style( reset, reset ) ).toBe( '' );
		const normalOnly = style( '4px 6px 12px 2px #000', reset );
		expect( normalOnly ).toContain( 'box-shadow: 4px 6px 12px 2px #000' );
		expect( normalOnly ).not.toContain( ':hover' );
		expect( style( '0px 0px 0px 2px #000', '' ) ).toContain( 'box-shadow' );
	} );

	it( 'has the share and the gap of a split case only when they are set, and in that layout', () => {
		const split = cases.find( ( { name } ) => name === 'split' ).attributes;
		const style = ( attributes ) =>
			generateBeforeAfterStyle( { ...split, ...attributes } );
		expect( style( {} ) ).not.toBe( '' );
		expect( style( { contentLayout: 'card' } ) ).toBe( '' );
		expect( style( { splitMediaWidth: null, splitGap: undefined } ) ).toBe(
			''
		);
	} );

	it( 'has the look of the category buttons only where a page can have them', () => {
		const on = cases.find(
			( { name } ) => name === 'category-filter'
		).attributes;
		const style = ( attributes ) =>
			generateBeforeAfterStyle( { ...on, ...attributes } );
		const look = style( {} );
		expect( look ).toContain( '-filter { justify-content: ' );
		expect( look ).toContain(
			'-filter-button[aria-pressed="true"] { color'
		);
		for ( const off of [
			{ showCategoryFilter: false },
			{ collectionLayout: 'stack' },
			{ collectionLayout: 'carousel' },
			{ items: [ {} ] },
		] ) {
			expect( style( off ) ).not.toContain( '-filter' );
		}
	} );

	it( 'has the space between the cases only for several, and only when it is set', () => {
		const css = ( count, casesGap ) =>
			generateBeforeAfterStyle( {
				...defaults,
				blockId: 'gslider-before-after-test0001',
				items: Array( count ).fill( {} ),
				...( casesGap && { casesGap } ),
			} );
		const gap = { Desktop: 0, Tablet: '', Mobile: 40 };
		expect( css( 1, gap ) ).toBe( '' );
		expect( css( 2 ) ).toBe( '' );
		expect( css( 2, gap ).match( /--gslider-ba-cases-gap: \w+/g ) ).toEqual(
			[ '--gslider-ba-cases-gap: 0px', '--gslider-ba-cases-gap: 40px' ]
		);
	} );

	it( 'has the columns of a grid from the first device with a number on', () => {
		const { attributes: grid } = cases.find(
			( { name } ) => name === 'grid'
		);
		const columns = ( gridColumns, attributes ) =>
			(
				generateBeforeAfterStyle( {
					...grid,
					gridColumns,
					...attributes,
				} ).match( /--gslider-ba-columns: \d+/g ) ?? []
			).map( ( text ) => Number( text.split( ' ' )[ 1 ] ) );
		const only = ( Desktop, Tablet = '', Mobile = '' ) => ( {
			Desktop,
			Tablet,
			Mobile,
		} );
		expect( columns( only( '' ) ) ).toEqual( [] );
		expect( columns( null ) ).toEqual( [] );
		expect( columns( only( 'x', null, [] ) ) ).toEqual( [] );
		// Without a number a smaller device does not get as many.
		expect( columns( only( '4' ) ) ).toEqual( [ 4, 2, 1 ] );
		expect( columns( only( 1 ) ) ).toEqual( [ 1, 1, 1 ] );
		expect( columns( only( '', 4 ) ) ).toEqual( [ 4, 1 ] );
		expect( columns( only( '', '', '2' ) ) ).toEqual( [ 2 ] );
		expect( columns( only( 9, 60, 0 ) ) ).toEqual( [ 6, 6, 1 ] );
		expect( columns( only( 4 ), { items: [ {} ] } ) ).toEqual( [] );
		expect( columns( only( 4 ), { collectionLayout: 'stack' } ) ).toEqual(
			[]
		);
	} );

	describe( 'a carousel of cases', () => {
		const { attributes: carousel } = cases.find(
			( { name } ) => name === 'carousel'
		);
		const css = ( attributes ) =>
			generateBeforeAfterStyle( { ...carousel, ...attributes } );

		it.each( [
			[ 'a stack', { collectionLayout: 'stack' } ],
			[ 'an unknown layout', { collectionLayout: 'marquee' } ],
			[ 'a single case', { items: [ {} ] } ],
		] )( 'is the only one with these rules, not %s', ( name, other ) => {
			expect( css( {} ) ).not.toBe( '' );
			expect( css( other ) ).toBe( '' );
		} );

		it( 'has the width of a slide on each device, as the page has it', () => {
			const found = css( {
				carouselPerColumn: { Desktop: '3', Tablet: 2, Mobile: '' },
				carouselPerColumnGap: { Desktop: 0, Tablet: '', Mobile: '8' },
			} ).matchAll( /--gslider-per-view: (.+?); --gslider-gap: (.+?);/g );
			expect( [ ...found ].map( ( [ , ...all ] ) => all ) ).toEqual( [
				[ '3', '0px' ],
				[ '2', '24px' ],
				[ '1', '8px' ],
			] );
		} );

		it( 'has one row for the count, the dots and arrows at the bottom', () => {
			const read = ( attributes ) => {
				const text = css( {
					navigationArrowPositionType: 'outside',
					navigationArrowPosition: 'bottom-right',
					showNavigation: {
						Desktop: true,
						Tablet: true,
						Mobile: false,
					},
					showCaseCount: true,
					...attributes,
				} );
				return {
					rows: [
						...text.matchAll( /--gslider-ba-count-row: (.+?);/g ),
					].map( ( [ , row ] ) => row ),
					middles: [
						...text.matchAll(
							/--gslider-ba-count-middle: (.+?);/g
						),
					].map( ( [ , middle ] ) => middle ),
					room: [
						...text.matchAll(
							/(?:padding: 0 0|margin-bottom:) (\w+)/g
						),
					].map( ( [ , room ] ) => room ),
				};
			};
			expect( read( {} ) ).toEqual( {
				rows: [ '56px', '56px', '30px' ],
				middles: [
					'calc(0px + 46px / 2)',
					'calc(0px + 46px / 2)',
					'calc(30px / 2)',
				],
				room: [ '0px', '0px', '0px', '0px', '0px' ],
			} );
			// An offset in percent moves the arrows alone.
			const five = { Desktop: '5', Tablet: '5', Mobile: '5' };
			const units = { Desktop: '%', Tablet: 'em', Mobile: '%' };
			expect(
				read( {
					navigationArrowPositionBottomOffset: five,
					navigationArrowPositionBottomOffsetUnits: units,
					paginationOutsideOffset: five,
					paginationOutsideOffsetUnits: units,
				} )
			).toMatchObject( {
				rows: [ '56px', '56px', '5%' ],
				middles: [
					'calc(0px + 46px / 2)',
					'calc(5em + 46px / 2)',
					'calc(30px / 2)',
				],
			} );
			// The arrows beside the slides keep their room.
			expect(
				read( { navigationArrowPosition: 'center' } ).rows
			).toEqual( [ '30px', '30px', '30px' ] );
			expect( read( { showCaseCount: false } ) ).toMatchObject( {
				rows: [],
				room: [ '56px', '56px', '30px', '30px', '30px' ],
			} );
		} );

		it( 'keeps room beside and under the cases only where a control is outside', () => {
			const room = ( attributes ) => {
				const text = css( attributes );
				return [
					( text.match( /\.outside \{ padding/g ) ?? [] ).length,
					( text.match( /has-pagination \{ margin-bottom/g ) ?? [] )
						.length,
				];
			};
			// The arrows are off on phones.
			expect( room( {} ) ).toEqual( [ 2, 3 ] );
			expect( room( { paginationPositionType: 'inside' } ) ).toEqual( [
				2, 0,
			] );
			expect(
				css( { navigationArrowPositionType: 'inside' } )
			).toContain( '-icon-wrapper.inside.center {' );
			const off = { Desktop: true, Tablet: false, Mobile: false };
			// The page keeps the pagination where both are off.
			expect(
				room( { showNavigation: off, showPagination: off } )
			).toEqual( [ 1, 3 ] );
		} );

		it.each( [
			[
				'bullets',
				/pagination-bullet-active \{ background-color: blue;/,
			],
			[
				'numbers',
				/is-numbers .swiper-pagination-bullet \{.*color: red;/,
			],
			[ 'lines', /pagination-bullet \{ background-color: red;/ ],
			[ 'scrollbar', /scrollbar.*\{.*background(-color)?: blue;/ ],
			[ 'fraction', /pagination-fraction \{[^}]*color: green;/ ],
			[ 'progressbar', /progressbar-fill \{ background-color: orange;/ ],
		] )( 'has the own colors of the pagination: %s', ( type, rule ) => {
			expect(
				css( {
					paginationType: type,
					paginationNormalDotsBgColor: 'red',
					paginationActiveDotsBgColor: 'blue',
					paginationFractionColor: 'green',
					paginationProgressbarBGActiveColor: 'orange',
				} )
			).toMatch( rule );
		} );

		it( 'has the own color of the arrows', () => {
			expect( css( { navigationArrowColor: 'red' } ) ).toMatch(
				/swiper-button-next \{ color: red;/
			);
		} );
	} );

	it( 'has the box of a hero only in that layout, and only for a type that has one', () => {
		const hero = cases.find( ( { name } ) => name === 'hero' ).attributes;
		const style = ( attributes ) =>
			generateBeforeAfterStyle( { ...hero, ...attributes } );
		const plain = style( { contentLayout: 'plain' } );
		expect( plain ).not.toMatch( /hero|stage/ );
		expect( style( { compareType: 'curve' } ) ).toBe( style( {} ) );
		expect( style( { compareType: 'switch' } ) ).toBe( plain );
		expect(
			generateBeforeAfterStyle( {
				...defaults,
				contentLayout: 'hero',
				heroContentWidth: null,
			} )
		).toBe( '' );
	} );

	describe( 'the look of a case', () => {
		const wrapper =
			'.gslider-before-after-test0001.gslider-before-after-wrapper';
		// The one of the button is stronger than the rules of a theme for links.
		const part = ( name ) =>
			`${ wrapper } ${
				name === 'button'
					? '.gslider-before-after-case .gslider-before-after-content '
					: ''
			}.gslider-before-after-${ name }`;
		const style = ( attributes ) =>
			generateBeforeAfterStyle( { ...defaults, ...attributes } );

		it.each( [
			[ 'nothing is set', caseLook.empty ],
			[ 'no device is stored', caseLook.withoutDevices ],
			[ 'only the switch changed', { caseButtonColorSwitcher: 'hover' } ],
			[
				'the weights are "Default", which is stored as `inherit`',
				{
					caseTitleFontWeight: 'inherit',
					caseTextFontWeight: 'inherit',
					caseDetailsFontWeight: 'inherit',
					caseButtonFontWeight: 'inherit',
				},
			],
		] )( 'is empty when %s', ( name, attributes ) => {
			expect( style( { ...attributes, contentLayout: 'card' } ) ).toBe(
				''
			);
		} );

		it.each( [
			[ 'caseCardBackgroundColor', 'case', 'background-color' ],
			[ 'caseCardPaddingDesktopCssStyle', 'case', 'padding' ],
			[ 'caseTitleColor', 'title', 'color' ],
			[ 'caseTitleFontFamily', 'title', 'font-family' ],
			[ 'caseTextColor', 'text', 'color' ],
			[ 'caseTextFontWeight', 'text', 'font-weight' ],
			[ 'caseButtonColor', 'button', 'color' ],
			[ 'caseButtonBackgroundColor', 'button', 'background-color' ],
			[ 'caseButtonPaddingDesktopCssStyle', 'button', 'padding' ],
			[ 'caseButtonTextTransform', 'button', 'text-transform' ],
		] )( 'has one rule for %s alone', ( name, element, property ) => {
			expect( style( { contentLayout: 'card', [ name ]: 'x' } ) ).toBe(
				`${ part( element ) } { ${ property }: x; }`
			);
		} );

		it.each( [
			[ 'caseDetailsColor', 'color' ],
			[ 'caseDetailsFontStyle', 'font-style' ],
		] )( 'gives %s to the label and to the value', ( name, property ) => {
			expect( style( { [ name ]: 'x' } ) ).toBe(
				`${ part( 'details' ) } dt, ${ part(
					'details'
				) } dd { ${ property }: x; }`
			);
		} );

		it.each( [
			[ 'caseButtonColorHover', 'color' ],
			[ 'caseButtonBackgroundColorHover', 'background-color' ],
		] )( 'has %s for the mouse and the keyboard', ( name, property ) => {
			expect( style( { [ name ]: 'x' } ) ).toBe(
				`${ part( 'button' ) }:hover, ${ part(
					'button'
				) }:focus-visible { ${ property }: x; }`
			);
		} );

		it.each( [
			[ 'Tablet', '1024' ],
			[ 'Mobile', '767' ],
		] )( 'has a value of %s only there', ( device, width ) => {
			const only = ( value ) => ( {
				Desktop: '',
				Tablet: '',
				Mobile: '',
				[ device ]: value,
			} );
			expect(
				style( {
					contentLayout: 'card',
					[ `caseCardPadding${ device }CssStyle` ]: '1px 2px 3px 4px',
					caseContentAlign: only( 'center' ),
					caseTitleFontSize: only( '30' ),
				} )
			).toBe(
				`@media only screen and (max-width: ${ width }px) { ${ part(
					'case'
				) } { padding: 1px 2px 3px 4px; } ${ part(
					'content'
				) } { text-align: center; } ${ part(
					'details'
				) } { justify-content: center; } ${ part(
					'title'
				) } { font-size: 30px; } }`
			);
		} );

		it( 'names the stage of a hero, and moves its button with the text', () => {
			const inHero = ( name ) =>
				`${ wrapper } .gslider-before-after-stage ${
					name === 'button' ? '.gslider-before-after-content ' : ''
				}.gslider-before-after-${ name }`;
			const look = {
				contentLayout: 'hero',
				caseTitleColor: 'red',
				caseTextColor: 'green',
				caseButtonColor: 'blue',
			};
			expect( style( look ) ).toBe(
				`${ inHero( 'title' ) } { color: red; } ${ inHero(
					'text'
				) } { color: green; } ${ inHero( 'button' ) } { color: blue; }`
			);
			expect( style( { ...look, compareType: 'switch' } ) ).toBe(
				style( { ...look, contentLayout: 'plain' } )
			);
			for ( const [ align, left, right ] of [
				[ 'left', '0', 'auto' ],
				[ 'center', 'auto', 'auto' ],
				[ 'right', 'auto', '0' ],
			] ) {
				const css = style( {
					contentLayout: 'hero',
					caseContentAlign: { Desktop: align },
				} );
				expect( css ).toBe(
					`${ inHero(
						'content'
					) } { text-align: ${ align }; } ${ inHero(
						'button'
					) } { margin-left: ${ left }; margin-right: ${ right }; }`
				);
			}
		} );

		it.each( [ 'plain', 'split', undefined ] )(
			'has the background and the padding of a card not in the layout %s',
			( contentLayout ) => {
				const css = style( { ...caseLook.shown, contentLayout } );
				expect( css ).not.toContain( `${ part( 'case' ) } {` );
				expect( css ).toContain( `${ part( 'content' ) } ` );
				expect( css ).toContain( `${ part( 'button' ) } ` );
			}
		);
	} );

	it( 'has the time of the sweep per device, and only for a type that moves', () => {
		const sweep = { ...defaults, autoSweep: true };
		const css = generateBeforeAfterStyle( sweep );
		expect( css.match( /--gslider-ba-sweep-time: 4s;/g ) ).toHaveLength(
			3
		);
		expect(
			generateBeforeAfterStyle( { ...sweep, compareType: 'fade' } )
		).toBe( css );
		expect(
			generateBeforeAfterStyle( { ...sweep, compareType: 'switch' } )
		).toBe( '' );
	} );

	it( 'has the watermark of one device, and takes 0 for a value', () => {
		const css = ( watermarkOffset ) =>
			generateBeforeAfterStyle( {
				...defaults,
				watermarkType: 'image',
				watermarkOffset,
			} );
		const offset = /[^{}]*\{ --gslider-ba-mark-offset: (\d+)px; \}/g;
		const found = ( ...values ) =>
			[
				...css( {
					Desktop: values[ 0 ],
					Tablet: values[ 1 ],
					Mobile: values[ 2 ],
				} ).matchAll( offset ),
			].map( ( [ , value ] ) => value );
		expect( found( 0, '0', '' ) ).toEqual( [ '0', '0' ] );
		expect( found( 8, '', '' ) ).toEqual( [ '8' ] );
		expect( css( { Desktop: 8, Tablet: '', Mobile: '' } ) ).not.toContain(
			'@media'
		);
		expect( css( { Desktop: '', Tablet: 8, Mobile: '' } ) ).toMatch(
			/^@media only screen and \(max-width: 1024px\)/
		);
		expect( css( { Desktop: '', Tablet: '', Mobile: 8 } ) ).toMatch(
			/^@media only screen and \(max-width: 767px\)/
		);
	} );

	it( 'has the gap of each device only for images side by side', () => {
		const css = ( compareType ) =>
			generateBeforeAfterStyle( {
				...cases[ 0 ].attributes,
				compareType,
			} );
		expect(
			[
				...css( 'sideBySide' ).matchAll(
					/--gslider-ba-side-gap: (\w+)/g
				),
			].map( ( [ , gap ] ) => gap )
		).toEqual( [ '16px', '12px', '8px' ] );
		expect( css( 'wipe' ) ).not.toContain( 'side-gap' );
	} );

	it( 'has the size of the lens of each device only for a Spotlight', () => {
		const css = ( compareType ) =>
			generateBeforeAfterStyle( {
				...cases[ 0 ].attributes,
				compareType,
			} );
		expect(
			[
				...css( 'spotlight' ).matchAll( /--gslider-ba-lens: (\w+)/g ),
			].map( ( [ , size ] ) => size )
		).toEqual( [ '220px', '180px', '140px' ] );
		expect( css( 'wipe' ) ).not.toContain( 'ba-lens' );
	} );

	it( 'has the filter of each device only for the type Filter', () => {
		const css = ( compareType ) =>
			generateBeforeAfterStyle( {
				...cases[ 0 ].attributes,
				compareType,
			} );
		expect(
			css( 'filter' ).match( /--gslider-ba-filter: grayscale\(100%\);/g )
		).toHaveLength( 3 );
		expect( css( 'filter' ) ).not.toContain( 'filter-reach' );
		expect( css( 'wipe' ) ).not.toContain( 'ba-filter' );
	} );

	it( 'keeps to the selectors that the page prints', () => {
		for ( const { name, attributes } of cases ) {
			const css = generateBeforeAfterStyle( attributes );
			const selectors = css
				.replace( /@media[^{]+/g, '' )
				.split( /[{}]/ )
				.filter( ( part ) => part.trim() && ! part.includes( ': ' ) )
				.flatMap( ( part ) => part.split( ',' ) );
			for ( const selector of selectors ) {
				expect( [ name, selector.trim() ] ).toEqual( [
					name,
					expect.stringMatching(
						// With two classes a setting wins over the stylesheet, also where a page has that after it.
						/^\.gslider-before-after-test0001\.gslider-before-after-wrapper(?!.*(:(not|has|is|where)\b|[+~]))/
					),
				] );
			}
		}
	} );
} );
