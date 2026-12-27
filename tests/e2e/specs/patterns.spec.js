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
	.map( ( file ) => path.basename( file, '.php' ) );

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
