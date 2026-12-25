/**
 * Pages whose scripts and elements hide what the library reads. The locators of
 * the test tool read `document` too, so these tests press by coordinates and ask
 * the prototypes.
 */
import type { Page } from '@playwright/test';
import type { GalleryBinding, ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

type Hostile = {
	hostile: {
		bindings: Record< string, GalleryBinding >;
		list: ZenLightboxInstance;
		log: string[];
	};
};

/** The middle of an element, once it is on the screen. */
const centre = async ( page: Page, selector: string ) =>
	JSON.parse(
		await page.evaluate( ( wanted ) => {
			const element = Document.prototype.querySelector.call(
				document,
				wanted
			)!;
			element.scrollIntoView( { block: 'center' } );
			const { x, y, width, height } = element.getBoundingClientRect();
			return JSON.stringify( [ x + width / 2, y + height / 2 ] );
		}, selector )
	) as [ number, number ];

const press = async ( page: Page, selector: string ) =>
	page.mouse.click( ...( await centre( page, selector ) ) );

/** What is on the page now, read around the elements that hide it. */
const read = async ( page: Page ) =>
	JSON.parse(
		await page.evaluate( () => {
			const get = ( name: string ) =>
				Reflect.get( Document.prototype, name, document );
			const all = Document.prototype.querySelectorAll.call(
				document,
				'dialog.zenlightbox'
			);
			const dialog = all[ 0 ];
			const image = dialog?.querySelector< HTMLImageElement >(
				'.zenlightbox-slide.is-current.is-loaded img'
			);
			return JSON.stringify( {
				dialogs: all.length,
				others: Document.prototype.querySelectorAll.call(
					document,
					'.other-overlay'
				).length,
				isInBody: !! dialog && dialog.parentNode === get( 'body' ),
				image: image ? image.src : '',
				counter:
					dialog?.querySelector( '.zenlightbox-counter' )
						?.textContent ?? '',
				close:
					dialog
						?.querySelector( '.zenlightbox-close' )
						?.getAttribute( 'aria-label' ) ?? '',
				focus: get( 'activeElement' ).href ?? '',
			} );
		} )
	) as Record< string, string | number | boolean >;

const file = ( page: Page, number: number, query: string ) =>
	new URL( `/tests/fixtures/grid-${ number }.png?${ query }`, page.url() )
		.href;

const has = ( page: Page, expected: Awaited< ReturnType< typeof read > > ) =>
	expect.poll( () => read( page ) ).toMatchObject( expected );

/** Keeps what the page logs as an error, also after it is left. */
const collectErrors = ( page: Page ) =>
	page.addInitScript( () => {
		console.error = ( ...values: unknown[] ) => {
			const old = sessionStorage.getItem( 'errors' ) ?? '';
			sessionStorage.setItem( 'errors', `${ old }${ values[ 0 ] }\n` );
		};
	} );
const errors = ( page: Page ) =>
	page.evaluate( () => sessionStorage.getItem( 'errors' ) ?? '' );

test.describe( 'globals and prototype keys of the page', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/hostile.html' ) );

	test( 'the defaults apply', async ( { page } ) => {
		await press( page, '#globals a:nth-of-type( 3 )' );
		await has( page, {
			dialogs: 1,
			isInBody: true,
			image: file( page, 3, 'globals' ),
			counter: '3 of 3',
			close: 'Close',
		} );
		// Past the last one.
		await page.keyboard.press( 'ArrowRight' );
		await has( page, {
			image: file( page, 1, 'globals' ),
			counter: '1 of 3',
		} );
		await page.mouse.click( 5, page.viewportSize()!.height - 5 );
		await has( page, { dialogs: 0 } );
	} );
} );

test.describe( 'elements with the names of members', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/hostile.html' ) );

	for ( const name of [ 'inside', 'root' ] ) {
		test( `a gallery opens and closes (${ name })`, async ( { page } ) => {
			await press( page, `#${ name } a:nth-of-type( 2 )` );
			await has( page, {
				dialogs: 1,
				isInBody: true,
				image: file( page, 2, name ),
				counter: '2 of 3',
			} );
			await page.keyboard.press( 'Escape' );
			await has( page, { dialogs: 0, focus: file( page, 2, name ) } );
		} );
	}
} );

test.describe( 'without an engine that works', () => {
	const MESSAGE = 'ZenLightbox: the engine failed.\n';
	test.beforeEach( ( { page } ) => collectErrors( page ) );

	for ( const name of [ 'addEventListener', 'createElement' ] ) {
		test( `an element named ${ name } is a limit of the Swiper engine: the link opens its file`, async ( {
			page,
		} ) => {
			await page.goto( '/demo/hostile.html' );
			await press( page, `[data-add="${ name }"]` );
			const isOpen = await page.evaluate( () =>
				(
					window as unknown as Hostile
				 ).hostile.bindings.globals!.lightbox.open()
			);
			expect( isOpen ).toBe( false );
			await has( page, { dialogs: 0 } );
			const address = file( page, 1, 'globals' );
			await press( page, '#globals a' );
			await page.waitForURL( address );
			expect( ( await errors( page ) ).replaceAll( MESSAGE, '' ) ).toBe(
				''
			);
		} );
	}

	test( 'an element named Swiper is no engine: the link opens its file', async ( {
		page,
	} ) => {
		await page.goto( '/demo/hostile-engine.html' );
		const [ isOpen, isSame ] = await page.evaluate( () => {
			const { outerHTML } = document.documentElement;
			const { lightbox } = ( window as unknown as Hostile ).hostile
				.bindings.gallery!;
			lightbox.setItems( [ { src: '/tests/fixtures/grid-1.png' } ] );
			return [
				lightbox.open(),
				outerHTML === document.documentElement.outerHTML,
			];
		} );
		expect( [ isOpen, isSame ] ).toEqual( [ false, true ] );
		const address = file( page, 1, 'engine' );
		await page.locator( '#gallery a' ).first().click();
		await expect( page ).toHaveURL( address );
		expect( ( await errors( page ) ).replaceAll( MESSAGE, '' ) ).toBe( '' );
	} );
} );

