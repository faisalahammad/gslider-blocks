/**
 * Image Slider presets in places of a page that are not as wide as the window.
 * The pages come from tests/e2e/site/pages.mjs.
 */
const { test, expect, Slider } = require( '../slider' );

const PRESETS = [ 'unfold', 'next-up', 'coverflow', 'horizon' ];

const open = async ( page, slug, preset ) => {
	await page.goto( `/${ slug }/` );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( `.is-preset-${ preset }` );
	slider.track = slider.root.locator( '.swiper' ).first();
	return slider.ready();
};

/**
 * Words of the active caption that are cut off, or that lie on the number.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {string[]} The words, with what is wrong.
 */
const lostWords = ( root ) => {
	const caption = root.querySelector(
		'.swiper-slide-active .gslider-image-slider-caption'
	);
	const text = document
		.createTreeWalker( caption, window.NodeFilter.SHOW_TEXT )
		.nextNode();
	const number = root
		.querySelector( '.swiper-pagination-fraction' )
		?.getBoundingClientRect();
	const lost = [];
	for ( const { 0: word, index } of text.data.matchAll( /\S+/g ) ) {
		const range = document.createRange();
		range.setStart( text, index );
		range.setEnd( text, index + word.length );
		for ( const box of range.getClientRects() ) {
			for ( let el = caption; el !== root; el = el.parentElement ) {
				const { overflowX, overflowY } = window.getComputedStyle( el );
				const edge = el.getBoundingClientRect();
				if (
					( overflowX !== 'visible' &&
						( box.left < edge.left - 1 ||
							box.right > edge.right + 1 ) ) ||
					// The box of a line is higher than its letters.
					( overflowY !== 'visible' &&
						( box.top < edge.top - 4 ||
							box.bottom > edge.bottom + 4 ) )
				) {
					lost.push( `${ word } is cut` );
				}
			}
			if (
				number?.width &&
				box.left < number.right &&
				box.right > number.left &&
				box.top < number.bottom &&
				box.bottom > number.top
			) {
				lost.push( `${ word } is under the number` );
			}
		}
	}
	return lost;
};

for ( const preset of PRESETS ) {
	test( `${ preset }: whole captions in a narrow column`, async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-presets-narrow', preset );
		for ( const index of [ 0, 1, 2 ] ) {
			await slider.track.evaluate( ( { swiper }, to ) => {
				if ( swiper.params.loop ) {
					swiper.slideToLoop( to, 0 );
				} else {
					swiper.slideTo( to, 0 );
				}
			}, index );
			await slider.settle();
			expect( await slider.root.evaluate( lostWords ) ).toEqual( [] );
		}
	} );
}

test( 'next-up: the number is not on the next picture in a narrow column', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-presets-narrow', 'next-up' );
	const number = await slider.root
		.locator( '.swiper-pagination' )
		.boundingBox();
	const next = await slider.root
		.locator( '.swiper-slide-next' )
		.boundingBox();
	expect( number.x + number.width ).toBeLessThan( next.x );
	expect( number.width ).toBeGreaterThan( number.height );
} );

test( 'gallery-grid: no room is kept for arrows that are not there', async ( {
	page,
} ) => {
	await page.goto( '/image-grid-one-page/' );
	const roomBelow = ( index ) =>
		page
			.locator( '.is-preset-gallery-grid' )
			.nth( index )
			.evaluate(
				( root ) =>
					root.getBoundingClientRect().bottom -
					root.querySelector( '.swiper' ).getBoundingClientRect()
						.bottom
			);
	await new Slider( page, 'image-slider' ).ready();
	await expect.poll( () => roomBelow( 0 ) ).toBeLessThan( 1 );
	await expect( page.locator( '.swiper-button-next' ).last() ).toBeVisible();
	expect( await roomBelow( 1 ) ).toBeGreaterThan( 60 );

	// Two columns on a phone: eight pictures are two pages.
	await page.setViewportSize( { width: 390, height: 900 } );
	await expect( page.locator( '.swiper-button-next' ).first() ).toBeVisible();
	expect( await roomBelow( 0 ) ).toBeGreaterThan( 50 );
} );
