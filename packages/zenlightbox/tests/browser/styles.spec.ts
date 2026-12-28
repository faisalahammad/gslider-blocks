/**
 * The stylesheet in a real browser: sizes, focus ring, text size, direction,
 * and what a page can change.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';
import { tabTo } from './helpers/keyboard.js';

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

const open = (
	page: Page,
	options: { className?: string; dir?: 'rtl' } = {}
) =>
	page.evaluate(
		( given ) =>
			window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				...given,
			} ).open(),
		options
	);

const closeButton = ( page: Page ) => page.locator( '.zenlightbox-close' );

/** Adds rules after the stylesheets of the page, or before all of them. */
const addRules = ( page: Page, css: string, place: 'before' | 'after' ) =>
	page.evaluate(
		( [ text, at ] ) => {
			const style = document.createElement( 'style' );
			style.textContent = text!;
			document.head[ at === 'before' ? 'prepend' : 'append' ]( style );
		},
		[ css, place ]
	);

test( 'the dialog fills the window', async ( { page } ) => {
	await open( page );
	expect( await page.locator( 'dialog' ).boundingBox() ).toEqual( {
		x: 0,
		y: 0,
		width: 1280,
		height: 900,
	} );
	const rows = await page
		.locator( '.zenlightbox-wrapper' )
		.evaluate( ( node ) => getComputedStyle( node ).gridTemplateRows );
	// The toolbar with the button, the stage with the rest, two empty rows. The last
	// 4px are free, for the bar of Safari on iOS.
	expect( rows.replace( /\[.*?\]\s*/g, '' ).trim() ).toBe(
		'60px 836px 0px 0px'
	);
} );

test( 'a class of the page changes the size of the button', async ( {
	page,
} ) => {
	await page.locator( '#open' ).click();
	expect( await closeButton( page ).boundingBox() ).toMatchObject( {
		width: 44,
		height: 44,
	} );
	await page.keyboard.press( 'Escape' );
	await page.locator( '#open-theme' ).click();
	await expect( page.locator( '.zenlightbox.demo-theme' ) ).toBeVisible();
	expect( await closeButton( page ).boundingBox() ).toEqual( {
		x: 1280 - 16 - 56,
		y: 16,
		width: 56,
		height: 56,
	} );
} );

for ( const place of [ 'before', 'after' ] as const ) {
	for ( const selector of [ '.zenlightbox', '.brand' ] ) {
		test( `${ selector } wins ${ place } the stylesheet`, async ( {
			page,
		} ) => {
			await addRules(
				page,
				`${ selector } { --zenlightbox-control-size: 60px }`,
				place
			);
			await open( page, { className: 'brand' } );
			expect( ( await closeButton( page ).boundingBox() )!.width ).toBe(
				60
			);
		} );
	}
}

test( 'each custom property reaches its element', async ( { page } ) => {
	await addRules(
		page,
		`.brand {
			--zenlightbox-backdrop-color: rgb(1, 1, 1);
			--zenlightbox-backdrop-opacity: 0.25;
			--zenlightbox-color: rgb(2, 2, 2);
			--zenlightbox-font-family: monospace;
			--zenlightbox-font-size: 20px;
			--zenlightbox-line-height: 2;
			--zenlightbox-edge: 30px;
			--zenlightbox-control-size: 50px;
			--zenlightbox-icon-size: 20px;
			--zenlightbox-control-background: rgb(3, 3, 3);
			--zenlightbox-control-background-hover: rgb(4, 4, 4);
			--zenlightbox-control-radius: 5px;
			--zenlightbox-focus-color: rgb(5, 5, 5);
			--zenlightbox-focus-width: 3px;
			--zenlightbox-focus-offset: 6px;
			--zenlightbox-duration: 90ms;
			--zenlightbox-easing: linear;
		}`,
		'after'
	);
	await open( page, { className: 'brand' } );
	const has = async (
		selector: string,
		styles: Record< string, string >
	) => {
		for ( const [ name, value ] of Object.entries( styles ) ) {
			await expect( page.locator( selector ), name ).toHaveCSS(
				name,
				value
			);
		}
	};
	await has( '.zenlightbox-backdrop', {
		'background-color': 'rgb(1, 1, 1)',
		opacity: '0.25',
	} );
	await has( '.zenlightbox', {
		color: 'rgb(2, 2, 2)',
		'font-family': 'monospace',
		'font-size': '20px',
		'line-height': '40px',
	} );
	await has( '.zenlightbox-wrapper', {
		transition: 'opacity 0.09s linear',
	} );
	await has( '.zenlightbox-close .zenlightbox-icon', {
		width: '20px',
		height: '20px',
	} );
	await has( '.zenlightbox-close', {
		'background-color': 'rgb(3, 3, 3)',
		color: 'rgb(2, 2, 2)',
		'border-top-left-radius': '5px',
	} );
	expect( await closeButton( page ).boundingBox() ).toEqual( {
		x: 1280 - 30 - 50,
		y: 30,
		width: 50,
		height: 50,
	} );
	await tabTo( page, closeButton( page ) );
	await has( '.zenlightbox-close', {
		'background-color': 'rgb(4, 4, 4)',
		// Each engine writes the three in an order of its own.
		'outline-width': '3px',
		'outline-style': 'solid',
		'outline-color': 'rgb(5, 5, 5)',
		'outline-offset': '6px',
		// Dark whatever the face is: a light one would hide a light ring.
		'box-shadow': 'rgba(0, 0, 0, 0.8) 0px 0px 0px 11px',
	} );
} );