test.describe( 'a second script on the same links', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/hostile.html' ) );

	for ( const [ root, dialogs, others, title ] of [
		[ 'a', 1, 0, 'with `capture` it stays away' ],
		[ 'b', 0, 1, 'one that listens on the link comes first' ],
		[ 'c', 0, 1, 'one that captures on the document comes first' ],
	] as const ) {
		test( title, async ( { page } ) => {
			const address = page.url();
			await press( page, `#other-${ root } a` );
			await has( page, { dialogs, others } );
			expect( page.url() ).toBe( address );
		} );
	}
} );

test.describe( 'two instances', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/hostile.html' ) );

	/** Index, number of items and state of each, and who heard what. */
	const states = async ( page: Page ) =>
		JSON.parse(
			await page.evaluate( () => {
				const { bindings, list, log } = ( window as unknown as Hostile )
					.hostile;
				const tell = ( { index, items, isOpen }: typeof list ) => [
					index,
					items.length,
					isOpen,
				];
				return JSON.stringify( {
					first: tell( bindings.first!.lightbox ),
					second: tell( bindings.second!.lightbox ),
					list: tell( list ),
					log,
				} );
			} )
		) as Record< 'first' | 'second' | 'list' | 'log', unknown[] >;

	test( 'keep their state and their events apart', async ( { page } ) => {
		const before = await states( page );
		// The third link: the second one has the address of the first.
		await press( page, '#first a:nth-of-type( 3 )' );
		await has( page, { dialogs: 1, counter: '2 of 2' } );
		const after = await states( page );
		expect( after.first ).toEqual( [ 1, 2, true ] );
		expect( [ after.second, after.list ] ).toEqual( [
			before.second,
			before.list,
		] );
		await page.keyboard.press( 'ArrowLeft' );
		await has( page, { counter: '1 of 2' } );
		await page.keyboard.press( 'Escape' );
		await has( page, { dialogs: 0 } );
		expect( ( await states( page ) ).log ).toEqual( [
			'first open',
			'first change',
			'first close',
		] );
	} );

	test( 'do not share an address, and neither do two groups', async ( {
		page,
	} ) => {
		await press( page, '#first a:nth-of-type( 4 )' );
		await has( page, {
			dialogs: 1,
			image: file( page, 1, 'shared' ),
			// One item has no counter.
			counter: '',
		} );
		await page.keyboard.press( 'Escape' );
		await has( page, { dialogs: 0 } );
		await press( page, '#second a' );
		await has( page, {
			image: file( page, 1, 'shared' ),
			counter: '1 of 2',
		} );
	} );

	test( 'one that opens over another is a second dialog', async ( {
		page,
	} ) => {
		await press( page, '#first a' );
		await has( page, { dialogs: 1 } );
		expect(
			await page.evaluate( () =>
				( window as unknown as Hostile ).hostile.list.open()
			)
		).toBe( true );
		await has( page, { dialogs: 2 } );
		await page.keyboard.press( 'Escape' );
		await has( page, { dialogs: 1 } );
		expect( ( await states( page ) ).first![ 2 ] ).toBe( true );
		await page.keyboard.press( 'Escape' );
		await has( page, { dialogs: 0, focus: file( page, 1, 'shared' ) } );
	} );

	test( 'destroy() of one leaves the other', async ( { page } ) => {
		await page.evaluate( () => {
			( window as unknown as Hostile ).hostile.bindings.first!.destroy();
		} );
		await press( page, '#second a:nth-of-type( 2 )' );
		await has( page, { dialogs: 1, image: file( page, 3, 'shared' ) } );
	} );

	test( 'the script loaded twice leaves what the first copy bound', async ( {
		page,
	} ) => {
		const copies = await page.evaluate(
			() =>
				Document.prototype.querySelectorAll.call(
					document,
					'script[src="/dist/zenlightbox.min.js"]'
				).length
		);
		expect( copies ).toBe( 2 );
		await press( page, '#second a' );
		// One dialog: the click has one listener.
		await has( page, { dialogs: 1, counter: '1 of 2' } );
	} );

	test( 'it opens over a dialog of the page, and Escape closes one', async ( {
		page,
	} ) => {
		const isPageDialogOpen = () =>
			page.evaluate(
				() =>
					Document.prototype.querySelector.call(
						document,
						'#page-dialog[open]'
					) !== null
			);
		await page.evaluate( () => {
			Document.prototype.querySelector
				.call< Document, [ string ], HTMLDialogElement >(
					document,
					'#page-dialog'
				)
				.showModal();
		} );
		await press( page, '#nested a' );
		await has( page, { dialogs: 1, image: file( page, 1, 'nested' ) } );
		await page.keyboard.press( 'Escape' );
		await has( page, { dialogs: 0, focus: file( page, 1, 'nested' ) } );
		expect( await isPageDialogOpen() ).toBe( true );
	} );
} );
