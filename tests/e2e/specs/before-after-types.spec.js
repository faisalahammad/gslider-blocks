/**
 * The comparison types of the Before/After block, except Wipe, which has the
 * other files. The pages come from tests/e2e/site/pages.mjs.
 */
const { test, expect } = require( '../slider' );
const { Comparison } = require( '../comparison' );

const open = async ( page, slug ) => {
	await page.goto( `/${ slug }/` );
	return new Comparison( page ).ready();
};

// The `page` of the tests notices an error that is thrown, not one that is logged.
let logged = [];
test.beforeEach( ( { page } ) => {
	logged = [];
	page.on( 'console', ( message ) => {
		if ( message.type() === 'error' ) {
			logged.push( message.text() );
		}
	} );
} );
test.afterEach( () => {
	expect( logged, 'errors in the console' ).toEqual( [] );
} );

test.describe( 'before-after as a fade', () => {
	/**
	 * What a visitor sees and what the control says.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @return {Promise<Array>} Opacity in percent, value, value text, text on the picture.
	 */
	const look = ( { root } ) =>
		root.evaluate( ( wrapper ) => {
			const find = ( name ) =>
				wrapper.querySelector( `.gslider-before-after-${ name }` );
			const { opacity } = window.getComputedStyle(
				find( 'image.is-before' )
			);
			const input = find( 'range' );
			return [
				Math.round( opacity * 100 ),
				input.value,
				input.getAttribute( 'aria-valuetext' ),
				find( 'readout' ).textContent,
			];
		} );
	const expectBlend = ( comparison, value ) =>
		expect
			.poll( () => look( comparison ) )
			.toEqual( [
				value,
				String( value ),
				`${ value }% before`,
				{ 0: 'After', 100: 'Before' }[ value ] ?? `${ value }% before`,
			] );

	// Per word: px from the left and the right end of the track, and whether it is above.
	const places = ( { root } ) =>
		root.evaluate( ( wrapper ) => {
			const input = wrapper.querySelector(
				'.gslider-before-after-range'
			);
			const track = input.getBoundingClientRect();
			return [
				...wrapper.querySelectorAll( '.gslider-before-after-end' ),
			].map( ( word ) => {
				const box = word.getBoundingClientRect();
				return [
					Math.round( box.left - track.left ),
					Math.round( track.right - box.right ),
					box.bottom <= track.top,
				];
			} );
		} );

	const openRightToLeft = async ( page ) => {
		await page.route( '**/before-after-fade/', async ( route ) => {
			const response = await route.fetch();
			await route.fulfill( {
				response,
				body: ( await response.text() ).replace(
					'<html ',
					'<html dir="rtl" '
				),
			} );
		} );
		const comparison = await open( page, 'before-after-fade' );
		await page.addStyleTag( {
			url: '/wp-content/plugins/gslider-blocks/build/blocks/before-after/style-index-rtl.css',
		} );
		return comparison;
	};

	test( 'a press on the picture blends, with the before image at the left', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-fade' );
		await expectBlend( comparison, 50 );
		for ( const [ place, value ] of [
			[ 5, 95 ],
			[ 50, 50 ],
			[ 80, 20 ],
		] ) {
			await page.mouse.click( ...( await comparison.point( place ) ) );
			await expectBlend( comparison, value );
		}
	} );

	test( 'the keys move the thumb, and do not snap', async ( { page } ) => {
		const comparison = await open( page, 'before-after-fade' );
		await comparison.input.focus();
		for ( const [ key, value ] of [
			[ 'ArrowRight', 49 ],
			[ 'ArrowLeft', 50 ],
			[ 'PageUp', 60 ],
			[ 'End', 100 ],
			[ 'ArrowRight', 99 ],
			[ 'Home', 0 ],
			[ 'ArrowLeft', 1 ],
		] ) {
			await page.keyboard.press( key );
			await expectBlend( comparison, value );
		}
	} );

	test( 'each word stands above its end and shows its image alone', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-fade' );
		const [ before, after ] = await places( comparison );
		expect( [ before[ 0 ], before[ 2 ] ] ).toEqual( [ 0, true ] );
		expect( [ after[ 1 ], after[ 2 ] ] ).toEqual( [ 0, true ] );
		// The text tells what is drawn on the way, not where it goes.
		await comparison.root.evaluate( ( root ) => {
			window.e2eTexts = [];
			const readout = root.querySelector(
				'.gslider-before-after-readout'
			);
			new window.MutationObserver( () =>
				window.e2eTexts.push( readout.textContent )
			).observe( readout, {
				childList: true,
				characterData: true,
				subtree: true,
			} );
		} );
		await page.getByRole( 'button', { name: 'After' } ).click();
		await expectBlend( comparison, 0 );
		const texts = await page.evaluate( () => window.e2eTexts );
		expect( texts.length ).toBeGreaterThan( 3 );
		expect( texts.at( -1 ) ).toBe( 'After' );
		await page.getByRole( 'button', { name: 'Before' } ).click();
		await expectBlend( comparison, 100 );
	} );

	test( 'a drag snaps at the ends, on the picture and on the track', async ( {
		page,
	} ) => {
		const { mouse } = page;
		const comparison = await open( page, 'before-after-fade' );
		await mouse.move( ...( await comparison.point( 50 ) ) );
		await mouse.down();
		await mouse.move( ...( await comparison.point( 70 ) ), { steps: 5 } );
		await expectBlend( comparison, 30 );
		await mouse.move( ...( await comparison.point( 97.5 ) ), { steps: 5 } );
		await mouse.up();
		await expectBlend( comparison, 0 );

		const slider = page.getByRole( 'slider', {
			name: 'Compare before and after',
		} );
		const box = await slider.boundingBox();
		// The middle of the thumb goes from 12px to 12px before the end.
		const at = ( value ) => [
			box.x + 12 + ( ( box.width - 24 ) * ( 100 - value ) ) / 100,
			box.y + box.height / 2,
		];
		await mouse.move( ...at( 0 ) );
		await mouse.down();
		await mouse.move( ...at( 40 ), { steps: 5 } );
		await expectBlend( comparison, 40 );
		await mouse.move( ...at( 97 ), { steps: 5 } );
		await expectBlend( comparison, 97 );
		await mouse.up();
		await expectBlend( comparison, 100 );
	} );

	test( 'turns around on a right-to-left page', async ( { page } ) => {
		const comparison = await openRightToLeft( page );
		await page.mouse.click( ...( await comparison.point( 95 ) ) );
		await expectBlend( comparison, 95 );
		await comparison.input.focus();
		await page.keyboard.press( 'ArrowLeft' );
		await expectBlend( comparison, 94 );
		const [ before, after ] = await places( comparison );
		expect( before[ 1 ] ).toBe( 0 );
		expect( after[ 0 ] ).toBe( 0 );
	} );

	test( 'does not glide with reduced motion', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, 'before-after-fade' );
		const text = await comparison.root.evaluate( async ( root ) => {
			root.querySelector( '.gslider-before-after-end.is-after' ).click();
			await new Promise( window.requestAnimationFrame );
			return root.querySelector( '.gslider-before-after-readout' )
				.textContent;
		} );
		expect( text ).toBe( 'After' );
	} );

	test.describe( 'on a phone', () => {
		test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

		test( 'a finger blends sideways and scrolls up and down', async ( {
			page,
			browserName,
		} ) => {
			test.skip( browserName !== 'chromium', 'No finger can be sent.' );
			const comparison = await open( page, 'before-after-fade' );
			await page.touchscreen.tap( ...( await comparison.point( 20 ) ) );
			await expectBlend( comparison, 80 );
			await comparison.swipe(
				await comparison.point( 20, 50 ),
				await comparison.point( 60, 55 )
			);
			await expectBlend( comparison, 40 );

			await comparison.scrollWithFinger( 70, 220 );
			await expectBlend( comparison, 40 );
		} );
	} );

	test.describe( 'without scripts', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'the start position shows, and no control that does nothing', async ( {
			page,
		} ) => {
			const comparison = await open( page, 'before-after-fade' );
			await expect(
				comparison.root.locator( '.gslider-before-after-readout' )
			).toHaveText( '50% before' );
			await expect( comparison.input ).toBeHidden();
			await expect(
				comparison.root.locator( '.gslider-before-after-ends' )
			).toBeHidden();
		} );
	} );
} );
