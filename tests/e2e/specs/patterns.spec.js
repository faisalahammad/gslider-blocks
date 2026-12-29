/**
 * The bundled patterns: saved content from earlier versions, as it is on live
 * sites. Motion is reduced so that autoplay does not press along.
 */
const fs = require( 'fs' );
const path = require( 'path' );
const { test, expect, Slider } = require( '../slider' );

const patterns = fs
	.readdirSync( path.resolve( __dirname, '../../../patterns' ) )
	.filter( ( file ) => file.endsWith( '.php' ) )
	.map( ( file ) => path.basename( file, '.php' ) )
	// These are not sliders that a swipe moves. Their tests are below.
	.filter( ( name ) => ! name.startsWith( 'before-after-' ) );

for ( const pattern of patterns ) {
	test( `${ pattern } works`, async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.goto( `/pattern-${ pattern }/` );
		const slider = await new Slider( page ).ready();
		const first = await slider.view();

		expect( first ).not.toContain( '' );
		if ( ( await slider.count() ) > first.length ) {
			const moved = ( await slider.next.isVisible() )
				? await slider.press( slider.next )
				: await slider.swipe();
			expect( moved ).not.toEqual( first );
			expect( moved ).not.toContain( '' );
		}
	} );
}

test( 'thumbnail-gallery has six thumbnails that open their picture', async ( {
	page,
} ) => {
	await page.goto( '/pattern-thumbnail-gallery/' );
	const slider = await new Slider( page ).ready();
	const thumbnails = slider.root.locator(
		'.gslider-post-thumbs .swiper-slide'
	);
	await expect( thumbnails ).toHaveCount( 6 );

	const first = await slider.view();
	expect( await slider.press( thumbnails.nth( 1 ) ) ).not.toEqual( first );
} );

test( 'unfolding-panels opens the panel that is pressed', async ( {
	page,
} ) => {
	await page.goto( '/pattern-unfolding-panels/' );
	const slider = await new Slider( page ).ready();
	const slide = slider.track.locator( '.swiper-slide' ).nth( 1 );
	await expect( slide ).not.toHaveClass( /swiper-slide-active/ );

	const closed = ( await slide.boundingBox() ).width;

	await slide.getByRole( 'button' ).click();
	await expect( slide ).toHaveClass( /swiper-slide-active/ );
	await expect
		.poll( async () => ( await slide.boundingBox() ).width / closed )
		.toBeGreaterThan( 3 );
	await expect( slide.locator( '.gslider-image-slider-caption' ) ).toHaveText(
		'Lake'
	);
} );

/**
 * Opens the page of a Before/After pattern.
 *
 * @param {import('@playwright/test').Page} page Page.
 * @param {string}                          name What follows `before-after-`.
 * @return {Promise<import('@playwright/test').Locator>} The block.
 */
const openComparison = async ( page, name ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( `/pattern-before-after-${ name }/` );
	return page.locator( '.gslider-before-after-wrapper' );
};

test( 'before-after-comparison shows both pictures and moves with the arrow keys', async ( {
	page,
} ) => {
	const root = await openComparison( page, 'comparison' );
	const images = root.locator( 'img' );
	await expect( images ).toHaveCount( 2 );
	for ( const image of await images.all() ) {
		await image.scrollIntoViewIfNeeded();
		await expect
			.poll( () => image.evaluate( ( img ) => img.naturalWidth ) )
			.toBeGreaterThan( 0 );
	}

	const divider = root.locator( 'input[type="range"]' );
	await expect( divider ).toHaveValue( '50' );
	await divider.press( 'ArrowRight' );
	await expect( divider ).not.toHaveValue( '50' );
} );

test( 'before-after-case-card shows its texts and fits a phone', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 390, height: 844 } );
	const root = await openComparison( page, 'case-card' );
	for ( const part of [ 'title', 'text', 'details', 'button' ] ) {
		await expect(
			root.locator( `.gslider-before-after-${ part }` )
		).toBeVisible();
	}
	expect(
		await page.evaluate( () => document.documentElement.scrollWidth )
	).toBeLessThanOrEqual( 390 );
} );

test( 'before-after-case-carousel shows the next case by the arrow, and a drag keeps the case', async ( {
	page,
} ) => {
	const root = await openComparison( page, 'case-carousel' );
	await expect( root.locator( '.swiper' ) ).toHaveClass(
		/swiper-initialized/
	);
	const active = root.locator( '.swiper-slide-active' );
	await expect( active ).toContainText( 'House front' );

	await root.locator( '.swiper-button-next' ).click();
	await expect( active ).toContainText( 'Kitchen' );

	const divider = active.locator( 'input[type="range"]' );
	const frame = await active
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	const y = frame.y + frame.height / 2;
	await page.mouse.move( frame.x + frame.width / 2, y );
	await page.mouse.down();
	await page.mouse.move( frame.x + frame.width / 4, y, { steps: 5 } );
	await page.mouse.up();
	await expect( divider ).not.toHaveValue( '50' );
	await expect( active ).toContainText( 'Kitchen' );
} );
