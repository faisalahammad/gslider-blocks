/**
 * A page that runs from right to left. What has a side is measured in both
 * directions, with opposite results: a page that is not mirrored cannot pass.
 */
import type { Page } from '@playwright/test';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

type Demo = { galleries: Record< string, ZenLightboxInstance > };

const MEDIA = '.is-current .zenlightbox-media';
/** The same gallery in both directions, by its button. */
const BOTH = [
	{ id: 'open', dir: 'rtl' },
	{ id: 'open-forced', dir: 'ltr' },
] as const;

async function open( page: Page, id: string ) {
	await page.locator( `#${ id }` ).click();
	await expect( page.locator( '.zenlightbox-slide.is-current' ) ).toHaveClass(
		/is-loaded/
	);
}
const box = ( page: Page, selector: string ) =>
	page.locator( selector ).evaluate( ( element ) => {
		const { x, y, width, height } = element.getBoundingClientRect();
		return { x, y, width, height };
	} );
const expectIndex = ( page: Page, index: number ) =>
	expect( page.locator( '.zenlightbox-slide.is-current' ) ).toHaveAttribute(
		'data-zenlightbox-index',
		`${ index }`
	);

test.use( { viewport: { width: 1280, height: 900 } } );
test.beforeEach( async ( { page } ) => {
	// Without it each box is one amid a transition.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/rtl.html' );
} );

test( 'the direction comes from the page, a part of it or the option', async ( {
	page,
} ) => {
	const dialog = page.locator( 'dialog' );
	for ( const [ id, dir, lang ] of [
		[ 'open', 'rtl', 'ar-EG' ],
		[ 'open-part', 'ltr', 'en' ],
		[ 'open-forced', 'ltr', 'ar-EG' ],
	] as const ) {
		await open( page, id );
		await expect( dialog ).toHaveAttribute( 'dir', dir );
		await expect( dialog ).toHaveAttribute( 'lang', lang );
		await page.keyboard.press( 'Escape' );
		await expect( dialog ).toHaveCount( 0 );
	}
} );

test( 'one lightbox asks for the direction at each open', async ( {
	page,
} ) => {
	const found = await page.evaluate( () => {
		const lightbox = ( window as unknown as Demo ).galleries.open!;
		return [ 'open', 'open-part', 'open' ].map( ( id ) => {
			lightbox.open( 0, { opener: document.getElementById( id ) } );
			const { dir } = document.querySelector( 'dialog' )!;
			lightbox.close();
			return dir;
		} );
	} );
	expect( found ).toEqual( [ 'rtl', 'ltr', 'rtl' ] );
} );

