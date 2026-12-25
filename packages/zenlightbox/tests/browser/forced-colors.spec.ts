/**
 * Forced colours, as a high-contrast theme of the system has them. Each control
 * needs an edge, a face that nothing shows through, and states that can be told
 * apart without a colour.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

const CLOSE = '.zenlightbox-close';
const CONTROLS = 'dialog button:visible';

/** An image, a video of a host and a list that ends, with a button to press. */
const open = ( page: Page ) =>
	page.evaluate( () =>
		window.ZenLightbox.createLightbox( {
			items: [
				{
					src: 'https://vimeo.com/76979871',
					poster: '/tests/fixtures/wide.png',
					thumb: '/tests/fixtures/wide-small.png',
				},
				{
					src: '/tests/fixtures/grid-1.png',
					thumb: '/tests/fixtures/grid-1-small.png',
				},
				{ src: '/tests/fixtures/grid-2.png' },
			],
			loop: false,
			thumbnails: true,
			toolbar: [
				'thumbnails',
				...[ 'one', 'two' ].map( ( id ) => ( {
					id,
					label: id,
					onClick: () => {},
				} ) ),
			],
		} ).open()
	);

const style = ( page: Page, selector: string, pseudo?: string ) =>
	page
		.locator( selector )
		.first()
		.evaluate( ( element, part ) => {
			const {
				color,
				backgroundColor,
				borderTopColor,
				borderTopStyle,
				borderTopWidth,
				outlineStyle,
				outlineWidth,
				boxShadow,
				content,
			} = getComputedStyle( element, part );
			return {
				color,
				backgroundColor,
				borderTopColor,
				borderTopStyle,
				borderTopWidth,
				outlineStyle,
				outlineWidth,
				boxShadow,
				content,
			};
		}, pseudo );

/** Without a colour, so that only the shape is compared. */
const shape = async ( page: Page, selector: string ) => {
	const { borderTopStyle, borderTopWidth } = await style( page, selector );
	const { content } = await style( page, selector, '::after' );
	return [ borderTopStyle, borderTopWidth, content ].join( ' ' );
};

test( 'the emulation changes the colours', async ( { page } ) => {
	await page.goto( '/demo/index.html' );
	await open( page );
	const before = await style( page, CLOSE );
	await page.emulateMedia( { forcedColors: 'active' } );
	expect(
		await page.evaluate(
			() => matchMedia( '(forced-colors: active)' ).matches
		)
	).toBe( true );
	const after = await style( page, CLOSE );
	expect( after.backgroundColor ).not.toBe( before.backgroundColor );
	expect( after.borderTopColor ).not.toBe( before.borderTopColor );
} );

test.describe( 'with forced colours', () => {
	test.beforeEach( async ( { page } ) => {
		await page.emulateMedia( { forcedColors: 'active' } );
		await page.goto( '/demo/index.html' );
		await open( page );
		await expect( page.locator( 'dialog.is-open' ) ).toBeVisible();
	} );

	test( 'each control has an edge and an opaque face', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'webkit', 'it paints no forced colours' );
		const controls = page.locator( CONTROLS );
		// Close, two arrows, three of the toolbar, three small images, play.
		await expect( controls ).toHaveCount( 10 );
		for ( const control of await controls.all() ) {
			const { name, face, edge, width } = await control.evaluate(
				( element ) => {
					const computed = getComputedStyle( element );
					return {
						name: element.className,
						face: computed.backgroundColor,
						edge: computed.borderTopColor,
						width: parseFloat( computed.borderTopWidth ),
					};
				}
			);
			// "rgba" has a part that can be seen through.
			expect( face, name ).toMatch( /^rgb\(/ );
			expect( edge, name ).toMatch( /^rgb\(/ );
			expect( edge, name ).not.toBe( face );
			expect( width, name ).toBeGreaterThanOrEqual( 1 );
		}
	} );

	test( 'the focus is an outline', async ( { page } ) => {
		const dialog = page.locator( 'dialog' );
		const seen = new Set< string >();
		for ( let count = 0; count < 12; count++ ) {
			await page.keyboard.press( 'Tab' );
			const focused = await dialog.evaluate( ( element ) => {
				const { activeElement } = document;
				if ( ! activeElement || ! element.contains( activeElement ) ) {
					return null;
				}
				const computed = getComputedStyle( activeElement );
				return {
					name: activeElement.className,
					style: computed.outlineStyle,
					width: parseFloat( computed.outlineWidth ),
					color: computed.outlineColor,
					face: computed.backgroundColor,
				};
			} );
			// The browser may have its own bar among the stops.
			if ( focused ) {
				seen.add( focused.name );
				expect( focused.style, focused.name ).toBe( 'solid' );
				expect( focused.width, focused.name ).toBeGreaterThanOrEqual(
					2
				);
				expect( focused.color, focused.name ).not.toBe( focused.face );
			}
		}
		expect( [ ...seen ].join( ' ' ) ).toMatch( /zenlightbox-close/ );
		expect( [ ...seen ].join( ' ' ) ).toMatch( /zenlightbox-thumbnail/ );
	} );

	test( 'each state has a shape of its own', async ( { page } ) => {
		const one = '.zenlightbox-button--one';
		const two = '.zenlightbox-button--two';
		expect( await shape( page, one ) ).toBe( await shape( page, two ) );
		const before = await page.locator( one ).boundingBox();
		for ( const [ selector, value ] of [
			[ one, 'true' ],
			[ two, 'false' ],
		] as const ) {
			await page
				.locator( selector )
				.evaluate(
					( element, is ) =>
						element.setAttribute( 'aria-pressed', is ),
					value
				);
		}
		expect( await shape( page, one ) ).not.toBe( await shape( page, two ) );
		// And nothing beside it moves.
		expect( await page.locator( one ).boundingBox() ).toEqual( before );
		expect(
			await shape( page, '.zenlightbox-thumbnail.is-current' )
		).not.toBe(
			await shape( page, '.zenlightbox-thumbnail:not(.is-current)' )
		);
		await expect(
			page.locator( '.zenlightbox-arrow--previous' )
		).toBeDisabled();
		expect( await shape( page, '.zenlightbox-arrow--previous' ) ).not.toBe(
			await shape( page, '.zenlightbox-arrow--next' )
		);
	} );

	test( 'marks and text on a picture have a ground', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'webkit', 'it paints no forced colours' );
		const mark = '.zenlightbox-thumbnail.is-video';
		const disc = await style( page, mark, '::before' );
		const triangle = await style( page, mark, '::after' );
		expect( disc.backgroundColor ).toMatch( /^rgb\(/ );
		expect( triangle.backgroundColor ).not.toBe( disc.backgroundColor );
		const notice = await style( page, '.zenlightbox-embed-notice' );
		expect( notice.backgroundColor ).toMatch( /^rgb\(/ );
		expect( notice.color ).not.toBe( notice.backgroundColor );
	} );
} );
