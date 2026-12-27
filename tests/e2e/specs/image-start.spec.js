/**
 * Image Slider presets before their script runs: the pictures have the size and
 * the place they keep, so nothing jumps when the slider starts.
 * The pages come from tests/e2e/site/pages.mjs.
 */
const { test, expect } = require( '@playwright/test' );

const SCRIPT = '**/build/blocks/image-slider/view.js*';
const WIDTHS = [ 1280, 390 ];

/**
 * The boxes a visitor sees move: the slider, the first picture, the arrow and
 * the text below.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} Left, top, width and height by name.
 */
const boxes = ( root ) => {
	const box = ( element ) => {
		const { x, y, width, height } = element.getBoundingClientRect();
		return [ x, y + window.scrollY, width, height ];
	};
	const active = root.querySelector( '.swiper-slide-active' ) ?? root;
	return {
		slider: box( root ),
		picture: box( active.querySelector( '.gslider-image-item' ) ),
		caption: box( active.querySelector( '.gslider-image-slider-caption' ) ),
		arrow: box( root.querySelector( '.swiper-button-next' ) ),
		text: box( root.nextElementSibling ),
	};
};

/**
 * Open a page and hold the script of the slider back.
 *
 * @param {Object} page Playwright page.
 * @param {string} name Preset.
 * @return {Object} The slider, and a function that lets the script go.
 */
const openHeld = async ( page, name ) => {
	let release;
	const held = new Promise( ( resolve ) => {
		release = resolve;
	} );
	await page.route( SCRIPT, async ( route ) => {
		await held;
		await route.continue();
	} );
	await page.goto( `/image-start-${ name }/`, { waitUntil: 'commit' } );
	const root = page.locator( `.is-preset-${ name }` );
	await root.locator( '+ p' ).waitFor();
	await root.evaluate( ( element ) => element.scrollIntoView() );
	// Not `fonts.ready`: in WebKit that waits for the script too.
	await page.waitForFunction(
		() =>
			document.fonts.status === 'loaded' &&
			[ ...document.querySelectorAll( '.gslider-image-item img' ) ].every(
				( image ) => image.complete
			)
	);
	return { root, release };
};

for ( const name of [ 'stack', 'arches' ] ) {
	for ( const width of WIDTHS ) {
		test( `${ name }: nothing jumps at the start, ${ width }px`, async ( {
			page,
			browserName,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			const { root, release } = await openHeld( page, name );
			const before = await root.evaluate( boxes );
			// Two frames, so no shift from before counts.
			await page.evaluate(
				() =>
					new Promise( ( resolve ) =>
						window.requestAnimationFrame( () =>
							window.requestAnimationFrame( () => {
								window.e2eShift = 0;
								if (
									window.PerformanceObserver.supportedEntryTypes.includes(
										'layout-shift'
									)
								) {
									new window.PerformanceObserver(
										( list ) => {
											for ( const entry of list.getEntries() ) {
												window.e2eShift += entry.value;
											}
										}
									).observe( { type: 'layout-shift' } );
								}
								resolve();
							} )
						)
					)
			);

			release();
			await root.locator( '.swiper-initialized' ).first().waitFor();
			// Longer than the transition of the pictures.
			await page.waitForTimeout( 1000 );

			const after = await root.evaluate( boxes );
			for ( const [ part, box ] of Object.entries( after ) ) {
				box.forEach( ( value, index ) =>
					expect(
						Math.abs( value - before[ part ][ index ] ),
						`${ part }: ${ before[ part ] } to ${ box }`
					).toBeLessThanOrEqual( 2 )
				);
			}
			// Only Chromium measures it.
			if ( browserName === 'chromium' ) {
				expect(
					await page.evaluate( () => window.e2eShift )
				).toBeLessThan( 0.05 );
			}
		} );
	}
}

test.describe( 'without JavaScript', () => {
	test.use( { javaScriptEnabled: false } );

	for ( const name of [ 'stack', 'arches' ] ) {
		test( `${ name }: the first picture shows with its caption`, async ( {
			page,
		} ) => {
			await page.goto( `/image-start-${ name }/` );
			const root = page.locator( `.is-preset-${ name }` );
			const slider = await root.boundingBox();
			const picture = await root
				.locator( '.gslider-image-item' )
				.first()
				.boundingBox();
			expect( picture.width ).toBeGreaterThan( 100 );
			expect( picture.x ).toBeGreaterThanOrEqual( slider.x );
			expect( picture.x + picture.width ).toBeLessThanOrEqual(
				slider.x + slider.width
			);
			for ( const caption of await root
				.locator( '.gslider-image-slider-caption' )
				.all() ) {
				await expect( caption ).toHaveCSS( 'opacity', '1' );
			}
		} );
	}
} );
