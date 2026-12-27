/**
 * The controls of an image slider with the colors of the visitor, such as a
 * contrast theme of Windows. The page comes from tests/e2e/site/pages.mjs.
 */
const { test, expect, Slider } = require( '../slider' );

/**
 * Controls that have the color of the page, or none of the system colors.
 *
 * @param {Element[]} roots Wrappers of the sliders.
 * @return {string[]} One line per control, with the slider it is in.
 */
const lostControls = ( roots ) => {
	const probe = document.body.appendChild( document.createElement( 'i' ) );
	const system = ( name ) => {
		probe.style.color = name;
		return window.getComputedStyle( probe ).color;
	};
	const page = system( 'Canvas' );
	const text = system( 'CanvasText' );
	const icon = system( 'ButtonText' );
	probe.remove();

	return roots.flatMap( ( root, index ) => {
		const name = root.className.match( /is-(preset-\S+)/ )?.[ 1 ] ?? index;
		const lost = [];
		const check = ( selector, isSeen ) => {
			for ( const element of root.querySelectorAll( selector ) ) {
				if ( ! isSeen( window.getComputedStyle( element ) ) ) {
					lost.push( `${ name }: ${ selector }` );
				}
			}
		};
		// Names and the numbers of Split are text.
		if ( ! root.matches( '.has-names, .is-preset-split' ) ) {
			check(
				'.swiper-pagination-bullet:not(.swiper-pagination-bullet-active)',
				( style ) =>
					style.borderTopColor === text &&
					style.borderTopWidth !== '0px' &&
					style.backgroundColor === page &&
					style.opacity === '1'
			);
			check(
				'.swiper-pagination-bullet-active',
				( style ) => style.backgroundColor === text
			);
		}
		check(
			':is(.swiper-button-prev, .swiper-button-next) svg',
			( style ) => style.fill === icon
		);
		for ( const [ track, fill ] of [
			[
				'.swiper-pagination-progressbar',
				'.swiper-pagination-progressbar-fill',
			],
			[ '.gslider-autoplay-progress', '.gslider-autoplay-progress-fill' ],
		] ) {
			const line = root.querySelector( track );
			const ground =
				line && window.getComputedStyle( line ).backgroundColor;
			check(
				fill,
				( { backgroundColor } ) =>
					ground === page && backgroundColor !== page
			);
		}
		return lost;
	} );
};

for ( const colorScheme of [ 'light', 'dark' ] ) {
	test( `image sliders show their controls in forced colors: ${ colorScheme }`, async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'webkit', 'It has no forced colors.' );
		await page.emulateMedia( { forcedColors: 'active', colorScheme } );
		await page.goto( '/image-forced-colors/' );
		await new Slider( page, 'image-slider' ).ready();
		const sliders = page.locator( '.gslider-image-slider-wrapper' );
		await expect(
			page.locator( '.swiper-initialized' ).last()
		).toBeAttached();
		// Without them the test would find nothing to complain about.
		for ( const control of [
			'.swiper-pagination-bullet-active',
			'.swiper-button-next svg',
			'.swiper-pagination-progressbar-fill',
			'.gslider-autoplay-progress-fill',
		] ) {
			await expect( page.locator( control ).first() ).toBeAttached();
		}
		await expect
			.poll( () => sliders.evaluateAll( lostControls ) )
			.toEqual( [] );
	} );
}

test( 'split: the numbers do not hide the picture on a phone in forced colors', async ( {
	page,
	browserName,
} ) => {
	test.skip( browserName === 'webkit', 'It has no forced colors.' );
	await page.setViewportSize( { width: 390, height: 900 } );
	await page.emulateMedia( { forcedColors: 'active' } );
	await page.goto( '/image-forced-colors/' );
	const split = page.locator( '.is-preset-split' );
	await expect( split.locator( '.swiper-initialized' ) ).toBeAttached();
	// The box of the numbers is as high as the picture.
	await expect( split.locator( '.swiper-pagination' ) ).toHaveCSS(
		'background-color',
		/, 0\)$/
	);
} );
