/**
 * Image Slider presets before their script runs: the pictures have the size and
 * the place they keep, so nothing jumps when the slider starts.
 * The pages come from tests/e2e/site/pages.mjs.
 */
const { test, expect } = require( '@playwright/test' );

const SCRIPT = '**/build/blocks/image-slider/view.js*';
const PICTURES = '**/images/patterns/product-*.svg';
const WIDTHS = [ 1280, 390 ];

/**
 * What has to stay in place in each preset. With six pictures Gallery Grid needs
 * no arrows, and their room goes. Horizon hides its arrows until they are in
 * place, and Contents moves its captions to the list, whose height on a phone
 * depends on the names.
 */
const PRESETS = {
	stack: [ 'slider', 'picture', 'caption', 'arrow', 'text' ],
	arches: [ 'slider', 'picture', 'caption', 'arrow', 'text' ],
	framed: [ 'slider', 'picture', 'caption', 'arrow', 'text' ],
	horizon: [ 'slider', 'picture', 'caption', 'text' ],
	'gallery-grid': [ 'picture', 'lastPicture' ],
	contents: [ 'picture' ],
};

/**
 * The boxes a visitor sees move.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} Left, top, width and height by name.
 */
const boxes = ( root ) => {
	const box = ( element ) => {
		if ( ! element ) {
			return null;
		}
		const { x, y, width, height } = element.getBoundingClientRect();
		return [ x, y + window.scrollY, width, height ];
	};
	const active = root.querySelector( '.swiper-slide-active' ) ?? root;
	return {
		slider: box( root ),
		picture: box( active.querySelector( '.gslider-image-item' ) ),
		lastPicture: box(
			[ ...root.querySelectorAll( '.gslider-image-item' ) ].pop()
		),
		caption: box( active.querySelector( '.gslider-image-slider-caption' ) ),
		arrow: box( root.querySelector( '.swiper-button-next' ) ),
		text: box( root.nextElementSibling ),
	};
};

/**
 * Open a page and hold the script of the slider and the pictures back.
 *
 * @param {Object} page Playwright page.
 * @param {string} name Preset.
 * @return {Object} The slider, and a function that lets them go.
 */
const openHeld = async ( page, name ) => {
	let release;
	const held = new Promise( ( resolve ) => {
		release = resolve;
	} );
	for ( const files of [ SCRIPT, PICTURES ] ) {
		await page.route( files, async ( route ) => {
			await held;
			await route.continue();
		} );
	}
	// As WordPress prints a picture of the media library.
	await page.route( `**/image-start-${ name }/`, async ( route ) => {
		const response = await route.fetch();
		const body = ( await response.text() ).replaceAll(
			/(<img[^>]*product-\d\.svg")/g,
			'$1 width="400" height="400"'
		);
		await route.fulfill( { response, body } );
	} );
	await page.goto( `/image-start-${ name }/`, { waitUntil: 'commit' } );
	const root = page.locator( `.is-preset-${ name }` );
	await root.locator( '+ p' ).waitFor();
	await root.evaluate( ( element ) => element.scrollIntoView() );
	// Not `fonts.ready`: in WebKit that waits for the script too.
	await page.waitForFunction( () => document.fonts.status === 'loaded' );
	return { root, release };
};

for ( const [ name, parts ] of Object.entries( PRESETS ) ) {
	for ( const width of WIDTHS ) {
		test( `${ name }: nothing jumps at the start, ${ width }px`, async ( {
			page,
			browserName,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			const { root, release } = await openHeld( page, name );
			const before = await root.evaluate( boxes );
			// Only Chromium measures the score. After two frames no shift from
			// before counts. WebKit may draw none while the pictures wait.
			const hasScore = browserName === 'chromium';
			if ( hasScore ) {
				await page.evaluate( async () => {
					for ( let frame = 0; frame < 2; frame++ ) {
						await new Promise( window.requestAnimationFrame );
					}
					window.e2eShift = 0;
					new window.PerformanceObserver( ( list ) => {
						for ( const entry of list.getEntries() ) {
							window.e2eShift += entry.value;
						}
					} ).observe( { type: 'layout-shift' } );
				} );
			}

			release();
			await root.locator( '.swiper-initialized' ).first().waitFor();
			await page.waitForLoadState( 'load' );
			await page.waitForTimeout( 500 );
			await root.evaluate( ( element ) =>
				Promise.all(
					element
						.getAnimations( { subtree: true } )
						.map( ( { finished } ) => finished.catch( () => {} ) )
				)
			);

			const after = await root.evaluate( boxes );
			for ( const part of parts ) {
				const box = after[ part ];
				box.forEach( ( value, index ) =>
					expect(
						Math.abs( value - before[ part ][ index ] ),
						`${ part }: ${ before[ part ] } to ${ box }`
					).toBeLessThanOrEqual( 2 )
				);
			}
			if ( hasScore ) {
				expect(
					await page.evaluate( () => window.e2eShift )
				).toBeLessThan( 0.05 );
			}
		} );
	}
}

test.describe( 'without JavaScript', () => {
	test.use( { javaScriptEnabled: false } );

	for ( const name of Object.keys( PRESETS ) ) {
		test( `${ name }: the first picture shows`, async ( { page } ) => {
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
			await expect(
				root.locator( '.gslider-image-item' ).first()
			).toHaveCSS( 'visibility', 'visible' );
			// Those of Gallery Grid show on hover.
			if ( name !== 'gallery-grid' ) {
				for ( const caption of await root
					.locator( '.gslider-image-slider-caption' )
					.all() ) {
					await expect( caption ).toHaveCSS( 'opacity', '1' );
				}
			}
		} );
	}
} );
