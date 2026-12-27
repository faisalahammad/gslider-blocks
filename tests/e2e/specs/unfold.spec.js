/**
 * The Unfold layout of the Image Slider: one open picture beside narrow doors.
 */
const { test, expect, Slider } = require( '../slider' );

const WRAPPERS = '.gslider-image-slider-wrapper';
const COUNTS = [ 20, 5, 2, 1 ];
/** Doors in view by window width, from the defaults of the block. */
const DOORS = { 1280: 6, 820: 5, 390: 6 };

/**
 * The doors a visitor sees in one slider.
 *
 * @param {Object} root Locator of the wrapper.
 * @return {Promise<Object>} The place of the open one among them, how many, and
 *                           the room they leave at the end of the slider.
 */
const read = ( root ) =>
	root.evaluate( ( wrapper ) => {
		const frame = wrapper
			.querySelector( '.swiper' )
			.getBoundingClientRect();
		const all = [ ...wrapper.querySelectorAll( '.swiper-slide' ) ];
		const isLying =
			window.getComputedStyle(
				wrapper.querySelector( '.swiper-wrapper' )
			).flexDirection === 'column';
		const [ start, end, size ] = isLying
			? [ 'top', 'bottom', 'height' ]
			: [ 'left', 'right', 'width' ];
		const boxes = all
			.map( ( slide, index ) => ( {
				index,
				box: slide.getBoundingClientRect(),
				isVisible:
					window.getComputedStyle( slide ).visibility === 'visible',
			} ) )
			.filter(
				( { box, isVisible } ) =>
					isVisible &&
					box[ size ] > 1 &&
					box[ start ] < frame[ end ] - 1 &&
					box[ end ] > frame[ start ] + 1
			);
		const largest = Math.max( ...boxes.map( ( { box } ) => box[ size ] ) );
		return {
			open: boxes.find( ( { box } ) => box[ size ] === largest ).index,
			doors: boxes.length,
			first: boxes[ 0 ].index,
			isLying,
			height: Math.round( frame.height ),
			before: Math.round(
				Math.min( ...boxes.map( ( { box } ) => box[ start ] ) ) -
					frame[ start ]
			),
			after: Math.round(
				frame[ end ] -
					Math.max( ...boxes.map( ( { box } ) => box[ end ] ) )
			),
		};
	} );

const started = async ( page, count = COUNTS.length ) =>
	expect( page.locator( `${ WRAPPERS } .swiper-initialized` ) ).toHaveCount(
		count
	);

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `the doors fill the slider without a jump: ${ dir }`, async ( {
		page,
	} ) => {
		await page.route( '**/image-unfold/', async ( route ) => {
			const response = await route.fetch();
			await route.fulfill( {
				response,
				body: ( await response.text() ).replace(
					'<html ',
					`<html dir="${ dir }" `
				),
			} );
		} );
		for ( const width of [ 1280, 820, 390 ] ) {
			await page.setViewportSize( { width, height: 900 } );
			await page.route( /swiper-bundle\.min\.js/, ( route ) =>
				route.abort()
			);
			await page.goto( '/image-unfold/' );
			const roots = page.locator( WRAPPERS );
			const early = [];
			for ( const index of COUNTS.keys() ) {
				early.push( await read( roots.nth( index ) ) );
			}
			await page.unroute( /swiper-bundle\.min\.js/ );
			await page.goto( '/image-unfold/' );
			await started( page );
			for ( const [ index, count ] of COUNTS.entries() ) {
				const now = await read( roots.nth( index ) );
				expect( now ).toMatchObject( {
					open: 0,
					first: 0,
					doors: Math.min( count, DOORS[ width ] ),
					isLying: width === 390,
				} );
				expect( Math.abs( now.before ) ).toBeLessThanOrEqual( 1 );
				expect( Math.abs( now.after ) ).toBeLessThanOrEqual( 1 );
				expect( now ).toEqual( early[ index ] );
			}
		}
	} );
}

test( 'a press opens a door, and its link works from the second one', async ( {
	page,
} ) => {
	await page.goto( '/image-unfold/' );
	await started( page );
	const slider = new Slider( page, 'image-slider' );
	const { height } = await read( slider.root );
	const slides = slider.track.locator( '.swiper-slide' );
	const open = async () => ( await read( slider.root ) ).open;

	await slides.nth( 4 ).click();
	await slider.settle();
	expect( await read( slider.root ) ).toMatchObject( {
		open: 4,
		first: 2,
		doors: 6,
		height,
	} );
	expect( new URL( page.url() ).pathname ).toBe( '/image-unfold/' );

	await slider.next.click();
	await slider.settle();
	expect( await open() ).toBe( 5 );
	await slider.dots.last().click();
	await slider.settle();
	expect( await read( slider.root ) ).toMatchObject( {
		open: 19,
		first: 14,
	} );
	await slider.next.click();
	await slider.settle();
	expect( await open(), 'it goes back to the first one' ).toBe( 0 );

	await slides.nth( 1 ).click();
	await slider.settle();
	await slides.nth( 1 ).click();
	await page.waitForURL( '**/ready/' );
} );

