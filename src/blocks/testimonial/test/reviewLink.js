/**
 * The link of a slide to its original review.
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
import save from '../save';
import generateStyle from '../styling';
import { getReviewLinkHref } from '../review-link';
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const DEFAULTS = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, schema ] ) => [
		name,
		schema.default,
	] )
);

/**
 * The default slides, the first one with a review address.
 *
 * @param {string} reviewLink Address of the first slide.
 * @return {Object[]} Slides.
 */
const slidesWith = ( reviewLink ) =>
	DEFAULTS.sliderItems.map( ( item, index ) =>
		index === 0 ? { ...item, reviewLink } : item
	);

const html = ( set ) =>
	getSaveContent( metadata.name, {
		...DEFAULTS,
		showReviewLink: true,
		...set,
	} );

beforeAll( () => registerForTest( { metadata, attributes, save } ) );

describe( 'getReviewLinkHref', () => {
	it.each( [
		[ 'https://example.com/r', 'https://example.com/r' ],
		[ ' example.com/r ', 'http://example.com/r' ],
		[ '/reviews/1', '/reviews/1' ],
		[ '', '' ],
		[ undefined, '' ],
		[ 'javascript:alert(1)', '' ],
		[ 'data:text/html,x', '' ],
	] )( 'turns %p into %p', ( url, href ) => {
		expect( getReviewLinkHref( url ) ).toBe( href );
	} );
} );

describe( 'review link', () => {
	it( 'prints no anchor without an address', () => {
		expect( html( {} ) ).not.toContain( 'review-link' );
		expect( html( { sliderItems: slidesWith( '' ) } ) ).toBe( html( {} ) );
	} );

	it( 'prints no anchor without link text', () => {
		expect(
			html( {
				sliderItems: slidesWith( 'https://example.com/r' ),
				reviewLinkText: '  ',
			} )
		).not.toContain( 'review-link' );
	} );

	it( 'opens in a new tab', () => {
		expect(
			html( { sliderItems: slidesWith( 'https://example.com/r' ) } )
		).toContain(
			'<a class="gslider-testimonial-review-link" href="https://example.com/r" target="_blank" rel="noopener noreferrer">Read review</a>'
		);
	} );

	it( 'is off by default', () => {
		expect( DEFAULTS.showReviewLink ).toBe( false );
	} );

	it( 'prints no anchor when it is off', () => {
		expect(
			html( {
				sliderItems: slidesWith( 'https://example.com/r' ),
				showReviewLink: false,
			} )
		).not.toContain( 'review-link' );
	} );

	it( 'adds CSS only when it is on', () => {
		const set = { ...DEFAULTS, blockId: 'gslider-test' };
		expect( generateStyle( set ) ).not.toContain( 'review-link' );
		// Also without an address: the editor shows a preview of the link.
		expect( generateStyle( { ...set, showReviewLink: true } ) ).toContain(
			'review-link {'
		);
	} );

	it( 'adds typography CSS only for set values', () => {
		const set = {
			...DEFAULTS,
			blockId: 'gslider-test',
			showReviewLink: true,
			sliderItems: slidesWith( 'https://example.com/r' ),
		};
		const linkCss = ( extra ) =>
			generateStyle( { ...set, ...extra } )
				.split( '}' )
				.filter( ( rule ) => rule.includes( 'review-link' ) )
				.join( '}' );
		// As small as the review date next to it.
		expect( linkCss().match( /font-size: 14px;/g ) ).toHaveLength( 3 );
		expect( linkCss() ).not.toMatch(
			/font-(?!size)|line-height|spacing|text-/
		);
		const css = linkCss( {
			reviewLinkFontWeight: '700',
			reviewLinkLineHeight: { Desktop: '', Tablet: '20', Mobile: '' },
		} );
		expect( css ).toContain( 'font-weight: 700;' );
		expect( css ).toContain( 'line-height: 20px;' );
	} );

	it( 'opens what it saved as a valid block', () => {
		const content = serializedBlock( metadata.name, {
			showReviewLink: true,
			sliderItems: slidesWith( 'https://example.com/r' ),
		} );
		expect( openSavedContent( content ) ).toMatchObject( {
			isValid: true,
			resaved: content,
		} );
	} );
} );
