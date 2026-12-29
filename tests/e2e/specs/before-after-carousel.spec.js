/**
 * Several cases of one Before/After block in a carousel. The blocks of the page:
 * cards, dividers that sweep by themselves, up-down dividers, split and hero.
 */
const { test, expect, Slider } = require( '../slider' );
const { Comparison } = require( '../comparison' );

/**
 * @param {Object}  page       Playwright page.
 * @param {number}  index      Which block, in the order of the page.
 * @param {boolean} isVertical Whether its dividers go up and down.
 * @param {string}  path       Which page.
 * @return {Promise<Object>} The slider, its first case, and the place of the slide in view.
 */
const open = async (
	page,
	index = 0,
	isVertical = false,
	path = 'before-after-carousel'
) => {
	await page.goto( `/${ path }/` );
	const slider = new Slider( page, 'before-after' );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	Object.assign( slider, {
		root,
		track: root.locator( '.swiper' ),
		next: root.locator( '.swiper-button-next' ),
		prev: root.locator( '.swiper-button-prev' ),
		dots: root.locator( '.swiper-pagination-bullet' ),
	} );
	await slider.ready();
	const id = await root.evaluate( ( { classList } ) => classList[ 1 ] );
	const first = await new Comparison(
		page,
		0,
		isVertical,
		`.${ id } .gslider-before-after-case`
	).ready();
	const place = async () => {
		await slider.settle();
		return slider.track.evaluate( ( { swiper } ) => swiper.activeIndex );
	};
	return { slider, first, place };
};

test( 'the arrows and the dots show one case after the other', async ( {
	page,
} ) => {
	const { slider, first, place } = await open( page );
	const slides = slider.root.locator( '.swiper-slide' );
	await expect( slides ).toHaveCount( 3 );
	await expect( slider.dots ).toHaveCount( 3 );
	await expect( slider.next ).toHaveAccessibleName( 'Next case' );

	// Level with the picture, not with the picture and its text.
	const middle = async ( locator ) => {
		const box = await locator.boundingBox();
		return box.y + box.height / 2;
	};
	expect(
		Math.abs(
			( await middle( slider.next ) ) - ( await middle( first.frame ) )
		)
	).toBeLessThanOrEqual( 2 );

	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
	await expect( slides.nth( 1 ) ).toBeInViewport( { ratio: 0.5 } );
	await expect( slides.nth( 0 ) ).not.toBeInViewport();
	await slider.dots.nth( 2 ).click();
	await expect.poll( place ).toBe( 2 );
	await expect( slider.next ).toBeDisabled();
	await slider.prev.click();
	await expect.poll( place ).toBe( 1 );
} );

test( 'the arrows are hidden until the slider runs, and take their place', async ( {
	page,
} ) => {
	let start;
	const held = new Promise( ( resolve ) => ( start = resolve ) );
	await page.route( '**/before-after/carousel.js*', async ( route ) => {
		await held;
		await route.continue();
	} );
	await page.goto( '/before-after-carousel/', { waitUntil: 'commit' } );
	const root = page.locator( '.gslider-before-after-wrapper' ).first();
	const next = root.locator( '.swiper-button-next' );
	await expect( next ).toBeAttached();
	await expect( next ).toBeHidden();
	expect( ( await next.boundingBox() ).width ).toBeGreaterThan( 0 );
	start();
	await expect( next ).toBeVisible();
} );

test.describe( 'without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'the row scrolls to every case and has no controls', async ( {
		page,
	} ) => {
		await page.goto( '/before-after-carousel/' );
		const root = page.locator( '.gslider-before-after-wrapper' ).first();
		await expect( root.locator( '.swiper-button-next' ) ).toBeHidden();
		const row = root.locator( '.swiper-wrapper' );
		await expect( row ).toHaveCSS( 'overflow-x', 'auto' );
		const last = root.locator( '.swiper-slide' ).last();
		await last.scrollIntoViewIfNeeded();
		await expect( last ).toBeInViewport( { ratio: 0.5 } );
	} );
} );

