/**
 * Internal dependencies
 */
import imageOf, { cleanAddress } from '../imageOf';
import { LINK_PROTOCOLS } from '../captionHtml';
import { completeItem } from '../items';

const addressOf = ( beforeUrl ) =>
	imageOf( completeItem( { beforeUrl } ), 'before', {} ).src;

it( 'decodes an address that WordPress stored with entities', () => {
	expect( addressOf( 'https://example.com/a.jpg?w=1&amp;h=2' ) ).toBe(
		'https://example.com/a.jpg?w=1&h=2'
	);
} );

// What esc_url() of WordPress answered for each, with the schemes http and https.
it.each( [
	[ 'https://example.com/a.jpg' ],
	[ 'HTTP://example.com/a.jpg' ],
	[ '//example.com/a.jpg' ],
	[ '/a.jpg' ],
	[ '?image=1' ],
	[ 'image.php' ],
	[ 'images/?name=a:b' ],
	[ ' \n https://example.com/a.jpg', 'https://example.com/a.jpg' ],
	[ 'https://example.com/a b.jpg', 'https://example.com/a%20b.jpg' ],
	[ 'example.com/a.jpg', 'http://example.com/a.jpg' ],
	[ 'a.jpg', 'http://a.jpg' ],
	[ 'https://example.com/%0%0aAa.jpg', 'https://example.com/a.jpg' ],
	[ 'https;//example.com/a.jpg', 'https://example.com/a.jpg' ],
	[ 'https://example.com/<b>"é.jpg', 'https://example.com/bé.jpg' ],
] )( 'takes %j', ( typed, address = typed ) => {
	expect( cleanAddress( typed ) ).toBe( address );
} );

it.each( [
	'javascript:x',
	'JavaScript:x',
	' javascript:x',
	'\u0001javascript:x',
	'java\tscript:x',
	'java script:x',
	'java&#115;cript:x',
	'\u00a0https://example.com/a.jpg',
	'data:image/png;base64,AAAA',
	'da\tta:image/png;base64,AAAA',
	'blob:https://example.com/1',
	'mailto:a@example.com',
	'ftp://example.com/a.jpg',
	'img/a:b.jpg',
	'photo 1:2.jpg',
	'?image&#58;1',
	'#a&#058;b',
	'image.php?a&#x3a;b',
	'<>',
	'   ',
	'',
] )( 'refuses %j', ( typed ) => {
	expect( cleanAddress( typed ) ).toBe( '' );
} );

// The same, with the schemes of a link.
it.each( [
	[ 'tel:+88-017' ],
	[ 'mailto:a@example.com?body=b%0Ac' ],
	[ '#place' ],
	[ '/a' ],
	[ 'https://example.com/' ],
	[ 'example.com', 'http://example.com' ],
	[ 'tel:+88 (017)', 'tel:+88%20(017)' ],
	[ 'tel:1%0a2', 'tel:12' ],
	[ 'javascript:x', '' ],
	[ 'java&#115;cript:x', '' ],
	[ 'data:text/html,x', '' ],
	[ 'sms:1', '' ],
	[ 'ftp://example.com/', '' ],
] )( 'reads the link %j', ( typed, address = typed ) => {
	expect( cleanAddress( typed, LINK_PROTOCOLS ) ).toBe( address );
} );

it.each( [
	[ 12, 12 ],
	[ '12', 12 ],
	[ ' 12.9 ', 12 ],
	[ '1e3', 1000 ],
	[ '0xC', 0 ],
	[ '0b11', 0 ],
	[ '12abc', 0 ],
	[ '', 0 ],
	[ true, 0 ],
	[ [ 12 ], 0 ],
	[ null, 0 ],
	[ -5, 0 ],
	[ 1e30, 0 ],
	[ 'Infinity', 0 ],
] )( 'reads the ID %j as %i', ( beforeId, expected ) => {
	expect( completeItem( { beforeId } ).beforeId ).toBe( expected );
} );
