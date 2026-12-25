/**
 * The lightbox of the Image Slider. The pages come from
 * tests/e2e/site/pages.mjs.
 *
 * What belongs to one lightbox only is in one object, and every scenario takes
 * that object as an argument.
 */
const { test, expect, Slider } = require( '../slider' );

/**
 * The vendored lightbox script. The facts are what it does today, not what is
 * right.
 */
const VENDORED = {
	dialog: '.fslightbox-container',
	script: 'fslightbox',
	facts: {
		showsCaption: false,
		// The address of the link that has the focus, or "body" for none.
		focusAfterClose: () => 'body',
		sliderMovesBehind: true,
		// A drag that moves the slider. One straight down counts as a click.
		opensAfterDrag: false,
		scriptWhenOff: false,
	},
};

const WIDTHS = [ 1280, 820, 390 ];

// Every slider of these pages has the same six images.
const image = ( n ) =>
	`/wp-content/plugins/gslider-blocks/assets/images/patterns/product-${ n }.svg`;
const imageAfter = ( address ) =>
	image( ( Number( address.match( /(\d)\.svg$/ )[ 1 ] ) % 6 ) + 1 );

const open = async ( page, slug, width = 1280 ) => {
	await page.setViewportSize( { width, height: 900 } );
	await page.goto( `/${ slug }/` );
	// With autoplay the next slide can come in at any time, so the page itself
	// tells which link was clicked.
	await page.evaluate( () =>
		window.addEventListener(
			'click',
			( event ) => {
				window.clickedLink = event.target
					.closest( 'a' )
					?.getAttribute( 'href' );
			},
			true
		)
	);
	return new Slider( page, 'image-slider' ).ready();
};

const linkInView = ( slider ) =>
	slider.track.locator( '.swiper-slide-active a' );

const clickedLink = ( page ) => page.evaluate( () => window.clickedLink );

/**
 * Waits until the lightbox shows one image, as a whole, and nothing else.
 *
 * @param {Object} page     Playwright page.
 * @param {Object} lightbox The lightbox in use.
 * @param {string} address  Address of the image.
 */
const expectImage = async ( page, lightbox, address ) => {
	const dialog = page.locator( lightbox.dialog );
	await expect( dialog ).toHaveCount( 1 );
	await expect( dialog ).toBeVisible();
	await expect
		.poll( () =>
			dialog.locator( 'img' ).evaluateAll( ( images ) =>
				images
					.filter( ( { complete, naturalWidth } ) =>
						Boolean( complete && naturalWidth )
					)
					.filter( ( element ) => {
						const box = element.getBoundingClientRect();
						return (
							box.width > 0 &&
							box.right > 0 &&
							box.left < window.innerWidth
						);
					} )
					.map( ( element ) => {
						const box = element.getBoundingClientRect();
						const isWhole =
							box.left >= -1 &&
							box.right <= window.innerWidth + 1;
						return isWhole
							? element.getAttribute( 'src' )
							: 'on its way';
					} )
			)
		)
		.toEqual( [ address ] );
};

/**
 * Opens the lightbox with a click on the image in view.
 *
 * @param {Object} page     Playwright page.
 * @param {Slider} slider   The slider.
 * @param {Object} lightbox The lightbox in use.
 * @return {Promise<string>} Address of the image that was clicked.
 */
const openLightbox = async ( page, slider, lightbox ) => {
	await linkInView( slider ).click();
	const address = await clickedLink( page );
	await expectImage( page, lightbox, address );
	return address;
};

const closeLightbox = async ( page, lightbox ) => {
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( lightbox.dialog ) ).toHaveCount( 0 );
};

const testOpening = ( slug, width, lightbox ) =>
	test( `${ slug } at ${ width }px: a click and Enter open the lightbox`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, width );
		await expect( page.locator( lightbox.dialog ) ).toHaveCount( 0 );

		const clicked = await openLightbox( page, slider, lightbox );
		await page.keyboard.press( 'ArrowRight' );
		await expectImage( page, lightbox, imageAfter( clicked ) );
		await closeLightbox( page, lightbox );

		await linkInView( slider ).press( 'Enter' );
		await expectImage( page, lightbox, await clickedLink( page ) );
		await closeLightbox( page, lightbox );
	} );