test( 'the open door keeps its room in a narrow column', async ( { page } ) => {
	await page.goto( '/image-unfold-narrow/' );
	await started( page, 1 );
	const slider = new Slider( page, 'image-slider' );
	for ( const width of [ 1100, 600, 280 ] ) {
		await slider.root.evaluate( ( root, size ) => {
			root.style.maxWidth = 'none';
			root.style.width = `${ size }px`;
		}, width );
		for ( const index of [ 0, 4, 7 ] ) {
			await slider.track.evaluate(
				( { swiper }, to ) => swiper.slideTo( to, 0 ),
				index
			);
			await slider.settle();
			const now = await read( slider.root );
			expect( now ).toMatchObject( { open: index, doors: 8 } );
			expect( Math.abs( now.before ) ).toBeLessThanOrEqual( 1 );
			expect( Math.abs( now.after ) ).toBeLessThanOrEqual( 1 );
			const box = await slider.track
				.locator( '.swiper-slide' )
				.nth( index )
				.boundingBox();
			expect( box.width ).toBeGreaterThanOrEqual( width * 0.4 - 1 );
		}
	}
} );

test( 'the slider is as wide as its place in a vertical Group and in a flex box of a theme', async ( {
	page,
} ) => {
	for ( const width of [ 1280, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/image-unfold-in-group/' );
		await started( page, 12 );
		const places = await page.locator( '.e2e-place' ).evaluateAll(
			( all, wrappers ) =>
				all.map( ( place ) => {
					const text = place.querySelector( ':scope > span' );
					return {
						hasText: !! text,
						isInside: place.scrollWidth <= place.clientWidth,
						left:
							place.clientWidth -
							( text?.offsetWidth ?? 0 ) -
							place.querySelector( wrappers ).offsetWidth,
					};
				} ),
			WRAPPERS
		);
		expect( places ).toHaveLength( 12 );
		for ( const { hasText, isInside, left } of places ) {
			expect( isInside ).toBe( true );
			// The text may keep a little more room than it needs.
			expect( left ).toBeLessThanOrEqual( hasText ? 20 : 1 );
		}
	}
} );

for ( const reducedMotion of [ 'no-preference', 'reduce' ] ) {
	test( `the focus stays in the row when its door leaves: ${ reducedMotion }`, async ( {
		page,
	} ) => {
		await page.emulateMedia( { reducedMotion } );
		await page.goto( '/image-unfold/' );
		await started( page );
		const slider = new Slider( page, 'image-slider' );
		const slides = slider.track.locator( '.swiper-slide' );
		const open = async () => ( await read( slider.root ) ).open;
		await slider.track.scrollIntoViewIfNeeded();
		await slider.root
			.getByRole( 'button', { name: 'Caption 2', exact: true } )
			.focus();
		await page.keyboard.press( 'ArrowLeft' );
		await slider.settle();
		expect( await open() ).toBe( 19 );
		await expect( slides.nth( 1 ) ).toBeHidden();
		await expect( slides.nth( 19 ) ).toBeFocused();
		// And from the open door, on to one that was not in the row.
		await page.keyboard.press( 'ArrowRight' );
		await slider.settle();
		expect( await open() ).toBe( 0 );
		await expect( slides.nth( 0 ) ).toBeFocused();
	} );
}

test( 'quick steps leave no hole in the row', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await page.goto( '/image-unfold/' );
	await started( page );
	const slider = new Slider( page, 'image-slider' );
	const holes = await slider.track.evaluate(
		( track ) =>
			new Promise( ( resolve ) => {
				const slides = [ ...track.querySelectorAll( '.swiper-slide' ) ];
				const found = [];
				// Forward, on before the end of the step, and back again.
				[ 1, 2, 3, 12, 11, 3 ].forEach( ( index, step ) =>
					setTimeout(
						() => track.swiper.slideTo( index ),
						step * 100
					)
				);
				const end = window.performance.now() + 1200;
				const look = () => {
					const ends = slides
						.map( ( slide ) => slide.getBoundingClientRect() )
						.filter( ( box ) => box.width > 1 )
						.map( ( box ) => box.right );
					const hole =
						track.getBoundingClientRect().right -
						Math.max( ...ends );
					found.push( Math.round( hole ) );
					if ( window.performance.now() < end ) {
						window.requestAnimationFrame( look );
					} else {
						resolve( found );
					}
				};
				look();
			} )
	);
	// The last door can be thinner than a pixel, behind its gap of 10 px.
	expect( Math.max( ...holes ) ).toBeLessThanOrEqual( 12 );
} );

