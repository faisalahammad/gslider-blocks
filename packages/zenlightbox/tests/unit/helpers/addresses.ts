/**
 * Addresses and what becomes of them on the page BASE.
 *
 * Browsers differ in three rows, each time without harm: Firefox ends an
 * address at a null byte and refuses a line break inside "data:", and Chrome
 * takes a host name with a space in it.
 */
import type { UrlPurpose } from '../../../src/core/url.js';

export const BASE = 'https://example.com/shop/page.html?a=1#b';
export const PURPOSES: readonly UrlPurpose[] = [
	'image',
	'thumb',
	'poster',
	'video',
	'track',
];

const SHOP = 'https://example.com/shop/';
/** 2,048 characters. */
const LONGEST = `https://example.com/${ 'a'.repeat( 2028 ) }`;

/** Allowed for every purpose, with and without `allowLocal`: text and result. */
export const WEB: readonly ( readonly [ string, string ] )[] = [
	[ 'a.jpg', `${ SHOP }a.jpg` ],
	[ './a.jpg', `${ SHOP }a.jpg` ],
	[ '../../../a.jpg', 'https://example.com/a.jpg' ],
	[ '/a.jpg', 'https://example.com/a.jpg' ],
	[ '?b=2', `${ SHOP }page.html?b=2` ],
	[ '#c', `${ SHOP }page.html?a=1#c` ],
	[ '//cdn.example.com/a.jpg', 'https://cdn.example.com/a.jpg' ],
	[ 'http://example.com/a.jpg', 'http://example.com/a.jpg' ],
	[ 'https://example.com/a.jpg', 'https://example.com/a.jpg' ],
	[ 'HTTPS://EXAMPLE.COM/A.jpg', 'https://example.com/A.jpg' ],
	[ ' \t\n\f\r\v a.jpg \t\n\f\r\v ', `${ SHOP }a.jpg` ],
	[
		'\u00a0\ufeff\u2003https://example.com/a.jpg\u00a0',
		'https://example.com/a.jpg',
	],
	[ 'ht\ttp\ns://exam\rple.com/a.jpg', 'https://example.com/a.jpg' ],

	// Slashes the other way round, too many or missing.
	[ 'https:\\\\cdn.example.com\\a.jpg', 'https://cdn.example.com/a.jpg' ],
	[ '/\\cdn.example.com/a.jpg', 'https://cdn.example.com/a.jpg' ],
	[ '///cdn.example.com/a.jpg', 'https://cdn.example.com/a.jpg' ],
	[ 'http:/cdn.example.com/a.jpg', 'http://cdn.example.com/a.jpg' ],
	[ 'http:cdn.example.com/a.jpg', 'http://cdn.example.com/a.jpg' ],
	[ 'https:a.jpg', `${ SHOP }a.jpg` ],

	// Hosts.
	[ 'http://2130706433/a.jpg', 'http://127.0.0.1/a.jpg' ],
	[ 'http://0x7f.1/a.jpg', 'http://127.0.0.1/a.jpg' ],
	[ 'https://[::1]:8080/a.jpg', 'https://[::1]:8080/a.jpg' ],
	[
		'https://b\u00fccher.example/a.jpg',
		'https://xn--bcher-kva.example/a.jpg',
	],
	[ 'https://example.com:0/a.jpg', 'https://example.com:0/a.jpg' ],
	[ 'https://example.com:443/a.jpg', 'https://example.com/a.jpg' ],
	// Nothing before the "@" is no user name, and it is gone in the result.
	[ 'https://@example.com/a.jpg', 'https://example.com/a.jpg' ],
	[ 'https://:@example.com/a.jpg', 'https://example.com/a.jpg' ],
	// The host ends at the backslash.
	[
		'https://example.org\\@example.net/a.jpg',
		'https://example.org/@example.net/a.jpg',
	],
	[ '/@user/a.jpg', 'https://example.com/@user/a.jpg' ],

	// Encoded in the result.
	[ 'a b"<>.jpg', `${ SHOP }a%20b%22%3C%3E.jpg` ],
	[ '\u00fc.jpg', `${ SHOP }%C3%BC.jpg` ],
	[ '\ud800.jpg', `${ SHOP }%EF%BF%BD.jpg` ],

	// These name no protocol, so they are files of the page's own server.
	[ '%6aavascript:alert(1)', `${ SHOP }%6aavascript:alert(1)` ],
	[ 'javascript&colon;alert(1)', `${ SHOP }javascript&colon;alert(1)` ],
	[ 'javascript\uff1aalert(1)', `${ SHOP }javascript%EF%BC%9Aalert(1)` ],
	[ '\uff4aavascript:alert(1)', `${ SHOP }%EF%BD%8Aavascript:alert(1)` ],
	[ 'java\0script:alert(1)', `${ SHOP }java%00script:alert(1)` ],
	[ 'java\vscript:alert(1)', `${ SHOP }java%0Bscript:alert(1)` ],
	[ 'java\u200bscript:alert(1)', `${ SHOP }java%E2%80%8Bscript:alert(1)` ],
	[ '\u200bjavascript:alert(1)', `${ SHOP }%E2%80%8Bjavascript:alert(1)` ],
	[ '\u202ejavascript:alert(1)', `${ SHOP }%E2%80%AEjavascript:alert(1)` ],
	[ './javascript:alert(1)', `${ SHOP }javascript:alert(1)` ],

	// The limit, before and after the white space is gone.
	[ LONGEST, LONGEST ],
	[ `  ${ LONGEST }  `, LONGEST ],
];