for ( const isVertical of [ false, true ] ) {
	test( `a drag moves the ${
		isVertical ? 'up-down ' : ''
	}divider and not the slide`, async ( { page } ) => {
		const { first, place } = await open(
			page,
			isVertical ? 2 : 0,
			isVertical
		);
		await first.drag( 80, 20 );
		expect( await place() ).toBe( 0 );
	} );
}

test( 'a scrollbar shows only on a device that has it', async ( { page } ) => {
	const { slider } = await open( page, 2, true );
	const line = slider.root.locator( '.swiper-scrollbar' );
	await expect( line ).toBeHidden();
	await page.setViewportSize( { width: 390, height: 844 } );
	await expect( line ).toBeVisible();
} );

test( 'a drag in the large view leaves the slide where it is', async ( {
	page,
} ) => {
	const { slider, first, place } = await open( page );
	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
	const second = slider.root.locator( '.gslider-before-after-case' ).nth( 1 );
	await second.locator( '.gslider-before-after-expand' ).click();
	await expect( page.locator( 'dialog[open]' ) ).toBeVisible();
	const input = second.locator( '.gslider-before-after-range' );
	const box = await second
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	const y = box.y + box.height / 2;
	await page.mouse.move( box.x + box.width / 2, y );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width * 0.2, y, { steps: 8 } );
	await page.mouse.up();
	await expect( input ).toHaveValue( '20' );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 0 );
	expect( await place() ).toBe( 1 );
	await expect( input ).toHaveValue( '20' );
	await expect( first.input ).toHaveValue( '50' );
} );

test( 'the pause button of a case pauses its divider alone', async ( {
	page,
} ) => {
	const { slider, place } = await open( page, 1 );
	const cases = slider.root.locator( '.gslider-before-after-case' );
	const values = () =>
		slider.root
			.locator( '.gslider-before-after-handle' )
			.evaluateAll( ( handles ) =>
				handles.map( ( handle ) => {
					const frame = handle.closest(
						'.gslider-before-after-frame'
					);
					return Math.round(
						handle.getBoundingClientRect().left -
							frame.getBoundingClientRect().left
					);
				} )
			);
	// The one in view moves, a hidden one rests.
	const start = await values();
	await expect
		.poll( async () => Math.abs( ( await values() )[ 0 ] - start[ 0 ] ) )
		.toBeGreaterThan( 20 );
	expect( ( await values() ).slice( 1 ) ).toEqual( start.slice( 1 ) );

	const button = cases.nth( 0 ).locator( '.gslider-play-pause' );
	await button.click();
	await expect( cases.nth( 0 ) ).toHaveClass( /is-paused/ );
	expect( await place() ).toBe( 0 );
	await expect( slider.root ).not.toHaveClass( /is-paused/ );
	const paused = ( await values() )[ 0 ];

	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
	const second = ( await values() )[ 1 ];
	await expect
		.poll( async () => Math.abs( ( await values() )[ 1 ] - second ) )
		.toBeGreaterThan( 20 );
	await expect( cases.nth( 1 ) ).not.toHaveClass( /is-paused/ );
	expect( ( await values() )[ 0 ] ).toBe( paused );
} );

/**
 * Has the page from right to left.
 *
 * @param {Object} page Playwright page.
 */
const mirror = ( page ) =>
	page.route( '**/before-after-*/', async ( route ) => {
		const response = await route.fetch();
		const html = await response.text();
		await route.fulfill( {
			response,
			body: html.replace( '<html ', '<html dir="rtl" ' ),
		} );
	} );

test( 'from right to left the first case is at the right', async ( {
	page,
} ) => {
	await mirror( page );
	const { slider, first, place } = await open( page );
	const left = ( index ) =>
		slider.root
			.locator( '.swiper-slide' )
			.nth( index )
			.evaluate( ( slide ) => slide.getBoundingClientRect().left );
	expect( await left( 1 ) ).toBeLessThan( await left( 0 ) );
	first.isMirrored = true;
	await first.drag( 80 );
	expect( await place() ).toBe( 0 );
	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
} );

