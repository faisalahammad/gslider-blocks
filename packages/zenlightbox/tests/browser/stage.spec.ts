/**
 * The stage in a real browser: it fills its place, clips the slides beside it
 * and shows the current one. No test here knows which engine moves it, so each
 * waits for `settle` and never reads `index` straight after a call.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

/** Opens a lightbox of three images at the first one. */
const open = ( page: Page, dir: 'ltr' | 'rtl' = 'ltr', zoom = true ) =>
	page.evaluate(
		( [ direction, hasZoom ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ 1, 2, 3 ].map( ( number ) => ( {
					src: `/tests/fixtures/grid-${ number }.png`,
				} ) ),
				dir: direction,
				zoom: hasZoom,
			} );
			Object.assign( window, { lightbox } );
			return lightbox.open();
		},
		[ dir, zoom ] as const
	);

/** Moves and waits for the end. Gives the events as "name index". */
const goTo = ( page: Page, index: number ) =>
	page.evaluate( async ( target ) => {
		const { lightbox } = window as unknown as {
			lightbox: ReturnType< typeof window.ZenLightbox.createLightbox >;
		};
		const log: string[] = [];
		const offs = ( [ 'change', 'settle' ] as const ).map( ( name ) =>
			lightbox.on( name, ( { detail } ) => {
				log.push( `${ name } ${ detail.index }` );
			} )
		);
		const settled = new Promise( ( done ) => {
			offs.push( lightbox.on( 'settle', done ) );
		} );
		if ( lightbox.goTo( target ) ) {
			await settled;
		}
		offs.forEach( ( off ) => off() );
		return log;
	}, index );

const stage = ( page: Page ) => page.locator( '.zenlightbox-stage' );
const slide = ( page: Page, index: number ) =>
	page.locator( `[data-zenlightbox-index="${ index }"]` );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

for ( const dir of [ 'ltr', 'rtl' ] as const ) {
	test( `shows the item it moves to, ${ dir }`, async ( { page } ) => {
		expect( await open( page, dir ) ).toBe( true );
		const box = ( await stage( page ).boundingBox() )!;
		expect( box.width ).toBe( 1280 );
		expect( box.height ).toBeGreaterThan( 700 );
		expect( await slide( page, 0 ).boundingBox() ).toEqual( box );
		expect( await goTo( page, 2 ) ).toEqual( [ 'change 2', 'settle 2' ] );
		expect( await slide( page, 2 ).boundingBox() ).toEqual( box );
		// The one before waits on the side where reading begins.
		const { x } = ( await slide( page, 1 ).boundingBox() )!;
		expect( x ).toBe( dir === 'ltr' ? -1280 : 1280 );
		await expect( slide( page, 2 ) ).toHaveClass( /(^| )is-current( |$)/ );
	} );
}

test( 'leaves the finger to the engine and clips', async ( { page } ) => {
	await open( page );
	expect(
		await stage( page ).evaluate( ( node ) => {
			const { touchAction, overflowX, overflowY } =
				getComputedStyle( node );
			return { touchAction, overflowX, overflowY };
		} )
	).toEqual( { touchAction: 'none', overflowX: 'clip', overflowY: 'clip' } );
} );

test( 'keeps focus out of the slides beside it', async ( { page } ) => {
	await open( page );
	await page.evaluate( () => {
		for ( const node of document.querySelectorAll(
			'.zenlightbox-slide'
		) ) {
			const button = document.createElement( 'button' );
			button.textContent = 'Inside';
			node.append( button );
		}
	} );
	const answers = () =>
		page.locator( '.zenlightbox-slide button' ).evaluateAll( ( buttons ) =>
			buttons.map( ( button ) => {
				( button as HTMLElement ).focus();
				return document.activeElement === button;
			} )
		);
	expect( await answers() ).toEqual( [ true, false, false ] );
	await goTo( page, 1 );
	expect( await answers() ).toEqual( [ false, true, false ] );
	await expect(
		page.getByRole( 'dialog' ).getByRole( 'button', { name: 'Inside' } )
	).toHaveCount( 1 );
} );

test( 'takes focus out of a slide that goes', async ( { page } ) => {
	await open( page );
	/** Focuses a button in the current slide, whose blur gives two items. */
	const enter = () =>
		page.locator( '.is-current' ).evaluate( ( node ) => {
			const { lightbox } = window as unknown as {
				lightbox: ReturnType<
					typeof window.ZenLightbox.createLightbox
				>;
			};
			const button = document.createElement( 'button' );
			node.append( button );
			button.focus();
			const list = ( length: number ) =>
				Array.from( { length }, () => ( {
					src: '/tests/fixtures/grid-1.png',
				} ) );
			Object.assign( window, {
				give: () => {
					button.addEventListener( 'blur', () =>
						lightbox.setItems( list( 2 ) )
					);
					lightbox.setItems( list( 4 ) );
				},
			} );
			return document.activeElement === button;
		} );
	const hasFocus = () =>
		page
			.locator( 'dialog' )
			.evaluate( ( node ) => document.activeElement === node );
	expect( await enter() ).toBe( true );
	await goTo( page, 1 );
	expect( await hasFocus() ).toBe( true );
	expect( await enter() ).toBe( true );
	await page.evaluate( () =>
		( window as unknown as { give: () => void } ).give()
	);
	expect( await hasFocus() ).toBe( true );
	await expect( page.locator( '.zenlightbox-slide' ) ).toHaveCount( 4 );
} );

test( 'keeps its place with the styles of a theme', async ( { page } ) => {
	await page.addStyleTag( {
		content: `
			div { position: relative; z-index: 99999; margin: 20px; padding: 20px; max-width: 600px; gap: 30px }
			div:empty { display: none }
			section, div { display: grid; flex-direction: column }`,
	} );
	await open( page );
	const box = await stage( page ).boundingBox();
	expect( box!.width ).toBe( 1280 );
	await goTo( page, 2 );
	expect( await slide( page, 2 ).boundingBox() ).toEqual( box );
	await page.locator( '.zenlightbox-close' ).click();
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

test( 'a press beside the item closes, one on it does not', async ( {
	page,
} ) => {
	// A press would zoom, and the image grows over the place beside it.
	await open( page, 'ltr', false );
	await slide( page, 0 ).locator( 'img' ).click();
	await expect( page.getByRole( 'dialog' ) ).toBeVisible();
	await page.mouse.click( 30, 700 );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );
