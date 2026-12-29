/**
 * Internal dependencies
 */
import savedText from '../savedText';

it.each( [
	[ 'Fish &amp; chips', 'Fish & chips' ],
	[ '5 &lt; 6 &#038; 7 &gt; 6', '5 < 6 & 7 > 6' ],
	[ 'a.jpg?w=1&amp;copy=2', 'a.jpg?w=1&copy=2' ],
	[ 'a.jpg?w=1&copy=2&param=3', 'a.jpg?w=1&copy=2&param=3' ],
	[ 'Fish & chips; <b>', 'Fish & chips; <b>' ],
	[ '&amp;lt;', '&lt;' ],
	[ '', '' ],
] )( 'reads %j as %j', ( stored, text ) => {
	expect( savedText( stored ) ).toBe( text );
} );
