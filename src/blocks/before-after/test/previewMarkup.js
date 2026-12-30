/**
 * The editor preview prints the markup that PHP prints on the page.
 *
 * Both sides are checked against the files in `fixtures/markup/`: this test,
 * and tests/phpunit/Blocks/BeforeAfter/BeforeAfterRendererTest.php.
 *
 * An issue that adds or changes markup adds a case to `cases.json`, with its
 * setting on. A case that prints the markup of another one names it in `sameAs`
 * and has no file. A `.html` file is never edited by hand: to change one, delete
 * it and run this test, which writes it again. Then run the PHP test.
 *
 * The files leave out the classes of the default preset, which nearly every case
 * has. A case with another preset or layout keeps its classes.
 */

/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/**
 * WordPress dependencies
 */
import { resetLocaleData, setLocaleData } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import attributeDefinitions from '../attributes';
import { isCarousel } from '../carouselSettings';
import { caseName } from '../caseName';
import Case from '../components/Case';
import CaseCarousel from '../components/CaseCarousel';
import CategoryFilter from '../components/CategoryFilter';
import RowDots from '../components/RowDots';
import CaseList from '../components/CaseList';
import shownComparisons from '../shownComparisons';
import wrapperProps from '../wrapperProps';
import generateSvgIcon from '../../../utils/generateSvgIcon';
import { keepLibrary } from '../../../utils/iconLibrary';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import { markupForm } from '../../../test/helpers/markupForm';
import types from './fixtures/compareTypes.json';
import cases from './fixtures/markup/cases.json';

// React needs it to load, and the test environment has none. An import would
// run before this line.
global.TextEncoder = require( 'util' ).TextEncoder;
const { renderToStaticMarkup } = require( 'react-dom/server' );

const FOLDER = path.join( __dirname, 'fixtures/markup' );

/** The media library adds the first on the page only. The slider of the canvas has no settings in the markup. */
const PAGE_ONLY = {
	img: [ 'srcset', 'sizes', 'width', 'height' ],
	// The script shows the row, and the editor has no slugs.
	div: [
		'data-swiper-settings',
		'hidden',
		'data-categories',
		'data-slide-index',
	],
	button: [ 'data-category' ],
};

// The editor draws an icon from the library, PHP prints the saved markup.
keepLibrary( require( '../../../../assets/icon-library/font-awesome.json' ) );

/** What both tests take out of the wrapper: a sample would say it again and again. */
const DEFAULT_PRESET_CLASSES = ' is-preset-slider has-layout-classic';

const defaults = Object.fromEntries(
	Object.entries( attributeDefinitions ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

const print = ( { attributes: stored, media } ) => {
	const attributes = { ...defaults, ...stored };
	const shown = shownComparisons( attributes, media );
	const isListed = shown.length > 1;
	const Cases = isCarousel( attributes ) ? CaseCarousel : CaseList;
	const { className, ...props } = wrapperProps(
		{ ...attributes, compareType: shown[ 0 ]?.compareType },
		shown.length
	);
	return renderToStaticMarkup(
		<div
			{ ...props }
			className={ `${ className } wp-block-gslider-blocks-before-after` }
		>
			<CategoryFilter
				attributes={ attributes }
				items={ shown.map( ( { item } ) => item ) }
			/>
			{ isListed ? (
				<Cases
					attributes={ attributes }
					items={ shown.map( ( { item } ) => item ) }
					media={ media }
				>
					{ shown.map( ( { item, compareType, ...kept }, index ) => (
						<Case
							key={ index }
							attributes={ {
								...attributes,
								compareType,
								items: [ kept.stored ],
							} }
							media={ media }
							caseName={ caseName(
								item,
								index + 1,
								shown.length
							) }
							place={ [ index + 1, shown.length ] }
						/>
					) ) }
				</Cases>
			) : (
				<Case attributes={ attributes } media={ media } />
			) }
			<RowDots attributes={ attributes } count={ shown.length } />
		</div>
	);
};

describe( 'The markup of the editor preview', () => {
	it.each( cases.map( ( markupCase ) => [ markupCase.name, markupCase ] ) )(
		'is the one of the page: %s',
		( name, markupCase ) => {
			expect( () =>
				expectFrozenFile(
					path.join( FOLDER, `${ markupCase.sameAs ?? name }.html` ),
					markupForm(
						print( markupCase ).replace(
							DEFAULT_PRESET_CLASSES,
							''
						),
						PAGE_ONLY
					)
				)
			).not.toThrow();
		}
	);

	it.each( [
		[ 'wipe', 'Enlarge comparison', 'buttons' ],
		[ 'switch', 'Image shown', 'buttons' ],
		[ 'switch', 'Hold to see after', 'hold' ],
		[ 'spotlight', 'Show whole picture', 'buttons' ],
	] )( 'names the case in a control of %s: %s', ( type, name, mode ) => {
		const { attributes } = cases.find( ( one ) => one.name === 'hero' );
		const { id, beforeUrl, afterUrl } = attributes.items[ 0 ];
		const item = { id, beforeUrl, afterUrl };
		const html = print( {
			attributes: {
				compareType: type,
				switchMode: mode,
				showExpandButton: true,
				items: [ { ...item, title: 'Hall' }, item ],
			},
		} );
		expect( html ).toContain( ` aria-label="${ name }, Hall"` );
		expect( html ).toContain( ` aria-label="${ name }, case 2 of 2"` );
	} );

	it( 'has no content over the picture with details alone', () => {
		const { attributes } = cases.find( ( { name } ) => name === 'hero' );
		const { id, beforeUrl, afterUrl } = attributes.items[ 0 ];
		const html = ( more ) =>
			print( {
				attributes: {
					...attributes,
					items: [ { id, beforeUrl, afterUrl, ...more } ],
				},
			} );
		const details = [ { label: 'Visits', value: '2' } ];
		expect( html( { details } ) ).toBe( html() );
	} );

	it( 'has a stage only in a case with content over the picture', () => {
		const { attributes } = cases.find( ( { name } ) => name === 'hero' );
		const [ item ] = attributes.items;
		const { id, beforeUrl, afterUrl } = item;
		const html = print( {
			attributes: {
				...attributes,
				items: [ item, { id, beforeUrl, afterUrl }, item ],
			},
		} );
		expect(
			html
				.split( 'role="listitem"' )
				.slice( 1 )
				.map( ( one ) => one.includes( 'gslider-before-after-stage' ) )
		).toEqual( [ true, false, true ] );
	} );

	it( 'names the button of two videos after its case', () => {
		const { attributes } = cases.find(
			( { name } ) => name === 'videos-fade'
		);
		const [ item ] = attributes.items;
		const html = print( {
			attributes: {
				...attributes,
				items: [ { ...item, title: 'Hall' }, item ],
			},
		} );
		const names = ( attribute ) =>
			[
				...html.matchAll(
					new RegExp( `<button[^>]* ${ attribute }="([^"]*)"`, 'g' )
				),
			].map( ( [ , name ] ) => name );
		const play = [ 'Play videos, Hall', 'Play videos, case 2 of 2' ];
		expect( names( 'aria-label' ) ).toEqual( play );
		expect( names( 'data-label-play' ) ).toEqual( play );
		expect( names( 'data-label-pause' ) ).toEqual( [
			'Pause videos, Hall',
			'Pause videos, case 2 of 2',
		] );
	} );

	it( 'has the arrows and the pagination of a carousel in or under the slider', () => {
		const { attributes } = cases.find(
			( { name } ) => name === 'carousel'
		);
		const print2 = ( more ) =>
			print( { attributes: { ...attributes, ...more } } );
		// As test_carousel() of BeforeAfterRendererTest checks it.
		const defaultPlaces = print2( {
			showNavigation: undefined,
			navigationArrowPositionType: 'outside',
			navigationArrowPosition: undefined,
			paginationType: 'bullets',
			paginationPositionType: 'inside',
		} );
		expect( defaultPlaces ).toMatch(
			/<\/div><div class="swiper-pagination gslider-before-after-pagination" aria-label="Carousel pagination"><\/div><\/div><div class="gslider-navigation-default-icon-wrapper outside center">.*<\/div><\/div><\/div>$/
		);
		const off = { Desktop: false, Tablet: false, Mobile: false };
		expect(
			print2( { showNavigation: off, showPagination: off } )
		).not.toMatch( /class="[^"]*(swiper-button|pagination|on-hover)/ );
		expect( print2( { paginationType: 'scrollbar' } ) ).toContain(
			'<div class="swiper-scrollbar gslider-carousel-scrollbar is-outside" data-label="Carousel position" data-value-text="Slide %1$s of %2$s"></div>'
		);
	} );

	it( 'has the classes of the default preset once in every case, after the block ID', () => {
		cases
			.filter(
				( { attributes: { presetStyle, presetLayout } } ) =>
					! presetStyle && ! presetLayout
			)
			.forEach( ( markupCase ) => {
				const html = print( markupCase );
				expect( html ).toMatch(
					/^<div [^>]*class="gslider-before-after-wrapper( gslider-before-after-[a-z0-9]+)? is-preset-slider has-layout-classic is-type-/
				);
				expect( html.match( /is-preset-|has-layout-/g ) ).toHaveLength(
					2
				);
			} );
	} );

	it( 'draws an icon as it is saved for the page', () => {
		const icons = cases.filter(
			( { attributes } ) => attributes.handleIcon
		);
		expect( icons ).not.toHaveLength( 0 );
		icons.forEach( ( { attributes } ) =>
			expect( generateSvgIcon( attributes.handleIcon ) ).toBe(
				attributes.handleIconHtml
			)
		);
	} );

	it( 'never prints the saved markup of an icon in the editor', () => {
		const html = print( {
			attributes: {
				...cases[ 0 ].attributes,
				handleIcon: 'no-such-icon',
				handleIconHtml: '<svg></svg><img src="x" onerror="alert(1)">',
			},
		} );
		expect( html ).not.toContain( 'onerror' );
		expect( html ).toContain(
			'<span class="gslider-before-after-handle"></span>'
		);
	} );

	it( 'has the typed words on the buttons of a switch, also without labels', () => {
		const { attributes } = cases.find(
			( { name } ) => name === 'type-switch'
		);
		const html = ( more ) =>
			print( { attributes: { ...attributes, ...more } } );
		expect( html( { switchMode: 'later' } ) ).toBe( html() );
		const typed = html( { showLabels: false, beforeLabel: '<i>2019' } );
		expect( typed ).toBe(
			html()
				.replace( /<span class="[^"]*-label .*?<\/span>/g, '' )
				.replace( '>Before</button>', '>&lt;i&gt;2019</button>' )
		);
		expect( typed ).not.toBe( html() );
	} );

	it( 'tells the script on the frame of two videos to loop and to start by itself', () => {
		[ 'videos', 'videos-fade' ].forEach( ( videos ) => {
			const markupCase = cases.find( ( { name } ) => name === videos );
			const html = ( more ) =>
				print( {
					...markupCase,
					attributes: { ...markupCase.attributes, ...more },
				} );
			const frame =
				'class="gslider-before-after-frame swiper-no-swiping"';
			expect( html( { videoAutoplay: true, videoLoop: true } ) ).toBe(
				html().replace(
					frame,
					`${ frame } data-video-autoplay="" data-video-loop=""`
				)
			);
			expect( html( { videoAutoplay: 1, videoLoop: 'true' } ) ).toBe(
				html()
			);
		} );
		const { attributes } = cases[ 0 ];
		expect(
			print( { attributes: { ...attributes, videoLoop: true } } )
		).toBe( print( { attributes } ) );
	} );

	it( 'has the stored address of a watermark that is gone, in the last corner for a place it does not know', () => {
		const { attributes, media } = cases.find(
			( { name } ) => name === 'watermark-image'
		);
		const html = print( {
			attributes: {
				...attributes,
				watermarkImageId: 99,
				watermarkImageUrl: 'https://example.com/a.png?a=1&amp;b=2',
				watermarkPosition: 'middle',
			},
			media,
		} );
		expect( html ).toContain(
			'<span class="gslider-before-after-watermark is-bottom-end" aria-hidden="true"><img src="https://example.com/a.png?a=1&amp;b=2" alt="" '
		);
		expect( html ).not.toMatch( /watermark.*(width|height)=/ );
	} );

	it.each( [ 'first-complete-item', 'type-fade' ] )(
		'has one more class while the page scroll moves it, instead of the sweep and the hint: %s',
		( file ) => {
			const { attributes } = cases.find( ( { name } ) => name === file );
			const html = print( {
				attributes: {
					...attributes,
					moveWithScroll: true,
					autoSweep: true,
					hintOnView: true,
				},
			} );
			expect( html ).toContain( ' has-scroll-move ' );
			expect( html.replace( ' has-scroll-move', '' ) ).toBe(
				print( { attributes } )
			);
		}
	);

	it( 'has no pause button when it is off, and nothing else changes', () => {
		const { attributes } = cases.find( ( { name } ) => name === 'sweep' );
		const html = print( { attributes } );
		const without = print( {
			attributes: { ...attributes, showPauseButton: false },
		} );
		expect( html ).toContain( 'gslider-play-pause' );
		expect( without ).toBe( html.replace( /<button .*<\/button>/, '' ) );
	} );

	it( 'has one file for each different markup and no other', () => {
		expect(
			fs
				.readdirSync( FOLDER )
				.filter( ( file ) => file !== 'cases.json' )
				.sort()
		).toEqual(
			cases
				.filter( ( { sameAs } ) => ! sameAs )
				.map( ( { name } ) => `${ name }.html` )
				.sort()
		);
	} );

	it( 'has the size of a library image, which keeps its place while it loads', () => {
		const html = print(
			cases.find( ( { name } ) => name === 'library-images' )
		);
		expect( html.match( / width="1600" height="900"/g ) ).toHaveLength( 2 );
	} );

	it( 'has no size for a library image without a stored one', () => {
		const html = print( {
			attributes: {
				items: [
					{ beforeId: 12, afterUrl: 'https://example.com/a.jpg' },
				],
			},
			media: {
				12: {
					url: 'https://example.com/drawing.svg',
					alt: '',
					width: 0,
					height: 0,
				},
			},
		} );
		expect( html ).toContain( 'src="https://example.com/drawing.svg"' );
		expect( html ).not.toMatch( / (width|height)=/ );
	} );

	it( 'fills in the start position wherever a translation has it', () => {
		setLocaleData(
			{ '{value}% before': [ '{value} % avant ({value})' ] },
			'gslider-blocks'
		);
		const html = print( cases[ 0 ] );
		resetLocaleData( {}, 'gslider-blocks' );
		expect( html ).toContain( 'aria-valuetext="50 % avant (50)"' );
		expect( html ).toContain(
			'data-value-text="{value} % avant ({value})"'
		);
	} );

	it( 'is a wipe without a middle image, and a wipe never shows a stored one', () => {
		const [ item ] = cases[ 0 ].attributes.items;
		const of = ( compareType, keys, media ) =>
			print( {
				attributes: {
					compareType,
					moveOn: 'hover',
					items: [ { ...item, ...keys } ],
				},
				media,
			} );
		const wipe = of( 'wipe', {} );
		const address = 'https://example.com/middle.jpg';
		expect( of( 'three', { middleCredit: 'Bo' } ) ).toBe( wipe );
		expect( of( 'three', { middleId: 12 } ) ).toBe( wipe );
		expect( of( 'wipe', { middleUrl: address, middleCredit: 'Bo' } ) ).toBe(
			wipe
		);

		const media = {
			12: { url: address, alt: 'Half', width: 90, height: 60 },
		};
		const three = of( 'three', { middleId: 12 }, media );
		expect( three ).toContain( 'is-type-three' );
		expect( three ).toContain( `src="${ address }" alt="Half"` );
	} );

	it( 'has two images side by side without labels, and no shape without a size', () => {
		const html = print( {
			attributes: {
				...cases.find( ( { name } ) => name === 'type-side-by-side' )
					.attributes,
				showLabels: false,
			},
		} );
		expect( html ).not.toContain( 'gslider-before-after-label' );
		expect( html ).toContain( '<div class="gslider-before-after-frame">' );
		expect( html.match( /<img /g ) ).toHaveLength( 2 );
	} );

	it( 'has a button for the large view only when the setting is on', () => {
		const [ { attributes } ] = cases;
		const off = print( { attributes } );
		for ( const showExpandButton of [ false, 'true', 1, null ] ) {
			expect(
				print( { attributes: { ...attributes, showExpandButton } } )
			).toBe( off );
		}
	} );

	describe( 'The content of a case', () => {
		const [ { attributes } ] = cases;
		const [ item ] = attributes.items;
		const plain = print( { attributes } );
		const page = ( keys, more ) =>
			print( {
				attributes: {
					...attributes,
					...more,
					items: [ { ...item, ...keys } ],
				},
			} );
		// BeforeAfterRendererTest::content() cuts out the same.
		const content = ( keys, more ) =>
			page( keys, more ).match(
				/<\/figure><div class="gslider-before-after-content">(.*)<\/div><\/div><\/div>$/s
			)?.[ 1 ];
		const part = ( tag, name, text ) =>
			`<${ tag } class="gslider-before-after-${ name }">${ text }</${ tag }>`;

		it( 'leaves the comparison as it was without a part to print', () => {
			expect(
				page(
					{
						eyebrow: ' ',
						title: '&nbsp;',
						textHtml: '<b> </b>',
						details: [ { label: 'Duration', value: ' ' }, 'x' ],
						buttonText: 'Book',
						buttonUrl: 'javascript:x()',
						buttonNewTab: true,
					},
					{ contentLayout: 'cards', caseTitleTag: 'h2' }
				)
			).toBe( plain );
		} );

		it( 'has the comparison alone in a card without content', () => {
			const [ figure ] = plain.match( /<figure.*<\/figure>/s );
			expect( page( {}, { contentLayout: 'card' } ) ).toBe(
				plain
					.replace( ' wp-block', ' is-content-card wp-block' )
					.replace(
						figure,
						`<div class="gslider-before-after-case">${ figure }</div>`
					)
			);
		} );

		it( 'stands beside the comparison only with a content, and in the order that is set', () => {
			const split = { contentLayout: 'split' };
			const card = { contentLayout: 'card', splitReverse: true };
			const title = { title: 'A' };
			const below = page( title );
			const beside = page( title, split );
			expect( beside ).toBe(
				below.replace( ' wp-block', ' is-content-split wp-block' )
			);
			expect(
				page( title, {
					...split,
					splitReverse: 'true',
					splitVerticalAlign: [ 'top' ],
				} )
			).toBe( beside );
			expect(
				page( title, { ...split, splitVerticalAlign: 'bottom' } )
			).toBe(
				beside.replace( ' wp-block', ' is-split-bottom wp-block' )
			);
			expect( page( {}, { ...split, splitReverse: true } ) ).toBe(
				plain.replace(
					' wp-block',
					' is-content-split is-split-reverse wp-block'
				)
			);
			expect( page( title, card ) ).toBe(
				page( title, { contentLayout: 'card' } )
			);
		} );

		it( 'lies over the picture in a stage, for a type that has it', () => {
			const title = { title: 'A', middleUrl: '/middle.jpg' };
			const hero = { contentLayout: 'hero' };
			const over = page( title, hero );
			expect( over ).toContain(
				' is-hero-bottom-start has-hero-gradient '
			);
			expect(
				page( title, {
					...hero,
					heroContentPosition: [ 'top-end' ],
					heroOverlay: 1,
				} )
			).toBe( over );
			expect( page( title, { ...hero, heroOverlay: 'none' } ) ).toBe(
				over.replace( ' has-hero-gradient', '' )
			);
			expect( page( {}, hero ) ).not.toContain( 'stage' );
			for ( const [ compareType, { uses } ] of Object.entries( types ) ) {
				const isPlain =
					page( title, { ...hero, compareType } ) ===
					page( title, { compareType } );
				expect( [ compareType, isPlain ] ).toEqual( [
					compareType,
					! uses.includes( 'hero' ),
				] );
			}
		} );

		const signs = '1 &lt;= 2 and 3 >= 2, "salt" & pepper';
		const printed =
			'1 &lt;= 2 and 3 &gt;= 2, &quot;salt&quot; &amp; pepper';
		it.each( [
			[
				'a title with markup, under a tag that is not allowed',
				{ title: ' <b>Tom</b> &amp; "Ann" ' },
				part(
					'h3',
					'title',
					'&lt;b&gt;Tom&lt;/b&gt; &amp; &quot;Ann&quot;'
				),
				{ caseTitleTag: 'script' },
			],
			[
				'a text with code in it',
				{
					textHtml:
						'<h2>a <b onclick="x()">b</b></h2><script>x()</script>',
				},
				part( 'p', 'text', 'a <b>b</b>' ),
			],
			[
				'plain texts with signs',
				{
					eyebrow: signs,
					title: signs,
					details: [ { label: signs, value: signs } ],
				},
				part( 'p', 'eyebrow', printed ) +
					part( 'h3', 'title', printed ) +
					part(
						'dl',
						'details',
						`<div><dt>${ printed }</dt><dd>${ printed }</dd></div>`
					),
			],
			[
				'values of another type',
				{
					eyebrow: 7,
					title: [ 'x' ],
					details: { label: 'a', value: 'b' },
					buttonText: 'Book',
					buttonUrl: 'example.com',
					buttonNewTab: 'true',
					buttonNofollow: 1,
				},
				part( 'p', 'eyebrow', '7' ) +
					'<a class="gslider-before-after-button" href="http://example.com">Book</a>',
				{ caseTitleTag: [ 'h2' ], contentLayout: [ 'card' ] },
			],
			...[
				[ '#book' ],
				[ 'tel:+88-017' ],
				[
					'mailto:a@example.com?subject=A b',
					'mailto:a@example.com?subject=A%20b',
				],
			].map( ( [ buttonUrl, address = buttonUrl ] ) => [
				`a button to ${ buttonUrl }, without a tab and a rel`,
				{
					buttonText: 'Book',
					buttonUrl,
					buttonNewTab: true,
					buttonNofollow: true,
				},
				`<a class="gslider-before-after-button" href="${ address }">Book</a>`,
			] ),
		] )( 'prints %s', ( name, keys, html, more = {} ) => {
			expect( content( keys, more ) ).toBe( html );
		} );
	} );

	it( 'is empty without a complete comparison', () => {
		expect( renderToStaticMarkup( <Case attributes={ defaults } /> ) ).toBe(
			''
		);
	} );
} );
