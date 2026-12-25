/**
 * Every slider, used in a browser on the front end. The pages come from
 * tests/e2e/site/pages.mjs.
 */
const { test, expect, Slider } = require( '../slider' );

/** Page slug: its block and how many slides it shows at 1280px. */
const SLIDERS = {
	base: { block: 'base', shown: 1 },
	'image-slider': { block: 'image-slider', shown: 1 },
	'logo-carousel': { block: 'logo-carousel', shown: 2 },
	testimonial: { block: 'testimonial', shown: 1 },
	'flexi-content': { block: 'flexi-content', shown: 1 },
	'post-carousel': { block: 'post-carousel', shown: 2 },
	'product-carousel': { block: 'product-carousel', shown: 3 },
	'post-full-page-step': { block: 'post-carousel', shown: 2 },
	'product-full-page-step': { block: 'product-carousel', shown: 2 },
	'post-vertical': { block: 'post-carousel', isVertical: true },
	'product-vertical': { block: 'product-carousel', isVertical: true },
	'post-thumbnails': { block: 'post-carousel', shown: 1 },
	'post-fade': { block: 'post-carousel', shown: 1 },
	'post-cube': { block: 'post-carousel', shown: 1 },
	'post-flip': { block: 'post-carousel', shown: 1 },
	'post-coverflow': { block: 'post-carousel', shown: 1 },
	'post-cards': { block: 'post-carousel', shown: 1 },
};

const open = async ( page, slug, block ) => {
	await page.goto( `/${ slug }/` );
	return new Slider( page, block ).ready();
};

for ( const [ slug, { block, shown, isVertical } ] of Object.entries(
	SLIDERS
) ) {
	test.describe( slug, () => {
		test( 'arrows go through every slide and back', async ( { page } ) => {
			const slider = await open( page, slug, block );
			const total = await slider.count();
			const pages = await slider.goAround( () =>
				slider.press( slider.next )
			);

			expect( new Set( pages.flat() ).size ).toBe( total );
			for ( const view of pages ) {
				expect( view, 'no empty slot' ).not.toContain( '' );
				if ( shown ) {
					expect( view ).toHaveLength( shown );
				}
			}

			// Back at the first page: previous goes to the last one.
			expect( await slider.press( slider.prev ) ).toEqual(
				pages[ pages.length - 1 ]
			);
		} );

		test( 'pagination dots and a swipe move it', async ( { page } ) => {
			const slider = await open( page, slug, block );
			const first = await slider.view();

			const last = await slider.press( slider.dots.last() );
			expect( last ).not.toEqual( first );
			expect( last ).not.toContain( '' );
			expect( await slider.press( slider.dots.first() ) ).toEqual(
				first
			);

			const swiped = await slider.swipe( isVertical );
			expect( swiped ).not.toEqual( first );
			expect( swiped ).not.toContain( '' );
		} );
	} );
}

for ( const block of [ 'post', 'product' ] ) {
	const slug = `${ block }-full-page-step`;

	test( `${ slug }: swiping skips no page`, async ( { page } ) => {
		const slider = await open( page, slug, `${ block }-carousel` );
		const pages = await slider.goAround( () => slider.swipe() );

		expect( new Set( pages.flat() ).size ).toBe( await slider.count() );
		expect( pages.flat() ).not.toContain( '' );
	} );

	test( `${ slug }: a swipe leaves both arrows enabled`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, `${ block }-carousel` );
		const expectArrows = async () => {
			for ( const arrow of [ slider.next, slider.prev ] ) {
				await expect( arrow ).toBeEnabled();
				await expect( arrow ).toHaveAttribute( 'tabindex', '0' );
				await expect( arrow ).toHaveCSS( 'opacity', '1' );
			}
		};

		// To the last page, around to the first, and back to the first again.
		await slider.press( slider.dots.nth( -2 ) );
		await slider.swipe();
		await expectArrows();
		await slider.press( slider.next );
		await expectArrows();
		await slider.press( slider.dots.nth( 1 ) );
		await slider.swipe( false, true );
		await expectArrows();
		await slider.press( slider.next );
		await expectArrows();
	} );

	test( `${ slug }: a resize keeps the order of the slides`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, `${ block }-carousel` );
		const before = await slider.goAround( () => slider.swipe() );

		// One swipe more each time, so the loop is left at different slides.
		for ( const swipes of [ 1, 2, 3, 4 ] ) {
			await page.setViewportSize( { width: 390, height: 900 } );
			await slider.settle();
			for ( let i = 0; i < swipes; i++ ) {
				await slider.swipe();
			}
			await page.setViewportSize( { width: 1280, height: 900 } );
			await slider.settle();
			await slider.press( slider.dots.first() );
			expect( await slider.inView() ).toEqual( before[ 0 ] );
		}

		expect( await slider.goAround( () => slider.swipe() ) ).toEqual(
			before
		);
	} );
}

test( 'an arrow moves only its own slider', async ( { page } ) => {
	const posts = await open( page, 'two-sliders', 'post-carousel' );
	const products = await new Slider( page, 'product-carousel' ).ready();
	const firstPosts = await posts.view();
	const firstProducts = await products.view();

	const movedPosts = await posts.press( posts.next );
	expect( movedPosts ).not.toEqual( firstPosts );
	expect( await products.inView() ).toEqual( firstProducts );

	expect( await products.press( products.next ) ).not.toEqual(
		firstProducts
	);
	expect( await posts.inView() ).toEqual( movedPosts );
} );

