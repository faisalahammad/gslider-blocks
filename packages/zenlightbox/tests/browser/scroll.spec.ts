/**
 * The page behind the dialog in a real browser: it stays where it is, whatever
 * the visitor does, and it is as it was after the close.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';
import { tabTo } from './helpers/keyboard.js';

// The browser of the run hides every scrollbar unless it is told not to.
test.use( {
	launchOptions: {
		ignoreDefaultArgs: [ '--hide-scrollbars' ],
	},
} );

const TOP = 400;

/** Everything about the page that must not change. */
const state = ( page: Page ) =>
	page.evaluate( () => {
		const { documentElement: root, body } = document;
		const box = ( id: string ) => {
			const { x, y, width } = document
				.getElementById( id )!
				.getBoundingClientRect();
			return [ x, y, width ];
		};
		return {
			scroll: [ window.scrollX, window.scrollY ],
			width: root.clientWidth,
			marker: box( 'marker' ),
			header: box( 'header' ),
			attributes: [ root, body ].flatMap( ( element ) => [
				element.getAttribute( 'class' ),
				element.getAttribute( 'style' ),
			] ),
		};
	} );

/** Scrolls the page down and opens a lightbox. Gives the state before. */
async function open( page: Page, scrollLock: 'contain' | 'root' = 'contain' ) {
	await page.evaluate( ( top ) => window.scrollTo( 0, top ), TOP );
	const before = await state( page );
	await page.evaluate( ( lock ) => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png' } ],
			scrollLock: lock,
		} );
		lightbox.open();
	}, scrollLock );
	return before;
}

/** Gives a scroll the time to show. */
const pause = ( page: Page ) => page.waitForTimeout( 150 );

const KEYS = [
	'Space',
	'Shift+Space',
	'PageDown',
	'PageUp',
	'End',
	'Home',
	'ArrowDown',
	'ArrowUp',
];

async function tryAll(
	page: Page,
	check: ( what: string ) => Promise< void >
) {
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 600 );
	await pause( page );
	await check( 'the wheel' );
	for ( const key of KEYS ) {
		await page.keyboard.press( key );
		await pause( page );
		await check( key );
	}
}

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'the wheel moves the page while the lightbox is closed', async ( {
	page,
} ) => {
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 600 );
	await expect
		.poll( () => page.evaluate( () => window.scrollY ) )
		.toBe( 600 );
} );

for ( const lock of [ 'contain', 'root' ] as const ) {
	test( `nothing moves with "${ lock }"`, async ( { page, browserName } ) => {
		test.skip( browserName !== 'chromium', 'no scrollbar takes place' );
		// It proves nothing about a shift where no scrollbar takes place.
		expect(
			await page.evaluate(
				() => window.innerWidth - document.documentElement.clientWidth
			)
		).toBeGreaterThan( 0 );
		const before = await open( page, lock );
		// The page has the class then, and the browser may count the place of
		// the scrollbar as free. The boxes say whether anything moved.
		const { scroll, marker, header } = before;
		const isSame = async ( what: string ) => {
			const now = await state( page );
			if ( lock === 'contain' ) {
				expect( now, what ).toEqual( before );
			} else {
				expect( now, what ).toMatchObject( { scroll, marker, header } );
				expect( now.attributes[ 0 ] ).toBe( 'zenlightbox-scroll-lock' );
			}
		};
		await isSame( 'open' );
		await tryAll( page, isSame );
		await page.keyboard.press( 'Escape' );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		expect( await state( page ) ).toEqual( before );
	} );
}

test( 'the listeners alone hold the page', async ( { page } ) => {
	// Firefox and Safari do not follow the property on this dialog.
	await page.addStyleTag( {
		content: '.zenlightbox[open] { overscroll-behavior: auto !important }',
	} );
	const before = await open( page );
	await tryAll( page, async ( what ) =>
		expect( await state( page ), what ).toEqual( before )
	);
} );

