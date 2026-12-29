/**
 * What the canvas prints of a caption, which can come from pasted block code.
 */

/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/**
 * Internal dependencies
 */
import captionHtml, * as lists from '../captionHtml';

const { editableHtml } = lists;

const PHP = fs.readFileSync(
	path.join(
		__dirname,
		'../../../../includes/Blocks/BeforeAfter/BeforeAfterRenderer.php'
	),
	'utf8'
);

it.each( [
	'CAPTION_TAGS',
	'CAPTION_ATTRIBUTES',
	'LINK_ATTRIBUTES',
	'LINK_PROTOCOLS',
	'REMOVED_ELEMENTS',
] )( '%s is the list of the page', ( name ) => {
	const [ , list ] = PHP.match(
		new RegExp( `const ${ name } = array\\((.*?)\\);`, 's' )
	);
	expect( lists[ name ] ).toEqual(
		[ ...list.matchAll( /'([^']+)'/g ) ].map( ( match ) => match[ 1 ] )
	);
} );

it.each( [
	[ 'text', '5 &lt; 6 &amp; 7' ],
	[ 'tags in each other', 'One <b>street, <i>ten</i></b> years<br>apart' ],
	[
		'every attribute of a link',
		'<a class="a" dir="rtl" lang="ar" title="b" href="/c?d=1&amp;e=2" rel="nofollow" target="_blank">f</a>',
	],
] )( 'keeps %s', ( what, html ) => {
	expect( captionHtml( html ) ).toBe( html );
} );

it.each( [
	[ 'an event', '<b onclick="x()" ONFOCUS="x()">a</b>', '<b>a</b>' ],
	[
		'a style, an ID and data',
		'<b style="position:fixed" id="a" data-b="c">a</b>',
		'<b>a</b>',
	],
	[ 'a link attribute elsewhere', '<b href="/a">a</b>', '<b>a</b>' ],
	[ 'a comment', 'a<!-- <b>x</b> -->b', 'ab' ],
	[ 'a comment without an end', 'a<!-- <b>x</b>', 'a' ],
	[ 'a heading', '<h2>a <b>b</b></h2>', 'a <b>b</b>' ],
	[ 'a table', '<table><tr><td>a</td></tr></table>', 'a' ],
	[ 'an image', 'a<img src="x" onerror="x()">', 'a' ],
	[ 'a field', 'a<input autofocus onfocus="x()"><button>b</button>', 'ab' ],
	[ 'a form', '<form action="javascript:x()">a</form>', 'a' ],
	[ 'a frame', 'a<iframe src="javascript:parent.x()"></iframe>', 'a' ],
	[
		'a frame with a page',
		'a<iframe srcdoc="&lt;script>parent.x()&lt;/script>"></iframe>',
		'a',
	],
	[
		'a refresh',
		'a<meta http-equiv="refresh" content="0;url=//b.com">',
		'a',
	],
	[
		'other files',
		'a<link rel="stylesheet" href="//b.com"><embed src="b">',
		'a',
	],
	[ 'another base', 'a<base href="//b.com">', 'a' ],
	[ 'a style element', 'a<style>* { display: none }</style>b', 'ab' ],
	[ 'a style without an end', 'a<style>* { display: none }', 'a' ],
	[ 'a script without an end', 'a<script>x()', 'a' ],
	[
		'a script in a drawing',
		'a<svg><script>x()</script><a>b</a></svg>',
		'a',
	],
	[ 'a template', 'a<template><img src="x" onerror="x()"></template>', 'a' ],
	[ 'text for no script', 'a<noscript><b>b</b></noscript>', 'a' ],
	[ 'an object', 'a<object data="data:text/html,b"><b>c</b></object>', 'a' ],
	[
		'HTML that changes when it is read again',
		'a<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;img src=1 onerror=x()&gt;">',
		'a',
	],
] )( 'takes out %s', ( what, html, expected ) => {
	expect( captionHtml( html ) ).toBe( expected );
} );

describe( 'The address of a link', () => {
	const link = ( address ) => {
		const a = document.createElement( 'a' );
		a.setAttribute( 'href', address );
		a.append( 'a' );
		return a.outerHTML;
	};

	it.each( [
		'https://example.com/',
		'http://example.com/',
		'HTTPS://example.com/',
		'//example.com/',
		'mailto:a@example.com',
		'tel:+123',
		'/a',
		'a/b.html',
		'?a=b',
		'#a',
		'',
	] )( 'stays: %s', ( address ) => {
		expect( captionHtml( link( address ) ) ).toBe( link( address ) );
	} );

	it.each( [
		'javascript:x()',
		'JaVaScRiPt:x()',
		' javascript:x()',
		'\u0001javascript:x()',
		'java\tscript:x()',
		'java\nscript:x()',
		'javascript\r:x()',
		'data:text/html,x',
		'vbscript:x',
		'blob:https://example.com/a',
		'file:///a',
		'https://[',
	] )( 'goes, but not its text: %j', ( address ) => {
		expect( captionHtml( link( address ) ) ).toBe( '<a>a</a>' );
	} );

	it.each( [
		'&#106;avascript:x()',
		'&#x6A;avascript&colon;x()',
		'java&Tab;script:x()',
		'java&NewLine;script:x()',
	] )( 'goes when it is written with entities: %s', ( address ) => {
		expect( captionHtml( `<a href="${ address }">a</a>` ) ).toBe(
			'<a>a</a>'
		);
	} );
} );

it.each( [
	'',
	'  ',
	'<b></b>',
	'<b> </b>',
	'<br>',
	'&nbsp;',
	'<a href="/a">&#8203;</a>',
	'<img src="a.jpg">',
	'<style>a',
] )( 'is empty without a text to see: %j', ( html ) => {
	expect( captionHtml( html ) ).toBe( '' );
} );

it( 'does not build unchecked HTML in the document of the editor', () => {
	const inEditor = document.createElement( 'div' );
	const setter = jest.spyOn( window.Element.prototype, 'innerHTML', 'set' );
	captionHtml( '<img src="x">a' );
	const owners = setter.mock.contexts.map( ( node ) => node.ownerDocument );
	setter.mockRestore();
	expect( owners ).toHaveLength( 1 );
	expect( owners[ 0 ] ).not.toBe( inEditor.ownerDocument );
	expect( owners[ 0 ].defaultView ).toBeNull();
} );

describe( 'A field of the canvas', () => {
	it.each( [
		'a ',
		' ',
		'5 &lt; 6 &amp; 7 > 6',
		'a\u00a0b',
		'<b>a</b> <a href="/b" target="_blank" rel="noopener">b</a> ',
	] )( 'gets back what was typed in it: %j', ( html ) => {
		expect( editableHtml( html ) ).toBe( html );
	} );

	it.each( [
		[ 'a<img src="x" onerror="x()"> ', 'a ' ],
		[ '<b onclick="x()">a</b>', '<b>a</b>' ],
		[ '<a href="javascript:x()">a</a>', '<a>a</a>' ],
		[ '<h2>a</h2><script>x()</script>', 'a' ],
	] )( 'gets nothing that the page would not print: %s', ( html, safe ) => {
		expect( editableHtml( html ) ).toBe( safe );
	} );
} );