for ( const [ name, value ] of [
	[ 'color', 'fff' ],
	[ 'control-color', 'fff' ],
	[ 'control-background', 'black 50%' ],
	[ 'focus-color', 'whit' ],
	[ 'icon-size', '32' ],
	[ 'control-size', '44' ],
	[ 'edge', '1 6px' ],
	[ 'focus-width', '3' ],
	[ 'focus-offset', '3' ],
] ) {
	test( `"${ value }" for ${ name } counts as the default`, async ( {
		page,
	} ) => {
		const look = async () => {
			await open( page );
			await tabTo( page, closeButton( page ) );
			const styles = await closeButton( page ).evaluate( ( node ) =>
				[ node, ...node.querySelectorAll( '*' ) ].map( ( element ) => {
					const style = getComputedStyle( element );
					const { x, y, width, height } =
						element.getBoundingClientRect();
					return [
						[ x, y, width, height ],
						style.color,
						style.fill,
						style.backgroundColor,
						style.outline,
						style.outlineOffset,
						style.boxShadow,
					];
				} )
			);
			await page.keyboard.press( 'Escape' );
			await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
			return styles;
		};
		await addRules( page, 'body { color: #333 }', 'after' );
		const before = await look();
		await addRules(
			page,
			`.zenlightbox { --zenlightbox-${ name }: ${ value } }`,
			'after'
		);
		expect( await look() ).toEqual( before );
	} );
}

test( 'a zero needs no unit, and the root changes nothing', async ( {
	page,
} ) => {
	await addRules(
		page,
		':root { --zenlightbox-control-size: 90px } .zenlightbox { --zenlightbox-edge: 0 }',
		'after'
	);
	await open( page );
	expect( await closeButton( page ).boundingBox() ).toEqual( {
		x: 1280 - 44,
		y: 0,
		width: 44,
		height: 44,
	} );
} );

test( 'a class of a framework does not hide the dialog', async ( { page } ) => {
	await addRules(
		page,
		'.modal { display: none; top: 9px } .fade:not(.show) { opacity: 0 }',
		'after'
	);
	await open( page, { className: 'modal fade' } );
	const dialog = page.locator( 'dialog' );
	await expect( dialog ).toHaveCSS( 'opacity', '1' );
	await expect( dialog ).toHaveCSS( 'display', 'block' );
	expect( ( await dialog.boundingBox() )!.y ).toBe( 0 );
} );

test( 'no button is smaller than 24 pixels', async ( { page } ) => {
	await addRules(
		page,
		'.zenlightbox { --zenlightbox-control-size: 10px; --zenlightbox-icon-size: 8px }',
		'after'
	);
	await open( page );
	expect( await closeButton( page ).boundingBox() ).toMatchObject( {
		width: 24,
		height: 24,
	} );
} );