test.describe( 'with a finger', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a swipe on the text moves the slide, one on the picture the divider', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const { slider, first, place } = await open( page );
		await expect( slider.next ).toBeHidden();
		// Not on the button at the top.
		await first.swipe(
			await first.point( 80, 60 ),
			await first.point( 20, 60 )
		);
		await first.expectAt( 20 );
		expect( await place() ).toBe( 0 );

		await first.swipe(
			await first.point( 90, 125 ),
			await first.point( 5, 125 )
		);
		await expect.poll( place ).toBe( 1 );
		await expect( first.input ).toHaveValue( '20' );
	} );
} );

test.describe( 'the count', () => {
	const openCount = async ( page, index ) => {
		const { slider, place } = await open(
			page,
			index,
			false,
			'before-after-count'
		);
		return {
			slider,
			place,
			count: slider.root.locator( '.gslider-before-after-count' ),
		};
	};
	const boxes = ( ...locators ) =>
		Promise.all( locators.map( ( locator ) => locator.boundingBox() ) );
	const middle = ( { y, height } ) => y + height / 2;

	for ( const isMirrored of [ false, true ] ) {
		test( `stands in one row with the dots and the arrows${
			isMirrored ? ', from right to left' : ''
		}`, async ( { page } ) => {
			if ( isMirrored ) {
				await mirror( page );
			}
			const { slider, count } = await openCount( page, 0 );
			await expect( count ).toHaveText( '01 / 04' );
			await expect( slider.dots ).toHaveCount( 4 );
			const all = await boxes( count, slider.dots.nth( 1 ), slider.next );
			const [ text, dot, arrow ] = all;
			all.forEach( ( box ) =>
				expect(
					Math.abs( middle( box ) - middle( arrow ) )
				).toBeLessThanOrEqual( 2 )
			);
			const [ first, second, third ] = isMirrored
				? [ arrow, dot, text ]
				: [ text, dot, arrow ];
			expect( first.x + first.width ).toBeLessThan( second.x );
			expect( second.x + second.width ).toBeLessThan( third.x );

			await slider.next.click();
			await expect( count ).toHaveText( '02 / 04' );
			await slider.dots.nth( 3 ).click();
			await expect( count ).toHaveText( '04 / 04' );
		} );
	}

	test( 'takes the place of the dots, and goes around with a loop', async ( {
		page,
	} ) => {
		const { slider, count } = await openCount( page, 1 );
		await expect( slider.dots.first() ).toBeHidden();
		await expect( count ).toHaveText( '01 / 07' );
		await slider.press( slider.prev );
		await expect( count ).toHaveText( '07 / 07' );
		await slider.press( slider.next );
		await slider.press( slider.next );
		await expect( count ).toHaveText( '02 / 07' );
		await expect(
			page.locator( '.gslider-before-after-count' ).first()
		).toHaveText( '01 / 04' );
	} );

	test( 'goes on when motion is reduced and allowed again', async ( {
		page,
	} ) => {
		const { slider, count } = await openCount( page, 0 );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await slider.next.click();
		await expect( count ).toHaveText( '02 / 04' );
		await page.emulateMedia( { reducedMotion: 'no-preference' } );
		await slider.next.click();
		await expect( count ).toHaveText( '03 / 04' );
	} );

	test( 'leaves the dots on a phone, beside it', async ( { page } ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		const { slider, count } = await openCount( page, 1 );
		await expect( slider.next ).toBeHidden();
		await expect( slider.dots ).toHaveCount( 7 );
		const [ text, first, last, track ] = await boxes(
			count,
			slider.dots.first(),
			slider.dots.last(),
			slider.track
		);
		expect( text.x + text.width ).toBeLessThan( first.x );
		expect( last.x + last.width ).toBeLessThanOrEqual(
			track.x + track.width
		);
		expect( Math.abs( middle( text ) - middle( first ) ) ).toBeLessThan(
			3
		);
		await slider.dots.nth( 4 ).click();
		await expect( count ).toHaveText( '05 / 07' );
	} );
} );
