/**
 * When a slider has the autoplay progress line, and what it adds.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import showsProgressLine from '../progressLine';
import save from '../save';
import styling from '../styling';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const BLOCK_ID = 'gslider-image-slider-test0001';
const IMAGES = [ { id: 1, url: 'https://example.com/1.jpg' } ];
const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);

const LINE =
	/<div class="gslider-autoplay-progress position-(?:top|bottom)" aria-hidden="true"><span class="gslider-autoplay-progress-fill"><\/span><\/div>/;

const markup = ( settings ) =>
	serializedBlock( metadata.name, {
		blockId: BLOCK_ID,
		images: IMAGES,
		...settings,
	} ).replace( /^<!--.*-->$/gm, '' );

const css = ( settings ) =>
	styling( { ...defaults, blockId: BLOCK_ID, images: IMAGES, ...settings } );

describe( 'the autoplay progress line', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	it.each( [
		[ true, true, true ],
		[ true, false, false ],
		[ true, undefined, false ],
		[ false, true, false ],
	] )(
		'with autoplay %s and the setting %s: %s',
		( autoplay, showAutoplayProgress, expected ) => {
			expect(
				showsProgressLine( { autoplay, showAutoplayProgress } )
			).toBe( expected );
		}
	);

	it( 'adds one element to the markup, and nothing else', () => {
		const on = markup( { autoplay: true, showAutoplayProgress: true } );
		expect( on ).toMatch( LINE );
		expect( on.replace( LINE, '' ) ).toBe( markup( { autoplay: true } ) );
		expect( markup( { showAutoplayProgress: true } ) ).toBe( markup() );
	} );

	it( 'is not saved when all slides are hidden', () => {
		expect(
			markup( {
				autoplay: true,
				showAutoplayProgress: true,
				images: [ { ...IMAGES[ 0 ], hidden: true } ],
			} )
		).not.toContain( 'gslider-autoplay-progress' );
	} );

	it( 'adds its height per device and one color to the styles', () => {
		const on = css( {
			autoplay: true,
			showAutoplayProgress: true,
			autoplayProgressColor: '#d63638',
			autoplayProgressHeight: { Desktop: 20, Tablet: 8, Mobile: 1 },
		} );
		expect(
			[ ...on.matchAll( /--gslider-autoplay-progress-[^;]*;/g ) ].map(
				( [ rule ] ) => rule
			)
		).toEqual( [
			'--gslider-autoplay-progress-height: 20px;',
			'--gslider-autoplay-progress-color: #d63638;',
			'--gslider-autoplay-progress-height: 8px;',
			'--gslider-autoplay-progress-height: 1px;',
		] );
		expect( css( { showAutoplayProgress: true } ) ).toBe( css() );
		expect( css( { autoplay: true } ) ).not.toContain(
			'autoplay-progress'
		);
	} );
} );