const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

/** Allowed for some purposes, and only with `allowLocal`. */
export const LOCAL: readonly {
	purposes: readonly UrlPurpose[];
	rows: readonly ( readonly [ string, string ] )[];
}[] = [
	{
		purposes: [ 'image', 'thumb', 'poster' ],
		rows: [
			...[ 'png', 'jpeg', 'gif', 'webp', 'avif' ].map(
				( type ) =>
					[
						`data:image/${ type };base64,AAAA`,
						`data:image/${ type };base64,AAAA`,
					] as const
			),
			[ GIF, GIF ],
			[ ' DATA:image/gif,x ', 'data:image/gif,x' ],
			[ 'da\nta:image/gif,x', 'data:image/gif,x' ],
			[ 'data:IMAGE/PNG;BASE64,AAAA', 'data:IMAGE/PNG;BASE64,AAAA' ],
			[
				'data:image/png;a=b;base64,AAAA',
				'data:image/png;a=b;base64,AAAA',
			],
			// Its type is that of a PNG file, so it is never read as SVG.
			[ 'data:image/png,<svg/>', 'data:image/png,<svg/>' ],
			[
				'data:image/png;image/svg+xml,x',
				'data:image/png;image/svg+xml,x',
			],
			[
				`data:image/png,${ 'a'.repeat( 2033 ) }`,
				`data:image/png,${ 'a'.repeat( 2033 ) }`,
			],
		],
	},
	{
		purposes: [ 'image', 'thumb', 'poster', 'video' ],
		rows: [
			[
				'blob:https://example.com/0f0e0d0c-0b0a',
				'blob:https://example.com/0f0e0d0c-0b0a',
			],
			[ 'BLOB:null/0f0e0d0c-0b0a', 'blob:null/0f0e0d0c-0b0a' ],
		],
	},
];

/** Refused for every purpose, with and without `allowLocal`. */
export const REFUSED: readonly unknown[] = [
	'javascript:alert(1)',
	'JavaScript:alert(1)',
	' javascript:alert(1)',
	'java\tscript:alert(1)',
	'java\nscript:alert(1)',
	'java\rscript:alert(1)',
	'j\na\rv\ta\nscript\t:alert(1)',
	'\0javascript:alert(1)',
	'\u0001\u001f javascript:alert(1)',
	'\u00a0javascript:alert(1)',
	'\ufeffjavascript:alert(1)',
	'javascript://example.com/%0aalert(1)',
	'vbscript:x',
	'file:///etc/passwd',
	'ftp://example.com/a.jpg',
	'view-source:https://example.com/',
	'filesystem:https://example.com/temporary/a.jpg',
	'about:blank',
	'mailto:a@example.com',
	'intent://example.com/#Intent;end',
	'ws://example.com/',
	'chrome://settings',
	'x:a.jpg',

	'https://user:password@example.com/a.jpg',
	'https://user@example.com/a.jpg',
	'https://:password@example.com/a.jpg',
	'https://example.com:99999/a.jpg',
	'https://example.com:80a/a.jpg',
	'https://',
	'https://exa mple.com/a.jpg',
	'https://example.com%00/a.jpg',
	'https://999.999.999.999/a.jpg',

	'data:text/html,<script>alert(1)</script>',
	'data:image/svg+xml,<svg/>',
	'data:image/svg+xml;base64,AAAA',
	'DATA:IMAGE/SVG+XML,x',
	'data:,x',
	'data:;base64,AAAA',
	'data:image/pngx,x',
	'data:image/pn,x',
	'data:image/*,x',
	'data: image/png,x',
	'data:image/png ,x',
	'data:image/p%6eg,x',
	'data:image/png',
	'data:image/png;base64',
	'data:image/png?,x',
	'data:image/png#,x',
	'data:/image/png,x',
	'data://image/png,x',
	'data:image/svg+xml;image/png,x',
	'data:x;,image/png,x',
	`data:image/png,${ 'a'.repeat( 2034 ) }`,

	`${ LONGEST }a`,
	`  ${ LONGEST }a  `,
	// Too long as it comes in, short once it is resolved.
	`${ 'a/../'.repeat( 500 ) }a.jpg`,
	// Short enough as it comes in, too long once it is encoded or resolved.
	'\u20ac'.repeat( 300 ),
	'a'.repeat( 2048 ),

	'',
	'   ',
	'\t\n\u00a0\ufeff',
	null,
	undefined,
	42,
	true,
	{},
	[],
	[ 'https://example.com/a.jpg' ],
	Object( 'https://example.com/a.jpg' ),
	{ toString: () => 'https://example.com/a.jpg' },
	new URL( 'https://example.com/a.jpg' ),
	Symbol( 'https://example.com/a.jpg' ),
	() => 'https://example.com/a.jpg',
];

