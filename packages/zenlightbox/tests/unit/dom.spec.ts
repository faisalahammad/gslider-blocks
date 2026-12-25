// @vitest-environment-options { "url": "https://example.com/shop/page.html" }
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	createElement,
	createSvg,
	documentBody,
	setAttr,
	setText,
	setUrl,
} from '../../src/core/dom.js';
import { drawIcon } from '../../src/core/icons.js';

afterEach( () => {
	vi.restoreAllMocks();
	for ( const name of Object.keys( document ) ) {
		Reflect.deleteProperty( document, name );
	}
} );

/** What an element of that name on the page does to `document`. */
const shadow = ( ...names: string[] ) => {
	for ( const name of names ) {
		Object.defineProperty( document, name, {
			value: new Image(),
			configurable: true,
			enumerable: true,
		} );
	}
};

describe( 'documentBody', () => {
	it( 'gives the real body', () => {
		const body = document.querySelector( 'body' );
		shadow( 'body' );
		expect( document.body ).toBeInstanceOf( HTMLImageElement );
		expect( documentBody() ).toBe( body );
	} );

	it( 'gives null for no body and for a frameset', () => {
		const get = vi.spyOn( Document.prototype, 'body', 'get' );
		for ( const body of [ null, document.createElement( 'frameset' ) ] ) {
			get.mockReturnValue( body as HTMLElement );
			expect( documentBody() ).toBeNull();
		}
	} );
} );

it( 'builds elements on a page that hides the methods', () => {
	shadow( 'createElement', 'createElementNS' );
	const element = createElement( 'div', 'a' );
	expect( element ).toBeInstanceOf( HTMLDivElement );
	expect( element.className ).toBe( 'a' );
	expect( createElement( 'p' ).hasAttribute( 'class' ) ).toBe( false );
	expect( createSvg( '0 0 1 1', [] ) ).toBeInstanceOf( SVGSVGElement );
} );

it( 'writes a text that looks like markup as one text node', () => {
	const element = createElement( 'div' );
	const text = '<img src=x onerror=alert(1)>&amp;<b>A</b>';
	setText( element, text );
	expect( element.childElementCount ).toBe( 0 );
	expect( element.childNodes ).toHaveLength( 1 );
	expect( element.textContent ).toBe( text );
} );

describe( 'setAttr', () => {
	it( 'writes only the names of the list', () => {
		const element = createElement( 'img' );
		for ( const name of [
			'style',
			'id',
			'name',
			'href',
			'src',
			'srcdoc',
			'target',
			'onclick',
			'onload',
			'ALT',
			'xlink:href',
			'__proto__',
			'constructor',
			'',
		] ) {
			setAttr( element, name as 'alt', 'a' );
			setAttr( element, name as 'alt', true );
		}
		expect( element.getAttributeNames() ).toEqual( [] );
		element.id = 'a';
		setAttr( element, 'id' as 'alt', false );
		expect( element.id ).toBe( 'a' );
	} );

	it( 'takes a text, a number and a boolean', () => {
		const element = createElement( 'button' );
		setAttr( element, 'aria-label', '"><b>' );
		setAttr( element, 'data-zenlightbox-index', 0 );
		setAttr( element, 'inert', true );
		expect( element.getAttribute( 'aria-label' ) ).toBe( '"><b>' );
		expect( element.getAttribute( 'data-zenlightbox-index' ) ).toBe( '0' );
		expect( element.getAttribute( 'inert' ) ).toBe( '' );
		setAttr( element, 'inert', false );
		setAttr( element, 'inert', false );
		expect( element.hasAttribute( 'inert' ) ).toBe( false );
	} );
} );

it( 'sets an address only when it is allowed', () => {
	const image = createElement( 'img' );
	expect( setUrl( image, 'src', 'javascript:alert(1)', 'image' ) ).toBe(
		false
	);
	expect( setUrl( image, 'src', 'data:image/png,x', 'image' ) ).toBe( false );
	expect( image.hasAttribute( 'src' ) ).toBe( false );
	expect( setUrl( image, 'src', 'a.jpg', 'image' ) ).toBe( true );
	expect( image.getAttribute( 'src' ) ).toBe(
		'https://example.com/shop/a.jpg'
	);
	// A rejected address leaves the one before.
	expect( setUrl( image, 'src', '', 'image' ) ).toBe( false );
	expect( image.getAttribute( 'src' ) ).toContain( 'a.jpg' );

	const video = createElement( 'video' );
	const allowLocal = { allowLocal: true };
	expect(
		setUrl( video, 'poster', 'data:image/png,x', 'poster', allowLocal )
	).toBe( true );
	expect( video.getAttribute( 'poster' ) ).toBe( 'data:image/png,x' );
} );

it( 'builds an icon of paths alone, hidden from a screen reader', () => {
	const svg = createSvg( '0 0 24 24', [ 'M0 0', 'M1 1' ] );
	expect( svg ).toBeInstanceOf( SVGSVGElement );
	expect( svg.getAttribute( 'viewBox' ) ).toBe( '0 0 24 24' );
	expect( svg.getAttribute( 'aria-hidden' ) ).toBe( 'true' );
	expect( svg.getAttribute( 'focusable' ) ).toBe( 'false' );
	for ( const icon of [ svg, drawIcon( 'close' ), drawIcon( 'error' ) ] ) {
		expect( icon.childElementCount ).toBeGreaterThan( 0 );
		for ( const child of icon.children ) {
			expect( child.namespaceURI ).toBe( svg.namespaceURI );
			expect( child.localName ).toBe( 'path' );
			expect( child.getAttributeNames() ).toEqual( [ 'd' ] );
		}
	}
} );

it( 'leaves out what is no path and no view box', () => {
	const viewBox = ( value: unknown ) =>
		createSvg( value as string, [] ).getAttribute( 'viewBox' );
	for ( const good of [ '0 0 24 24', '-1.5 -2 512 512.25' ] ) {
		expect( viewBox( good ) ).toBe( good );
	}
	for ( const bad of [
		'',
		'0 0 24',
		'0,0,24,24',
		' 0 0 1 1',
		'0 0 1 1"',
		null,
		4,
	] ) {
		expect( viewBox( bad ) ).toBe( '0 0 24 24' );
	}
	const paths = ( value: unknown ) =>
		[ ...createSvg( '0 0 1 1', value as string[] ).children ].map(
			( path ) => path.getAttribute( 'd' )
		);
	expect(
		paths( [
			'M1-2.5e3,4\n5a1 1 0 01 2 2z',
			'M0 0"/><script>',
			'url(#a)',
			'',
			null,
			'M'.repeat( 2001 ),
			'M1 1',
		] )
	).toEqual( [ 'M1-2.5e3,4\n5a1 1 0 01 2 2z', 'M1 1' ] );
	expect( paths( Array( 20 ).fill( 'M1 1' ) ) ).toHaveLength( 16 );
	for ( const bad of [ undefined, null, 'M1 1', {} ] ) {
		expect( paths( bad ) ).toEqual( [] );
	}
} );

/** Read by the type check. The function never runs. */
export function types() {
	// @ts-expect-error No link.
	createElement( 'a' );
	// @ts-expect-error No script.
	createElement( 'script' );
	// @ts-expect-error No base address.
	createElement( 'base' );
	// @ts-expect-error Not on the list.
	setAttr( createElement( 'div' ), 'style', 'a' );
	// @ts-expect-error A div has no address.
	setUrl( createElement( 'div' ), 'src', 'a', 'image' );
}