for ( const { id, dir } of BOTH ) {
	const isRtl = dir === 'rtl';
	/** The arrow key that points to the next item, and the other one. */
	const [ forward, back ] = isRtl
		? [ 'ArrowLeft', 'ArrowRight' ]
		: [ 'ArrowRight', 'ArrowLeft' ];

	test.describe( dir, () => {
		test.beforeEach( ( { page } ) => open( page, id ) );

		test( 'the next item is where the text goes on', async ( { page } ) => {
			const [ first, second ] = await Promise.all(
				[ 0, 1 ].map( ( index ) =>
					box( page, `[data-zenlightbox-index="${ index }"]` )
				)
			);
			expect( second!.x < first!.x ).toBe( isRtl );
			expect( second!.x ).not.toBe( first!.x );
			await expect(
				page.locator( 'dialog [class*="swiper-"]' )
			).toHaveCount( 0 );
		} );

		test( 'the arrow keys go to the item on their side', async ( {
			page,
		} ) => {
			await page.keyboard.press( forward! );
			await expectIndex( page, 1 );
			await page.keyboard.press( forward! );
			await expectIndex( page, 2 );
			await page.keyboard.press( back! );
			await expectIndex( page, 1 );
			await page.keyboard.press( 'End' );
			await expectIndex( page, 5 );
			await page.keyboard.press( 'Home' );
			await expectIndex( page, 0 );
		} );

		test( 'a drag goes the way of the text', async ( { page } ) => {
			await page.evaluate( ( name ) => {
				const seen: string[] = [];
				Object.assign( window, { seen } );
				( window as unknown as Demo ).galleries[ name ]!.on(
					'change',
					( { detail } ) => {
						seen.push( `${ detail.index } ${ detail.cause }` );
					}
				);
			}, id );
			const [ from, to ] = isRtl ? [ 240, 1040 ] : [ 1040, 240 ];
			await page.mouse.move( from!, 450 );
			await page.mouse.down();
			await page.mouse.move( to!, 450, { steps: 10 } );
			await page.mouse.up();
			await expectIndex( page, 1 );
			expect(
				await page.evaluate(
					() => ( window as unknown as { seen: string[] } ).seen
				)
			).toEqual( [ '1 drag' ] );
		} );

		test( 'the controls are on their side, and the arrows point there', async ( {
			page,
		} ) => {
			const places: Record< string, boolean > = {};
			for ( const name of [
				'arrow--previous',
				'arrow--next',
				'close',
				'toolbar',
			] ) {
				const { x, width } = await box(
					page,
					`.zenlightbox-${ name }`
				);
				places[ name ] = x + width / 2 > 640;
			}
			expect( places ).toEqual( {
				'arrow--previous': isRtl,
				'arrow--next': ! isRtl,
				close: ! isRtl,
				toolbar: isRtl,
			} );
			for ( const name of [ 'previous', 'next' ] ) {
				const scale = await page
					.locator(
						`.zenlightbox-arrow--${ name } .zenlightbox-icon`
					)
					.evaluate(
						( icon ) =>
							new DOMMatrix( getComputedStyle( icon ).transform )
								.a
					);
				expect( scale ).toBe( isRtl ? -1 : 1 );
			}
			// Nothing else is turned.
			expect(
				await page
					.locator( '.zenlightbox-close .zenlightbox-icon' )
					.evaluate( ( icon ) => getComputedStyle( icon ).transform )
			).toBe( 'none' );
			// At the start of its row.
			const counter = await box( page, '.zenlightbox-counter' );
			const button = await box(
				page,
				'.zenlightbox-toolbar button >> nth=0'
			);
			expect( counter.x > button.x ).toBe( isRtl );
			await expect(
				page.locator( '.zenlightbox-caption-text' )
			).toHaveCSS( 'direction', dir );
		} );

		test( 'left stays left for a zoomed image', async ( { page } ) => {
			for ( let count = 0; count < 4; count++ ) {
				await page.keyboard.press( '+' );
			}
			const x = async () => ( await box( page, MEDIA ) ).x;
			const before = await x();
			await page.keyboard.press( 'ArrowLeft' );
			expect( ( await x() ) - before ).toBeCloseTo( -80, 1 );
			await page.keyboard.press( 'ArrowRight' );
			expect( ( await x() ) - before ).toBeCloseTo( 0, 1 );
			await page.locator( '.zenlightbox-pan-button--left' ).click();
			expect( ( await x() ) - before ).toBeCloseTo( -80, 1 );
			await expectIndex( page, 0 );

			const group = await box( page, '.zenlightbox-pan' );
			const left = await box( page, '.zenlightbox-pan-button--left' );
			const right = await box( page, '.zenlightbox-pan-button--right' );
			expect( left.x ).toBeLessThan( right.x );
			// The group itself is at the start.
			expect( group.x > 640 ).toBe( isRtl );
		} );

		test( 'the thumbnails start at the start, and follow', async ( {
			page,
		} ) => {
			const row = page.locator( '.zenlightbox-thumbnails' );
			const thumbnail = ( index: number ) =>
				row.locator( 'button' ).nth( index );
			const [ first, second ] = await Promise.all(
				[ 0, 1 ].map( ( index ) => thumbnail( index ).boundingBox() )
			);
			expect( second!.x < first!.x ).toBe( isRtl );
			// Too narrow for all six, so the row has to scroll.
			await page.setViewportSize( { width: 320, height: 640 } );
			await page.evaluate( ( name ) => {
				( window as unknown as Demo ).galleries[ name ]!.goTo( 5 );
			}, id );
			await expectIndex( page, 5 );
			await expect( thumbnail( 5 ) ).toHaveAttribute(
				'aria-current',
				'true'
			);
			await expect
				.poll( async () => {
					const place = ( await row.boundingBox() )!;
					const last = ( await thumbnail( 5 ).boundingBox() )!;
					return (
						last.x >= place.x - 1 &&
						last.x + last.width <= place.x + place.width + 1
					);
				} )
				.toBe( true );
		} );
	} );
}

test( 'the counter has the digits of the page', async ( { page } ) => {
	await open( page, 'open' );
	const counter = page.locator( '.zenlightbox-counter' );
	const expected = await page.evaluate( () => {
		const { format } = new Intl.NumberFormat(
			document.documentElement.lang
		);
		return `${ format( 1 ) } من ${ format( 6 ) }`;
	} );
	// Or numbers without a format would pass.
	expect( expected ).not.toMatch( /[0-9]/ );
	await expect( counter ).toHaveText( expected );
} );