for ( const overflow of [ 'visible', 'auto' ] ) {
	test( `the stylesheet holds a body with ${ overflow } when no event arrives`, async ( {
		page,
	} ) => {
		// A script of the page that keeps every event for itself.
		await page.evaluate( () => {
			for ( const type of [ 'wheel', 'keydown' ] ) {
				window.addEventListener(
					type,
					( event ) => event.stopImmediatePropagation(),
					true
				);
			}
		} );
		await page.addStyleTag( {
			content: `html, body { height: 100% } body { overflow: ${ overflow } }
.zenlightbox[open] { overscroll-behavior: auto !important }`,
		} );
		await open( page, 'root' );
		await tryAll( page, async ( what ) =>
			expect( ( await state( page ) ).scroll, what ).toEqual( [ 0, TOP ] )
		);
		// On paper the page goes on.
		await page.emulateMedia( { media: 'print' } );
		await expect( page.locator( 'html' ) ).toHaveCSS(
			'overflow',
			'visible'
		);
		await expect( page.locator( 'body' ) ).toHaveCSS(
			'overflow',
			overflow
		);
	} );
}

test( 'the dialog keeps a scroll for itself', async ( { page } ) => {
	await open( page );
	await expect( page.locator( 'dialog' ) ).toHaveCSS(
		'overscroll-behavior',
		'contain'
	);
} );

test( 'Space on the button still closes', async ( { page } ) => {
	await open( page );
	await tabTo( page, page.locator( '.zenlightbox-close' ) );
	await page.keyboard.press( 'Space' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( await page.evaluate( () => window.scrollY ) ).toBe( TOP );
} );

test( 'something in the dialog can scroll to its end', async ( { page } ) => {
	const before = await open( page );
	await page.locator( '.zenlightbox-wrapper' ).evaluate( ( wrapper ) => {
		const box = document.createElement( 'div' );
		box.id = 'box';
		box.tabIndex = 0;
		// A caption has such rules in the stylesheet.
		box.setAttribute(
			'style',
			'position: absolute; inset: 200px; z-index: 1; overflow: auto'
		);
		const text = document.createElement( 'div' );
		text.setAttribute( 'style', 'height: 1500px' );
		box.append( text );
		wrapper.append( box );
	} );
	const box = page.locator( '#box' );
	const top = () => box.evaluate( ( node ) => node.scrollTop );
	const end = await box.evaluate(
		( node ) => node.scrollHeight - node.clientHeight
	);
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 200 );
	await expect.poll( top ).toBe( 200 );
	await box.focus();
	await page.keyboard.press( 'End' );
	await expect.poll( top ).toBe( end );
	await page.keyboard.press( 'End' );
	await page.mouse.wheel( 0, 400 );
	await pause( page );
	expect( await top() ).toBe( end );
	expect( await state( page ) ).toEqual( before );
} );

test( 'the root is free after the last of two lightboxes', async ( {
	page,
} ) => {
	const names = await page.evaluate( () => {
		const make = () =>
			window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				scrollLock: 'root',
			} );
		const [ lower, upper ] = [ make(), make() ];
		const seen: ( string | null )[] = [];
		const look = () =>
			seen.push( document.documentElement.getAttribute( 'class' ) );
		lower.open();
		upper.open();
		look();
		lower.destroy();
		look();
		upper.destroy();
		look();
		return seen;
	} );
	const name = 'zenlightbox-scroll-lock';
	expect( names ).toEqual( [ name, name, null ] );
} );

test( 'a page without a scrollbar gets no space for one', async ( {
	page,
} ) => {
	await page.addStyleTag( {
		content: '#header ~ main { min-height: 0 !important }',
	} );
	const before = await open( page, 'root' );
	expect( ( await state( page ) ).marker ).toEqual( before.marker );
} );

test( 'a padding of the theme on the root stays', async ( { page } ) => {
	await page.addStyleTag( { content: 'html { padding: 0 20px }' } );
	const before = await open( page, 'root' );
	expect( ( await state( page ) ).marker ).toEqual( before.marker );
} );