/** Adds a button with text, as the error state has one. */
async function addTextButton( page: Page ) {
	await page.locator( '.zenlightbox-wrapper' ).evaluate( ( wrapper ) => {
		const retry = document.createElement( 'button' );
		retry.className = 'zenlightbox-error-retry';
		retry.textContent = 'Load the picture again';
		retry.setAttribute( 'style', 'place-self: center' );
		wrapper.append( retry );
	} );
	return page.locator( '.zenlightbox-error-retry' );
}

test( 'a button with text grows with it', async ( { page } ) => {
	await open( page );
	const retry = await addTextButton( page );
	const { width, height } = ( await retry.boundingBox() )!;
	expect( width ).toBeGreaterThan( 120 );
	expect( width ).toBeLessThan( 300 );
	expect( height ).toBe( 44 );
	await retry.evaluate(
		( node ) => ( ( node as HTMLButtonElement ).disabled = true )
	);
	await expect( retry ).toHaveCSS( 'opacity', '0.5' );
} );

test( 'the buttons of a theme leave no trace', async ( { page } ) => {
	await open( page );
	const retry = await addTextButton( page );
	const styles = () =>
		retry.evaluate( ( node ) => {
			const style = getComputedStyle( node );
			return Object.fromEntries(
				Array.from( style, ( name ) => [
					name,
					style.getPropertyValue( name ),
				] )
			);
		} );
	const before = await styles();
	const box = await retry.boundingBox();
	await addRules(
		page,
		`button { position: absolute; z-index: 9; display: inline;
			align-items: end; justify-content: end; box-sizing: content-box;
			width: 90%; min-width: 300px; max-width: 60px; height: 90px;
			min-height: 90px; max-height: 20px; margin: 9px; padding: 30px;
			visibility: hidden; border: 5px solid red; border-radius: 3px;
			outline: 3px solid red; background: red; box-shadow: 0 0 9px red;
			color: red; font: italic 900 30px serif; letter-spacing: 5px;
			text-transform: uppercase; opacity: 0.1; transform: scale( 2 );
			translate: 9px; scale: 2; rotate: 9deg; clip-path: circle(3px);
			pointer-events: none; inset: 5px; transition: all 3s; cursor: help }`,
		'after'
	);
	expect( await styles() ).toEqual( before );
	expect( await retry.boundingBox() ).toEqual( box );
} );

const ring = ( page: Page, selector: string ) =>
	page.locator( selector ).evaluate( ( node ) => {
		const { outlineStyle, outlineWidth, outlineOffset, outlineColor } =
			getComputedStyle( node );
		return outlineStyle === 'none'
			? 'none'
			: [ outlineStyle, outlineWidth, outlineOffset, outlineColor ].join(
					' '
			  );
	} );

test.describe( 'the focus ring', () => {
	test( 'is on the button after Tab', async ( { page } ) => {
		// Such a rule is in many themes.
		await addRules( page, '*:focus { outline: none !important }', 'after' );
		await open( page );
		await tabTo( page, closeButton( page ) );
		expect( await ring( page, '.zenlightbox-close' ) ).toBe(
			'solid 2px -4px rgb(255, 255, 255)'
		);
		await expect( closeButton( page ) ).toHaveCSS(
			'background-color',
			'rgba(255, 255, 255, 0.14)'
		);
		await expect( closeButton( page ) ).toHaveCSS(
			'box-shadow',
			'rgba(0, 0, 0, 0.8) 0px 0px 0px 0px'
		);
	} );

	test( 'stays clear of the icon on a small button', async ( { page } ) => {
		await addRules(
			page,
			'.zenlightbox { --zenlightbox-control-size: 24px }',
			'after'
		);
		await open( page );
		await tabTo( page, closeButton( page ) );
		expect( await ring( page, '.zenlightbox-close' ) ).toBe(
			'solid 2px 0px rgb(255, 255, 255)'
		);
		// White on a white picture: the dark face reaches behind the ring.
		await expect( closeButton( page ) ).toHaveCSS(
			'box-shadow',
			'rgba(0, 0, 0, 0.8) 0px 0px 0px 4px'
		);
	} );

	test( 'is around the dialog only for the keyboard', async ( {
		page,
		browserName,
	} ) => {
		const opener = page.locator( '#open' );
		await opener.click();
		await expect( page.locator( 'dialog' ) ).toBeFocused();
		expect( await ring( page, 'dialog' ) ).toBe( 'none' );
		await page.keyboard.press( 'Escape' );
		await expect( opener ).toBeFocused();
		if ( browserName === 'firefox' ) {
			// An opener that was clicked has no ring there when focus is back.
			await page.keyboard.press( 'Tab' );
			await page.keyboard.press( 'Shift+Tab' );
			await expect( opener ).toBeFocused();
		}
		await page.keyboard.press( 'Enter' );
		await expect( page.locator( 'dialog' ) ).toBeFocused();
		expect( await ring( page, 'dialog' ) ).toBe(
			'solid 2px -2px rgb(255, 255, 255)'
		);
	} );

	test( 'is not there when a click gave the opener no focus', async ( {
		page,
	} ) => {
		// Safari focuses no button on a click. A key before it stands for the
		// rest: the browser would show the ring.
		await page.keyboard.press( 'Shift' );
		await page.evaluate( () => {
			const opener = document.getElementById( 'open' )!;
			window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
			} ).open( 0, { opener } );
		} );
		await expect( page.locator( 'dialog' ) ).toBeFocused();
		expect( await ring( page, 'dialog' ) ).toBe( 'none' );
	} );
} );

