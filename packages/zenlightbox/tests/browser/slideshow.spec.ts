/** The slideshow in a real browser, on a clock that the test moves. */
import type { Page } from '@playwright/test';
import type { ZenLightboxInstance } from '../../src/index.js';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

const button = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } );
const current = ( page: Page ) =>
	page.locator( '.zenlightbox-slide.is-current' );
/** Waits until an item is there, so that its time has begun. */
const showsItem = async ( page: Page, index: number ) => {
	await expect( current( page ) ).toHaveAttribute(
		'data-zenlightbox-index',
		String( index )
	);
	await expect( current( page ) ).toHaveClass( /is-loaded/ );
};

test.beforeEach( async ( { page } ) => {
	await page.clock.install();
	await page.goto( '/demo/index.html' );
	await page.click( '#open-slideshow' );
	await showsItem( page, 0 );
} );

test( 'plays after a press and pauses with the next', async ( { page } ) => {
	await page.clock.runFor( 9000 );
	await showsItem( page, 0 );
	await button( page, 'Play slideshow' ).click();
	await expect( button( page, 'Pause slideshow' ) ).toBeFocused();
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-playing/ );
	await page.clock.runFor( 4500 );
	await showsItem( page, 1 );
	await button( page, 'Pause slideshow' ).click();
	await expect( button( page, 'Play slideshow' ) ).toBeFocused();
	await page.clock.runFor( 9000 );
	await showsItem( page, 1 );
} );

test( 'has a button that is large enough and reached with Tab', async ( {
	page,
} ) => {
	const play = button( page, 'Play slideshow' );
	const box = ( await play.boundingBox() )!;
	expect( box.width ).toBeGreaterThanOrEqual( 44 );
	expect( box.height ).toBeGreaterThanOrEqual( 44 );
	await expect( play ).not.toHaveAttribute( 'aria-pressed' );
	for ( let count = 0; count < 5; count++ ) {
		await page.keyboard.press( 'Tab' );
		if ( await play.evaluate( ( node ) => node.matches( ':focus' ) ) ) {
			break;
		}
	}
	await expect( play ).toBeFocused();
	await page.keyboard.press( 'Space' );
	await expect( button( page, 'Pause slideshow' ) ).toBeFocused();
} );

test( 'ends with the lightbox', async ( { page } ) => {
	await button( page, 'Play slideshow' ).click();
	await page.click( '.zenlightbox-close' );
	await page.clock.runFor( 9000 );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await page.click( '#open-slideshow' );
	await showsItem( page, 0 );
	await expect( button( page, 'Play slideshow' ) ).toBeVisible();
} );

test( 'Space on the dialog plays and pauses', async ( { page } ) => {
	await page.locator( 'dialog' ).focus();
	await page.keyboard.press( 'Space' );
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-playing/ );
	await page.keyboard.press( 'Space' );
	await expect( page.locator( 'dialog' ) ).not.toHaveClass( /is-playing/ );
} );