test( 'the padding for Safari is on the side of its scrollbar', async ( {
	page,
} ) => {
	await open( page, 'root' );
	const html = page.locator( 'html' );
	// The width that the script writes where the gutter is given away.
	await html.evaluate( ( root ) => {
		root.setAttribute( 'dir', 'rtl' );
		root.style.setProperty( '--zenlightbox-scrollbar-width', '15px' );
	} );
	await expect( html ).toHaveCSS( 'padding-left', '15px' );
	await expect( html ).toHaveCSS( 'padding-right', '0px' );
} );

for ( const [ name, content ] of [
	[ 'hides the overflow to the side', 'body { overflow-x: hidden }' ],
	[ 'scrolls', 'body { overflow: auto }' ],
	[ 'insists', 'body { overflow-x: hidden !important }' ],
	[ 'always has a bar', 'body { overflow-y: scroll }' ],
	[ 'cuts', 'body { overflow-x: clip }' ],
	[
		'is a container',
		'body { overflow: auto; container-type: inline-size }',
	],
	[
		'is drawn when needed',
		'body { overflow: auto; content-visibility: auto }',
	],
] ) {
	test( `the page keeps its place when a body as high as the window ${ name }`, async ( {
		page,
		browserName,
	} ) => {
		test.skip(
			browserName === 'webkit' && name === 'is drawn when needed',
			'it does not scroll such a body'
		);
		await page.addStyleTag( {
			content: `html, body { height: 100% } ${ content }
				#header { position: sticky; top: 0 }`,
		} );
		// Where the body scrolls and not the window.
		const top = () =>
			page.evaluate( () => window.scrollY || document.body.scrollTop );
		await page.evaluate( ( to ) => {
			document.body.scrollTop = to;
		}, TOP );
		const before = await open( page, 'root' );
		const { marker, header } = before;
		expect( await top() ).toBe( TOP );
		const isSame = async ( what: string ) => {
			expect( await top(), what ).toBe( TOP );
			expect( await state( page ), what ).toMatchObject( {
				marker,
				header,
			} );
		};
		await isSame( 'open' );
		await tryAll( page, isSame );
		await page.keyboard.press( 'Escape' );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		expect( await top() ).toBe( TOP );
		expect( await state( page ) ).toEqual( before );
	} );
}

test( 'a body that insists on its scroll keeps the place too', async ( {
	page,
} ) => {
	await page.addStyleTag( {
		content:
			'html, body { height: 100% } body { overflow: auto !important }',
	} );
	const before = await open( page, 'root' );
	const { scroll, marker } = before;
	expect( await state( page ) ).toMatchObject( { scroll, marker } );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( await state( page ) ).toEqual( before );
} );

for ( const [ name, lose ] of [
	[ 'a script took it', ( node: HTMLElement ) => node.blur() ],
	[ 'its button went away', ( node: HTMLElement ) => node.remove() ],
	[
		'the box around its button went away',
		( node: HTMLElement ) => {
			const box = document.createElement( 'div' );
			node.replaceWith( box );
			box.append( node );
			node.focus();
			box.remove();
		},
	],
	[
		'its button is hidden',
		( node: HTMLElement ) => {
			// The attribute alone does nothing to a button of the lightbox.
			node.style.setProperty( 'display', 'none', 'important' );
		},
	],
	[
		'its button is inert',
		( node: HTMLElement ) => void ( node.inert = true ),
	],
	[
		'its button does nothing now',
		( node: HTMLElement ) => node.setAttribute( 'disabled', '' ),
	],
] as const ) {
	test( `the dialog gets lost focus back: ${ name }`, async ( { page } ) => {
		const before = await open( page );
		const close = page.locator( '.zenlightbox-close' );
		await tabTo( page, close );
		await close.evaluate( lose );
		await expect( page.locator( 'dialog' ) ).toBeFocused();
		await tryAll( page, async ( what ) =>
			expect( await state( page ), what ).toEqual( before )
		);
	} );
}

test( 'the keys do not move the page while nothing has focus', async ( {
	page,
} ) => {
	// The dialog hears nothing of the loss, as in a browser that sends no event
	// for an element that is taken away, so focus stays on the body.
	await page.evaluate( () =>
		window.addEventListener(
			'focusout',
			( event ) => event.stopImmediatePropagation(),
			{ capture: true }
		)
	);
	const before = await open( page );
	const close = page.locator( '.zenlightbox-close' );
	await tabTo( page, close );
	await close.evaluate( ( node: HTMLElement ) => node.blur() );
	await expect( page.locator( 'body' ) ).toBeFocused();
	await tryAll( page, async ( what ) =>
		expect( await state( page ), what ).toEqual( before )
	);
	await expect( page.locator( 'body' ) ).toBeFocused();
} );

test( 'a dialog of the page above keeps its keys', async ( { page } ) => {
	await open( page );
	await page.evaluate( () => {
		const dialog = document.createElement( 'dialog' );
		dialog.id = 'upper';
		dialog.setAttribute(
			'style',
			'inset: 0 auto auto 0; margin: 0; height: 200px; overflow: auto'
		);
		const text = document.createElement( 'p' );
		text.textContent = 'Text';
		text.setAttribute( 'style', 'height: 1500px' );
		const field = document.createElement( 'input' );
		field.value = 'ab';
		dialog.append( field, text );
		document.body.append( dialog );
		dialog.showModal();
	} );
	const field = page.locator( '#upper input' );
	await field.focus();
	// WebKit puts the caret at the start, the others at the end.
	await field.evaluate( ( node ) =>
		( node as HTMLInputElement ).setSelectionRange( 2, 2 )
	);
	await page.keyboard.press( 'ArrowLeft' );
	await page.keyboard.press( 'Space' );
	await expect( field ).toHaveValue( 'a b' );
	await page.locator( '#upper p' ).click( { position: { x: 5, y: 5 } } );
	await page.evaluate( () =>
		( document.activeElement as HTMLElement ).blur()
	);
	await page.keyboard.press( 'End' );
	await expect
		.poll( () =>
			page.locator( '#upper' ).evaluate( ( node ) => node.scrollTop )
		)
		.toBeGreaterThan( 500 );
} );

test( 'the middle button does not start a scroll', async ( { page } ) => {
	await page.evaluate( () => {
		window.addEventListener( 'mousedown', ( event ) => {
			document.body.dataset.cancelled = String( event.defaultPrevented );
		} );
	} );
	await open( page );
	await page.locator( '.zenlightbox-close' ).click( { button: 'middle' } );
	await expect( page.locator( 'body' ) ).toHaveAttribute(
		'data-cancelled',
		'true'
	);
	await expect( page.locator( 'dialog' ) ).toHaveCount( 1 );
} );

test( 'a page that takes the dialog as it opens is not locked', async ( {
	page,
} ) => {
	const opener = page.locator( '#open-root' );
	await opener.focus();
	const before = await state( page );
	const opened = await page.evaluate( () => {
		document.addEventListener( 'focusin', ( { target } ) => {
			const node = target as Element;
			if ( node.localName === 'dialog' ) {
				node.remove();
			}
		} );
		return window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png' } ],
			scrollLock: 'root',
		} ).open();
	} );
	expect( opened ).toBe( false );
	expect( await state( page ) ).toEqual( before );
	await expect( opener ).toBeFocused();
	await page.mouse.move( 640, 450 );
	await page.mouse.wheel( 0, 300 );
	await expect
		.poll( () => page.evaluate( () => window.scrollY ) )
		.toBeGreaterThan( 0 );
} );

test( 'a page that takes the dialog away is free again', async ( { page } ) => {
	const before = await state( page );
	await page.locator( '#open-root' ).click();
	await expect( page.locator( 'html' ) ).toHaveClass(
		'zenlightbox-scroll-lock'
	);
	await page.locator( 'dialog' ).evaluate( ( node ) => node.remove() );
	expect( await state( page ) ).toEqual( before );
	await expect( page.locator( '#open-root' ) ).toBeFocused();
} );