const A = `${ SHOP }a.jpg`;
const B = `${ SHOP }b.jpg`;
const many = ( count: number ) =>
	Array.from( { length: count }, ( _, index ) => `${ index }.jpg` );

/** Lists that pass, with `allowLocal` where the third value says so. */
export const LISTS: readonly ( readonly [ string, string, true? ] )[] = [
	[ 'a.jpg 480w, b.jpg 1200w', `${ A } 480w, ${ B } 1200w` ],
	[ 'a.jpg 1x, b.jpg 1.5x', `${ A } 1x, ${ B } 1.5x` ],
	[ 'a.jpg 1.3333333333333333x', `${ A } 1.3333333333333333x` ],
	[ 'a.jpg 0.5x', `${ A } 0.5x` ],
	[ 'a.jpg 0.1x, b.jpg 99999w', `${ A } 0.1x, ${ B } 99999w` ],
	[ 'a.jpg', A ],
	[ 'a.jpg, b.jpg 2x', `${ A }, ${ B } 2x` ],
	[ 'a.jpg 2x, b.jpg', `${ A } 2x, ${ B }` ],
	[ 'a.jpg , b.jpg 2x', `${ A }, ${ B } 2x` ],
	[ 'a.jpg 1x,b.jpg 2x', `${ A } 1x, ${ B } 2x` ],
	// One address: the comma is inside it.
	[ 'a.jpg,b.jpg 2x', `${ SHOP }a.jpg,b.jpg 2x` ],
	[ 'w_300,h_200/a.jpg 1x', `${ SHOP }w_300,h_200/a.jpg 1x` ],
	// Commas and white space around the candidates.
	[ ',a.jpg 1x', `${ A } 1x` ],
	[ ' , ,\t, a.jpg 1x , ,', `${ A } 1x` ],
	[ 'a.jpg,,, b.jpg,', `${ A }, ${ B }` ],
	[ 'a.jpg 1x,, b.jpg 2x', `${ A } 1x, ${ B } 2x` ],
	[ '\ta.jpg\f1x\r\n,\n\tb.jpg\t2x\f', `${ A } 1x, ${ B } 2x` ],
	[ '"a.jpg," 1x', `${ SHOP }%22a.jpg,%22 1x` ],
	[
		many( 32 ).join( ', ' ),
		many( 32 )
			.map( ( name ) => SHOP + name )
			.join( ', ' ),
	],
	[ `${ GIF } 1x, a.jpg 2x`, `${ GIF } 1x, ${ A } 2x`, true ],
	[ `${ GIF }, a.jpg 2x`, `${ GIF }, ${ A } 2x`, true ],
	[ 'blob:null/0f0e 2x', 'blob:null/0f0e 2x', true ],
];

/** Lists that are refused, with and without `allowLocal`. */
export const REFUSED_LISTS: readonly unknown[] = [
	'a.jpg 1x, javascript:alert(1) 2x',
	'javascript:alert(1), a.jpg 2x',
	'a.jpg 1x, java\tscript:alert(1) 2x',
	'a.jpg 1x, https://user@example.com/b.jpg 2x',
	'a.jpg 1x, https://example.com:99999/b.jpg 2x',
	'data:image/svg+xml,x 1x',
	// The comma that starts the data ends the address here.
	'data:image/png, a.jpg',
	...[
		'2q',
		'1.5w',
		'0w',
		'01w',
		'-1w',
		'+1w',
		'100W',
		'100h',
		'100w 50h',
		'1x 2x',
		'100w 1x',
		'1 x',
		'w',
		'x',
		'1.x',
		'.5x',
		'1e3x',
		'+1x',
		'-1x',
		'NaNx',
		'0x',
		'0.00x',
		'0.09x',
		'0.000001x',
		'100000w',
		'0x10x',
		'\uff11x',
		'1x\u00a0',
		'1x\v',
		'(1x)',
		'(1x, b.jpg 2x)',
		'1x (',
		'1x;',
		`1${ '0'.repeat( 20 ) }w`,
	].flatMap( ( descriptor ) => [
		`a.jpg ${ descriptor }`,
		`a.jpg ${ descriptor }, b.jpg 3x`,
		`b.jpg 3x, a.jpg ${ descriptor }`,
	] ),
	many( 33 ).join( ', ' ),
	`${ LONGEST }a 1x`,
	// A comma or a space at the end that the address parser brings to light.
	'a.jpg,\u00a0 1x',
	'a.jpg,\0 1x',
	'',
	' ',
	',',
	' , , ',
	null,
	undefined,
	42,
	{},
	[ 'a.jpg 1x' ],
	Object( 'a.jpg 1x' ),
	{ toString: () => 'a.jpg 1x' },
];
