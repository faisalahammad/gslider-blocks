/**
 * Internal dependencies
 */
import { markupForm } from './helpers/markupForm';

describe( 'markupForm', () => {
	it( 'puts each tag and each text on a line of its own', () => {
		expect(
			markupForm( '<p>One <b>two</b><br/>three</p><!-- note --><hr>' )
		).toBe( '<p>\nOne \n<b>\ntwo\n</b>\n<br>\nthree\n</p>\n<hr>\n' );
	} );

	it( 'sorts the attributes and writes names in lower case', () => {
		const form = '<svg aria-hidden="true" viewbox="0 0 1 1">\n</svg>\n';
		expect(
			markupForm( '<svg viewBox="0 0 1 1" aria-hidden="true"></svg>' )
		).toBe( form );
		expect(
			markupForm( "<svg ARIA-HIDDEN='true' viewBox='0 0 1 1' />" )
		).toBe( form );
	} );

	it( 'writes &, <, > and " as entities, in values and in text', () => {
		expect(
			markupForm( `<i title='"a" &#38; <b>'>"a" &amp; &lt;b&gt; 'c'</i>` )
		).toBe(
			'<i title="&quot;a&quot; &amp; &lt;b&gt;">\n&quot;a&quot; &amp; &lt;b&gt; \'c\'\n</i>\n'
		);
	} );

	it( 'keeps the order of classes and declarations and cleans the space', () => {
		expect(
			markupForm(
				'<i class=" b  a\n" style=" --b: 1px ; --a:2px; "></i>'
			)
		).toBe( '<i class="b a" style="--b: 1px;--a:2px">\n</i>\n' );
	} );

	it( 'keeps other values as they are', () => {
		expect( markupForm( '<i title=" a  b "></i>' ) ).toBe(
			'<i title=" a  b ">\n</i>\n'
		);
	} );

	it( 'trims text and drops empty text, but keeps a no-break space', () => {
		expect(
			markupForm( '<p> \n a \t b </p> <div> <p>\u00a0</p>\n</div>' )
		).toBe( '<p>\na b\n</p>\n<div>\n<p>\n\u00a0\n</p>\n</div>\n' );
	} );

	// The PHP test of a block that builds this form checks the same pairs.
	it.each( [
		[ '<p>Photo by <a>Ann</a></p>', '<p>Photo by<a>Ann</a></p>' ],
		[ '<p><a>Ann</a> took it</p>', '<p><a>Ann</a>took it</p>' ],
		[ '<p>by<a> Ann</a></p>', '<p>by<a>Ann</a></p>' ],
		[ '<p><a>Ann </a>took it</p>', '<p><a>Ann</a>took it</p>' ],
		[ '<p><b>a</b> <i>b</i></p>', '<p><b>a</b><i>b</i></p>' ],
		[ '<p><a><b>x</b> </a>y</p>', '<p><a><b>x</b></a>y</p>' ],
		[ '<p>x<a> <b>y</b></a></p>', '<p>x<a><b>y</b></a></p>' ],
	] )( 'tells %s from %s', ( spaced, joined ) => {
		expect( markupForm( spaced ) ).not.toBe( markupForm( joined ) );
		expect( markupForm( spaced.replace( / /g, ' \n\t' ) ) ).toBe(
			markupForm( spaced )
		);
	} );

	it( 'leaves out the named attributes of the named tag only', () => {
		expect(
			markupForm( '<img width="1" alt=""><hr width="1">', {
				img: [ 'width' ],
			} )
		).toBe( '<img alt="">\n<hr width="1">\n' );
	} );
} );