const testDeviceOff = ( slug, width, lightbox ) =>
	test( `${ slug } at ${ width }px: a click follows the link of the slide`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, width );
		// The page is left at once, so it notes itself whether a lightbox opened.
		await page.evaluate(
			( selector ) =>
				window.addEventListener( 'pagehide', () =>
					window.sessionStorage.setItem(
						'lightboxes',
						document.querySelectorAll( selector ).length
					)
				),
			lightbox.dialog
		);

		await linkInView( slider ).click();
		await page.waitForURL( '**/ready/' );
		expect(
			await page.evaluate( () =>
				window.sessionStorage.getItem( 'lightboxes' )
			)
		).toBe( '0' );
	} );

const testCaption = ( slug, lightbox ) =>
	test( `${ slug }: the caption in the lightbox`, async ( { page } ) => {
		const slider = await open( page, slug );
		const caption = /Caption \d/;
		await expect(
			slider.track.locator( '.swiper-slide-active' ).getByText( caption )
		).toBeVisible();

		await openLightbox( page, slider, lightbox );
		await expect(
			page
				.locator( lightbox.dialog )
				.getByText( caption )
				.filter( { visible: true } )
		).toHaveCount( lightbox.facts.showsCaption ? 1 : 0 );
	} );

const testFocus = ( slug, lightbox ) =>
	test( `${ slug }: the focus after the lightbox is closed`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		const focus = () =>
			page.evaluate( () => {
				const { activeElement, body } = document;
				return activeElement === body
					? 'body'
					: activeElement.getAttribute( 'href' );
			} );

		await linkInView( slider ).focus();
		const opener = await focus();
		await page.keyboard.press( 'Enter' );
		await expectImage( page, lightbox, opener );
		await page.keyboard.press( 'ArrowRight' );
		const last = imageAfter( opener );
		await expectImage( page, lightbox, last );

		await closeLightbox( page, lightbox );
		await expect
			.poll( focus )
			.toBe( lightbox.facts.focusAfterClose( last ) );
	} );

const testAutoplay = ( slug, lightbox ) =>
	test( `${ slug }: autoplay behind the open lightbox`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		await openLightbox( page, slider, lightbox );

		// Nothing is in view as a whole while the slides move.
		const view = async () => ( await slider.inView() ).join();
		let first = '';
		while ( ! first ) {
			first = await view();
		}
		// Four times the autoplay delay of the page.
		const end = Date.now() + 8000;
		let hasMoved = false;
		while ( ! hasMoved && Date.now() < end ) {
			await slider.settle();
			hasMoved = ! [ '', first ].includes( await view() );
		}
		expect( hasMoved ).toBe( lightbox.facts.sliderMovesBehind );
		await expect( page.locator( lightbox.dialog ) ).toBeVisible();
	} );

const testDrag = ( slug, lightbox ) =>
	test( `${ slug }: a drag that moves the slider and ends on an image`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		const first = await slider.view();
		expect( await slider.swipe() ).not.toEqual( first );
		// The browser sends a click after the drag, on the link of the image.
		expect( await clickedLink( page ) ).toBe( image( 1 ) );
		await expect( page.locator( lightbox.dialog ) ).toHaveCount(
			lightbox.facts.opensAfterDrag ? 1 : 0
		);

		if ( ! lightbox.facts.opensAfterDrag ) {
			// A click without a drag still does.
			await openLightbox( page, slider, lightbox );
		}
	} );

const testScriptWhenOff = ( slug, lightbox ) =>
	test( `${ slug }: the lightbox script with the lightbox off`, async ( {
		page,
	} ) => {
		await open( page, slug );
		await expect( page.locator( '[data-fslightbox]' ) ).toHaveCount( 0 );
		await expect(
			page.locator( `script[src*="${ lightbox.script }"]` )
		).toHaveCount( lightbox.facts.scriptWhenOff ? 1 : 0 );
	} );

for ( const width of WIDTHS ) {
	testOpening( 'image-lightbox', width, VENDORED );
	testOpening( 'image-lightbox-old', width, VENDORED );
}
testOpening( 'image-lightbox-devices', 1280, VENDORED );
testDeviceOff( 'image-lightbox-devices', 390, VENDORED );

testCaption( 'image-lightbox', VENDORED );
testFocus( 'image-lightbox-old', VENDORED );
testAutoplay( 'image-lightbox', VENDORED );
testDrag( 'image-lightbox-old', VENDORED );
testScriptWhenOff( 'image-slider', VENDORED );