test.describe( 'on a phone', () => {
	test.use( {
		viewport: { width: 390, height: 664 },
		hasTouch: true,
		isMobile: true,
	} );

	type Point = [ x: number, y: number ];

	/** Moves fingers in ten steps. `at` gives where they are in each. */
	async function touch( page: Page, at: ( step: number ) => Point[] ) {
		const client = await page.context().newCDPSession( page );
		const send = (
			type: 'touchStart' | 'touchMove' | 'touchEnd',
			points: Point[]
		) =>
			client.send( 'Input.dispatchTouchEvent', {
				type,
				touchPoints: points.map( ( [ x, y ], id ) => ( { x, y, id } ) ),
			} );
		await send( 'touchStart', at( 0 ) );
		for ( let step = 1; step <= 10; step++ ) {
			await send( 'touchMove', at( step ) );
		}
		await send( 'touchEnd', [] );
		await page.waitForTimeout( 300 );
	}

	/** One finger, or two side by side, that move up by 300. */
	const drag = ( page: Page, x: number, y: number, fingers = 1 ) =>
		touch( page, ( step ) =>
			Array.from( { length: fingers }, ( _, id ) => [
				x - id * 80,
				y - step * 30,
			] )
		);

	test( 'a finger does not move the page', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'a finger needs DevTools' );
		await drag( page, 200, 500 );
		expect(
			await page.evaluate( () => window.scrollY ),
			'the same drag without the lightbox'
		).toBeGreaterThan( 100 );
		// The page glides on for a moment.
		await page.waitForTimeout( 500 );
		const before = await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		await drag( page, 200, 500 );
		await drag( page, 200, 500, 2 );
		// From the button.
		await drag( page, 352, 38 );
		expect( await state( page ) ).toEqual( before );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 1 );
	} );

	test( 'two fingers do not zoom the page', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'a finger needs DevTools' );
		const pinch = () =>
			touch( page, ( step ) => [
				[ 200, 300 - step * 12 ],
				[ 200, 340 + step * 12 ],
			] );
		const zoom = () => page.evaluate( () => window.visualViewport!.scale );
		const before = await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		await pinch();
		expect( await zoom() ).toBe( 1 );
		expect( await state( page ) ).toEqual( before );
		await page.keyboard.press( 'Escape' );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		await pinch();
		expect( await zoom(), 'the same without it' ).toBeGreaterThan( 1 );
	} );

	test( 'it fits the part that is seen of an enlarged page', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'a finger needs DevTools' );
		await touch( page, ( step ) => [
			[ 200, 300 - step * 6 ],
			[ 200, 340 + step * 6 ],
		] );
		// Moves it to the right and down.
		await touch( page, ( step ) => [ [ 300 - step * 12, 500 - step * 12 ] ] );
		const view = () =>
			page.evaluate( () => {
				const { scale, offsetLeft, offsetTop, width, height } =
					window.visualViewport!;
				return {
					scale,
					x: Math.round( offsetLeft ),
					y: Math.round( offsetTop ),
					width: Math.round( width ),
					height: Math.round( height ),
				};
			} );
		const { scale, ...seen } = await view();
		expect( scale ).toBeGreaterThan( 1 );
		expect( seen.x + seen.y ).toBeGreaterThan( 0 );
		await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		const boxOf = ( selector: string ) =>
			page.evaluate( ( name ) => {
				const box = document
					.querySelector( name )!
					.getBoundingClientRect();
				return {
					x: Math.round( box.x ),
					y: Math.round( box.y ),
					width: Math.round( box.width ),
					height: Math.round( box.height ),
				};
			}, selector );
		const { scale: after, ...now } = await view();
		expect( after ).toBe( scale );
		expect( await boxOf( '.zenlightbox-wrapper' ) ).toEqual( now );
		const close = await boxOf( '.zenlightbox-close' );
		expect( close.x ).toBeGreaterThanOrEqual( now.x );
		expect( close.y ).toBeGreaterThanOrEqual( now.y );
		expect( close.x + close.width ).toBeLessThanOrEqual(
			now.x + now.width
		);
	} );

	test( 'the lightbox fills the screen', async ( { page } ) => {
		await open( page );
		expect( await page.locator( 'dialog' ).boundingBox() ).toEqual( {
			x: 0,
			y: 0,
			width: 390,
			height: 664,
		} );
	} );
} );