for ( const [ name, content, size ] of [
	[ 'plain', 'html { font-size: 100% }', 14 ],
	[ 'text at 200 %', 'html { font-size: 200% }', 28 ],
	[
		'text at 200 % and a body in pixels',
		'html { font-size: 200% } body { font-size: 16px }',
		28,
	],
	[
		'a root of 62.5 %',
		'html { font-size: 62.5% } body { font-size: 1.6rem }',
		14,
	],
	[ 'a small body', 'body { font-size: 12px }', 14 ],
] as const ) {
	test( `the text size and a narrow window: ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 320, height: 480 } );
		await page.addStyleTag( { content } );
		await open( page );
		await expect( page.locator( 'dialog' ) ).toHaveCSS(
			'font-size',
			`${ size }px`
		);
		expect( await closeButton( page ).boundingBox() ).toEqual( {
			x: 260,
			y: 16,
			width: 44,
			height: 44,
		} );
		expect(
			await page
				.locator( 'dialog' )
				.evaluate( ( node ) => [ node.scrollWidth, node.scrollHeight ] )
		).toEqual( [ 320, 480 ] );
	} );
}

test( 'the page is no wider with the lightbox', async ( { page } ) => {
	await page.setViewportSize( { width: 320, height: 480 } );
	const wide = () =>
		page.evaluate( () => document.documentElement.scrollWidth );
	const before = await wide();
	await open( page );
	expect( await wide() ).toBe( before );
} );

test( 'the button is at the left from right to left', async ( { page } ) => {
	await open( page, { dir: 'rtl' } );
	expect( await closeButton( page ).boundingBox() ).toMatchObject( {
		x: 16,
		y: 16,
	} );
} );

test( 'the text of the page keeps its styles, and ours has none of them', async ( {
	page,
} ) => {
	await page.addStyleTag( {
		content:
			'body { text-transform: uppercase; letter-spacing: 4px; word-spacing: 9px; text-align: right; text-shadow: 1px 1px red; font-style: italic; line-height: 0; text-indent: 30px; white-space: nowrap; cursor: none }',
	} );
	const styles = () =>
		page.evaluate( () =>
			[ '#marker', '#open' ].map( ( selector ) => {
				const style = getComputedStyle(
					document.querySelector( selector )!
				);
				return Array.from( style, ( name ) => [
					name,
					style.getPropertyValue( name ),
				] );
			} )
		);
	const before = await styles();
	await open( page );
	expect( await styles() ).toEqual( before );
	const dialog = page.locator( 'dialog' );
	for ( const [ name, value ] of Object.entries( {
		'text-transform': 'none',
		'letter-spacing': 'normal',
		'word-spacing': '0px',
		'text-align': 'start',
		'text-shadow': 'none',
		'font-style': 'normal',
		'line-height': '21px',
		'text-indent': '0px',
		'white-space': 'normal',
		cursor: 'auto',
	} ) ) {
		await expect( dialog ).toHaveCSS( name, value );
	}
} );