test( 'a thumbnail shows its slide', async ( { page } ) => {
	const slider = await open( page, 'post-thumbnails', 'post-carousel' );
	const thumbnail = slider.root
		.locator( '.swiper' )
		.nth( 1 )
		.locator( '.swiper-slide' )
		.nth( 3 );

	expect( ( await slider.press( thumbnail ) )[ 0 ] ).toContain( 'Post 4' );
} );

test( 'autoplay moves on its own', async ( { page } ) => {
	const slider = await open( page, 'post-autoplay', 'post-carousel' );
	const seen = new Set();

	await expect
		.poll( async () => {
			( await slider.inView() ).forEach( ( name ) => seen.add( name ) );
			return seen.size;
		} )
		.toBeGreaterThanOrEqual( 4 );
} );

test( 'autoplay rests for visitors who ask for less motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const slider = await open( page, 'post-autoplay', 'post-carousel' );
	const first = await slider.view();

	// Three times the autoplay delay of the page.
	await page.waitForTimeout( 3000 );
	expect( await slider.inView() ).toEqual( first );
	expect( await slider.press( slider.next ) ).not.toEqual( first );
} );

test( 'the marquee keeps moving', async ( { page } ) => {
	await page.goto( '/post-marquee/' );
	const slider = new Slider( page, 'post-carousel' );
	const slide = slider.track.locator( '.swiper-slide' ).first();
	const left = async () => ( await slide.boundingBox() ).x;

	for ( let i = 0; i < 3; i++ ) {
		const before = await left();
		await expect.poll( left ).not.toBe( before );
	}
} );

test( 'the marquee stops at once under the pointer and moves on after it', async ( {
	page,
} ) => {
	await page.goto( '/post-marquee/' );
	const slider = new Slider( page, 'post-carousel' );
	const slide = slider.track.locator( '.swiper-slide' ).first();
	const left = async () => ( await slide.boundingBox() ).x;

	const start = await left();
	await expect.poll( left ).not.toBe( start );

	await slider.track.hover( { position: { x: 200, y: 60 }, force: true } );
	const held = await left();
	await page.waitForTimeout( 1000 );
	expect( await left() ).toBe( held );

	await page.mouse.move( 0, 0 );
	await expect.poll( left ).not.toBe( held );
} );

/**
 * Waits until the ticker has shown a number of headlines on its own.
 *
 * @param {Slider} slider The news ticker.
 * @param {number} count  Headlines to wait for.
 */
const expectHeadlines = async ( slider, count ) => {
	const seen = new Set();
	await expect
		.poll(
			async () => {
				( await slider.inView() ).forEach( ( name ) =>
					seen.add( name )
				);
				return seen.size;
			},
			{ timeout: 20_000 }
		)
		.toBeGreaterThanOrEqual( count );
	expect( [ ...seen ] ).not.toContain( '' );
};

test( 'the news ticker changes its headline', async ( { page } ) => {
	await page.goto( '/news-ticker/' );
	await expectHeadlines( new Slider( page, 'news-ticker' ), 3 );
} );

test( 'the news ticker can be paused, moved and played', async ( { page } ) => {
	await page.goto( '/news-ticker/' );
	const slider = new Slider( page, 'news-ticker' );
	const button = ( name ) =>
		slider.root.getByRole( 'button', { name, exact: true } );

	const paused = await slider.press( button( 'Pause ticker' ) );
	expect( paused ).toHaveLength( 1 );
	// Longer than the four seconds a headline stays.
	await page.waitForTimeout( 5000 );
	expect( await slider.inView() ).toEqual( paused );

	const next = await slider.press( button( 'Next headline' ) );
	expect( next ).not.toEqual( paused );
	expect( await slider.press( button( 'Previous headline' ) ) ).toEqual(
		paused
	);

	await button( 'Play ticker' ).click();
	await page.mouse.move( 0, 0 );
	await expectHeadlines( slider, 2 );
} );

for ( const [ slug, block, item ] of [
	[ 'image-hover', 'image-slider', '.gslider-image-item' ],
	[ 'logo-hover', 'logo-carousel', '.gslider-logo-item' ],
] ) {
	test( `${ slug } uses the hover values of each device`, async ( {
		page,
	} ) => {
		for ( const [ width, opacity, scale ] of [
			[ 1280, '0.3', 1.4 ],
			[ 900, '0.4', 1.3 ],
			[ 390, '0.5', 1.2 ],
		] ) {
			await page.setViewportSize( { width, height: 900 } );
			await open( page, slug, block );
			const image = page.locator( `.swiper-slide-active ${ item }` );
			await expect( image ).toHaveCSS( 'opacity', '1' );

			await image.hover();
			await expect( image ).toHaveCSS( 'opacity', opacity );
			await expect( image ).toHaveCSS(
				'transform',
				`matrix(${ scale }, 0, 0, ${ scale }, 0, 0)`
			);

			await page.mouse.move( 0, 0 );
			await expect( image ).toHaveCSS( 'opacity', '1' );
			await expect( image ).toHaveCSS( 'transform', 'none' );
		}
	} );
}

test.describe( 'on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	for ( const [ slug, { block, isVertical } ] of Object.entries( SLIDERS ) ) {
		test( `${ slug } fits the screen and can be swiped`, async ( {
			page,
		} ) => {
			const slider = await open( page, slug, block );
			const first = await slider.view();
			const overflow = await page.evaluate(
				() =>
					document.documentElement.scrollWidth -
					document.documentElement.clientWidth
			);

			expect( overflow, 'wider than the screen' ).toBe( 0 );
			expect( first ).not.toContain( '' );
			const swiped = await slider.swipe( isVertical );
			expect( swiped ).not.toEqual( first );
			expect( swiped ).not.toContain( '' );
		} );
	}
} );