test( 'a drag opens the next door and is no press', async ( { page } ) => {
	await page.goto( '/image-unfold/' );
	await started( page );
	const slider = new Slider( page, 'image-slider' );
	await slider.track.scrollIntoViewIfNeeded();
	await slider.settle();
	const box = await slider.track.boundingBox();
	const y = box.y + box.height * 0.25;
	// It starts on the last door in view and ends on the open one.
	await page.mouse.move( box.x + box.width - 20, y );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width * 0.6, y, { steps: 5 } );
	const { before, after } = await read( slider.root );
	expect( Math.abs( before ) ).toBeLessThanOrEqual( 1 );
	expect( Math.abs( after ) ).toBeLessThanOrEqual( 1 );
	await page.mouse.move( box.x + box.width * 0.3, y, { steps: 5 } );
	await page.mouse.up();
	await slider.settle();
	expect( ( await read( slider.root ) ).open ).toBe( 1 );
	expect( new URL( page.url() ).pathname ).toBe( '/image-unfold/' );
} );

test( 'the keyboard goes through the doors and opens them', async ( {
	page,
	browserName,
} ) => {
	// Safari goes to a link with this key only.
	const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
	await page.goto( '/image-unfold/' );
	await started( page );
	const slider = new Slider( page, 'image-slider' );
	const door = ( n ) =>
		slider.root.getByRole( 'button', {
			name: `Caption ${ n }`,
			exact: true,
		} );
	const open = async () => ( await read( slider.root ) ).open;

	await expect( door( 1 ) ).toHaveCount( 0 );
	await expect( door( 2 ) ).toHaveAttribute( 'aria-expanded', 'false' );
	await door( 2 ).focus();
	await page.keyboard.press( tab );
	await expect( door( 3 ) ).toBeFocused();
	await slider.settle();
	expect( await open(), 'focus opens nothing' ).toBe( 0 );

	await page.keyboard.press( 'Enter' );
	await slider.settle();
	expect( await open() ).toBe( 2 );
	const slide = slider.track.locator( '.swiper-slide' ).nth( 2 );
	await expect( slide ).toBeFocused();
	await page.keyboard.press( tab );
	await expect( slide.locator( 'a' ) ).toBeFocused();

	await page.keyboard.press( 'ArrowRight' );
	await slider.settle();
	expect( await open() ).toBe( 3 );
	await expect(
		slider.track.locator( '.swiper-slide' ).nth( 3 )
	).toBeFocused();
	await expect( door( 3 ) ).toHaveCount( 1 );
} );

test( 'autoplay goes around', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await page.goto( '/image-unfold-autoplay/' );
	// Every door is in view, and still there is something to pause.
	await expect( page.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
	await expect(
		page.locator( '.gslider-image-slider-wrapper' )
	).not.toHaveClass( /is-motionless/ );
	await started( page, 1 );
	const slider = new Slider( page, 'image-slider' );
	await slider.track.scrollIntoViewIfNeeded();
	const active = () =>
		slider.track.evaluate( ( { swiper } ) => swiper.activeIndex );
	for ( const index of [ 1, 2, 0, 1 ] ) {
		await expect.poll( active, { intervals: [ 50 ] } ).toBe( index );
		await expect
			.poll( async () => ( await read( slider.root ) ).open, {
				intervals: [ 50 ],
			} )
			.toBe( index );
	}
} );

test.describe( 'on a phone', () => {
	test.use( { viewport: { width: 390, height: 700 }, hasTouch: true } );

	test( 'the doors lie, a press opens one and a swipe does not', async ( {
		page,
	} ) => {
		await page.goto( '/image-unfold/' );
		await started( page );
		const slider = new Slider( page, 'image-slider' );
		await slider.track.scrollIntoViewIfNeeded();
		const { height } = await read( slider.root );
		await slider.track.locator( '.swiper-slide' ).nth( 3 ).tap();
		await slider.settle();
		expect( await read( slider.root ) ).toMatchObject( {
			open: 3,
			isLying: true,
			height,
		} );
		await slider.swipe();
		await slider.settle();
		expect( ( await read( slider.root ) ).open ).toBe( 3 );
	} );
} );