test.describe( 'pauses', () => {
	const dialog = ( page: Page ) => page.locator( 'dialog' );
	const live = ( page: Page ) => page.locator( 'dialog [aria-live]' );

	/** Opens a gallery that the test can speak to. */
	const openOwn = async ( page: Page, options: object = {} ) => {
		await page.goto( '/demo/index.html' );
		await page.evaluate( ( given ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ 1, 2, 3 ].map( ( number ) => ( {
					src: `/tests/fixtures/grid-${ number }.png`,
					width: 1600,
					height: 1200,
				} ) ),
				slideshow: true,
				zoomMax: 8,
				...given,
			} );
			Object.assign( window, { lightbox } );
			lightbox.open();
		}, options );
		await showsItem( page, 0 );
	};
	const zoomTo = ( page: Page, ratio: number ) =>
		page.evaluate(
			( to ) =>
				(
					window as unknown as {
						lightbox: { zoomTo( ratio: number ): boolean };
					}
				 ).lightbox.zoomTo( to ),
			ratio
		);
	/** Moves the mouse to the middle of the image. */
	const pointAtImage = async ( page: Page ) => {
		const { width, height } = page.viewportSize()!;
		await page.mouse.move( width / 2, height / 2 );
	};
	/** It plays, and the item stays as long as something holds it. */
	const isHeld = async ( page: Page ) => {
		await page.clock.runFor( 9000 );
		await showsItem( page, 0 );
		await expect( dialog( page ) ).toHaveClass( /is-playing/ );
		await expect( button( page, 'Pause slideshow' ) ).toBeVisible();
	};
	const goesOn = async ( page: Page ) => {
		await page.clock.runFor( 4500 );
		await showsItem( page, 1 );
	};

	test( 'focus from the keyboard stops it for good', async ( { page } ) => {
		await button( page, 'Play slideshow' ).click();
		await page.clock.runFor( 200 );
		await expect( live( page ) ).toHaveText( 'Slideshow started' );
		await page.keyboard.press( 'Tab' );
		await expect( button( page, 'Play slideshow' ) ).toBeVisible();
		await page.clock.runFor( 200 );
		await expect( live( page ) ).toHaveText( 'Slideshow paused' );
		await page.clock.runFor( 9000 );
		await showsItem( page, 0 );
		await expect( dialog( page ) ).not.toHaveClass( /is-playing/ );
	} );

	test( 'the live region is quiet but for the visitor', async ( {
		page,
	} ) => {
		await button( page, 'Play slideshow' ).click();
		await page.clock.runFor( 4500 );
		await showsItem( page, 1 );
		await expect( live( page ) ).toHaveCount( 1 );
		await expect( live( page ) ).toHaveText( 'Slideshow started' );
		await page.keyboard.press( 'ArrowRight' );
		await page.clock.runFor( 500 );
		await expect( live( page ) ).toContainText( 'Image 3 of 4' );
	} );

	test( 'a mouse over the image holds it', async ( { page } ) => {
		await button( page, 'Play slideshow' ).click();
		await pointAtImage( page );
		await isHeld( page );
		await button( page, 'Pause slideshow' ).hover();
		await goesOn( page );
	} );

	// Whether the browser sends `pointerenter` here, or only knows `:hover`.
	test( 'a mouse that rests while it opens holds it', async ( { page } ) => {
		await page.goto( '/demo/index.html' );
		await pointAtImage( page );
		await page.locator( '#open-slideshow' ).evaluate( ( opener ) => {
			( opener as HTMLElement ).click();
		} );
		await showsItem( page, 0 );
		// WebKit notices a mouse that rests some 100 ms after the dialog is there.
		// The clock of this test would be seconds ahead by then.
		await expect( page.locator( '.zenlightbox-stage:hover' ) ).toHaveCount(
			1
		);
		await dialog( page ).focus();
		await page.keyboard.press( 'Space' );
		await isHeld( page );
		await button( page, 'Pause slideshow' ).hover();
		await goesOn( page );
	} );

	test( 'a zoomed image holds it', async ( { page } ) => {
		await openOwn( page );
		await button( page, 'Play slideshow' ).click();
		expect( await zoomTo( page, 2 ) ).toBe( true );
		await isHeld( page );
		await zoomTo( page, 1 );
		await goesOn( page );
	} );

	test( 'a hidden tab holds it', async ( { page } ) => {
		const setHidden = ( isHidden: boolean ) =>
			page.evaluate( ( hidden ) => {
				Object.defineProperty( Document.prototype, 'hidden', {
					configurable: true,
					get: () => hidden,
				} );
				document.dispatchEvent( new Event( 'visibilitychange' ) );
			}, isHidden );
		await button( page, 'Play slideshow' ).click();
		await setHidden( true );
		await isHeld( page );
		await setHidden( false );
		await goesOn( page );
	} );

	test( 'a list of one item stops it', async ( { page } ) => {
		for ( const index of [ 0, 2 ] ) {
			await openOwn( page );
			await page.evaluate( ( at ) => {
				const { lightbox } = window as unknown as {
					lightbox: ZenLightboxInstance;
				};
				const states: boolean[] = [];
				Object.assign( window, { states } );
				lightbox.goTo( at );
				lightbox.on( 'slideshow', ( { detail } ) => {
					states.push( detail.playing );
				} );
			}, index );
			await page.clock.runFor( 1000 );
			await showsItem( page, index );
			await button( page, 'Play slideshow' ).click();
			await page.evaluate( () =>
				(
					window as unknown as { lightbox: ZenLightboxInstance }
				 ).lightbox.setItems( [
					{ src: '/tests/fixtures/grid-4.png' },
				] )
			);
			await page.clock.runFor( 9000 );
			await showsItem( page, 0 );
			await expect( dialog( page ) ).not.toHaveClass( /is-playing/ );
			await expect(
				page.locator( '.zenlightbox-button--slideshow' )
			).toBeHidden();
			// The button had focus, and the keys still have to work.
			await expect( dialog( page ) ).toBeFocused();
			expect(
				await page.evaluate(
					() => ( window as unknown as { states: boolean[] } ).states
				)
			).toEqual( [ true, false ] );
		}
	} );

	test( 'it starts by itself, but not under reduced motion', async ( {
		page,
	} ) => {
		await page.emulateMedia( { reducedMotion: 'no-preference' } );
		await openOwn( page, { slideshowAutoStart: true } );
		await expect( dialog( page ) ).toHaveClass( /is-playing/ );

		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await openOwn( page, { slideshowAutoStart: true } );
		await page.clock.runFor( 9000 );
		await showsItem( page, 0 );
		await expect( dialog( page ) ).not.toHaveClass( /is-playing/ );
		await button( page, 'Play slideshow' ).click();
		await goesOn( page );
	} );
} );
