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
import Comparison from '../components/Comparison';
import shownComparison from '../shownComparison';
import wrapperProps from '../wrapperProps';
import generateSvgIcon from '../../../utils/generateSvgIcon';
import { keepLibrary } from '../../../utils/iconLibrary';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import { markupForm } from '../../../test/helpers/markupForm';
import cases from './fixtures/markup/cases.json';

// React needs it to load, and the test environment has none. An import would
// run before this line.
global.TextEncoder = require( 'util' ).TextEncoder;
const { renderToStaticMarkup } = require( 'react-dom/server' );

const FOLDER = path.join( __dirname, 'fixtures/markup' );

/** The media library adds these on the page only. */
const PAGE_ONLY = { img: [ 'srcset', 'sizes', 'width', 'height' ] };

// The editor draws an icon from the library, PHP prints the saved markup.
keepLibrary( require( '../../../../assets/icon-library/font-awesome.json' ) );

const defaults = Object.fromEntries(
	Object.entries( attributeDefinitions ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

const print = ( { attributes: stored, media } ) => {
	const attributes = { ...defaults, ...stored };
	const { className, ...props } = wrapperProps( {
		...attributes,
		compareType: shownComparison( attributes, media )?.compareType,
	} );
	return renderToStaticMarkup(
		<div
			{ ...props }
			className={ `${ className } wp-block-gslider-blocks-before-after` }
		>
			<Comparison attributes={ attributes } media={ media } />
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
					markupForm( print( markupCase ), PAGE_ONLY )
				)
			).not.toThrow();
		}
	);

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

	it( 'is empty without a complete comparison', () => {
		expect(
			renderToStaticMarkup( <Comparison attributes={ defaults } /> )
		).toBe( '' );
	} );
} );
