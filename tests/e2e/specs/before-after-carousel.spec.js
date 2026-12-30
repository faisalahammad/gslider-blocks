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
		track: root.locator( '> .swiper:not(.gslider-post-thumbs)' ),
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

/**
 * @param {Object} slider The slider, with one case in view.
 * @param {string} title  What the case in view has to be called.
 */
const expectInView = async ( slider, title ) =>
	expect( await slider.view() ).toEqual( [
		expect.stringContaining( title ),
	] );

/**
 * How far the slides are from their first place, also in the middle of a drag.
 *
 * @param {Object} slider The slider.
 * @return {Promise<number>} Pixels.
 */
const shiftOf = ( slider ) =>
	slider.track.evaluate( ( track ) => {
		const slide = track.querySelector( '.swiper-slide' );
		return Math.round(
			slide.getBoundingClientRect().left -
				track.getBoundingClientRect().left
		);
	} );

/**
 * @param {Object} root What holds the comparisons.
 * @return {Promise<string[]>} What each range input says.
 */
const valuesOf = ( root ) =>
	root
		.locator( '.gslider-before-after-range' )
		.evaluateAll( ( inputs ) => inputs.map( ( { value } ) => value ) );

test( 'the arrows and the dots show one case after the other', async ( {
	page,
	browserName,
} ) => {
	const { slider, first, place } = await open( page );
	const slides = slider.root.locator( '.swiper-slide' );
	await expect( slides ).toHaveCount( 4 );
	await expect( slider.dots ).toHaveCount( 4 );
	await expect( slider.next ).toHaveAccessibleName( 'Next case' );
	await expect( slider.dots.nth( 2 ) ).toHaveAccessibleName( 'Go to case 3' );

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

	// The row of the dots has the whole block, also under arrows outside.
	const [ block, row ] = [
		await slider.root.boundingBox(),
		await slider.root.locator( '> .swiper-pagination' ).boundingBox(),
	];
	expect( [ row.x, row.width ] ).toEqual( [ block.x, block.width ] );

	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
	await expect( slides.nth( 1 ) ).toBeInViewport( { ratio: 0.5 } );
	await expect( slides.nth( 0 ) ).not.toBeInViewport();
	await slider.dots.nth( 3 ).click();
	await expect.poll( place ).toBe( 3 );
	await expect( slider.next ).toBeDisabled();
	await slider.prev.click();
	await expect.poll( place ).toBe( 2 );

	// Rings, and a full dot for the case in view. WebKit has no forced colors.
	if ( browserName !== 'webkit' ) {
		await page.emulateMedia( { forcedColors: 'active' } );
		await expect
			.poll( () =>
				slider.dots.evaluateAll( ( dots ) =>
					dots.map( ( dot ) => {
						const {
							borderTopWidth,
							borderTopColor,
							backgroundColor,
						} =
							dot.ownerDocument.defaultView.getComputedStyle(
								dot
							);
						return [
							borderTopWidth,
							backgroundColor === borderTopColor,
						];
					} )
				)
			)
			.toEqual(
				[ false, false, true, false ].map( ( isFull ) => [
					'1px',
					isFull,
				] )
			);
	}
} );

test( 'an arrow and a dot move no divider and no other carousel', async ( {
	page,
} ) => {
	const { slider, first, place } = await open( page );
	await first.drag( 30 );
	const others = () =>
		page
			.locator( '.gslider-before-after-wrapper .swiper' )
			.evaluateAll( ( tracks ) =>
				tracks.slice( 1 ).map( ( { swiper } ) => swiper.activeIndex )
			);
	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
	await slider.dots.nth( 2 ).click();
	await expect.poll( place ).toBe( 2 );
	expect( await valuesOf( slider.root ) ).toEqual( [
		'30',
		'50',
		'50',
		'50',
	] );
	expect( await others() ).toEqual( [ 0, 0, 0, 0 ] );
	await slider.dots.nth( 0 ).click();
	await expect.poll( place ).toBe( 0 );
	await first.expectAt( 30 );
} );

test( 'the keys on the control move the divider and never the slide', async ( {
	page,
} ) => {
	const { first, place } = await open( page );
	await first.input.focus();
	for ( const [ key, value ] of [
		[ 'ArrowRight', 51 ],
		[ 'ArrowLeft', 50 ],
		[ 'ArrowUp', 51 ],
		[ 'ArrowDown', 50 ],
		[ 'End', 100 ],
		[ 'Home', 0 ],
		[ 'PageUp', 10 ],
		[ 'PageDown', 0 ],
	] ) {
		await page.keyboard.press( key );
		await first.expectAt( value );
		expect( await place(), key ).toBe( 0 );
	}
	// Everywhere else the slider has the arrow keys.
	await first.input.blur();
	await page.keyboard.press( 'ArrowRight' );
	await expect.poll( place ).toBe( 1 );
} );

for ( const width of [ 1280, 390 ] ) {
	test( `the Tab key goes through the case in view and its controls at ${ width } px`, async ( {
		page,
		browserName,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		// Safari goes to links and buttons with Option and Tab only.
		const key = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
		const back = key.replace( 'Tab', 'Shift+Tab' );
		const { slider, place } = await open( page );
		const hasFocus = () =>
			slider.root.evaluate( ( root ) =>
				root.contains( root.ownerDocument.activeElement )
			);
		// A phone has no arrows.
		const arrows = width === 390 ? [] : [ slider.prev, slider.next ];
		await expect( slider.next ).toBeVisible( {
			visible: arrows.length > 0,
		} );
		await slider.dots.nth( 1 ).click();
		await expect.poll( place ).toBe( 1 );
		const second = slider.root
			.locator( '.gslider-before-after-case' )
			.nth( 1 );
		const expand = second.locator( '.gslider-before-after-expand' );
		await expand.focus();
		for ( const element of [
			second.locator( '.gslider-before-after-range' ),
			second.getByRole( 'link', { name: 'plan' } ),
			second.getByRole( 'link', { name: 'Book a visit' } ),
			...arrows,
			slider.dots.nth( 1 ),
		] ) {
			await page.keyboard.press( key );
			await expect( element ).toBeFocused();
		}
		await page.keyboard.press( key );
		expect( await hasFocus() ).toBe( false );
		// Nor does the way back lead into the case before.
		await expand.focus();
		await page.keyboard.press( back );
		expect( await hasFocus() ).toBe( false );
		expect( await place() ).toBe( 1 );
	} );
}

test( 'a drag that begins on the text moves the slide and no divider', async ( {
	page,
} ) => {
	const { slider, first, place } = await open( page );
	await first.drag( 70 );
	const { mouse } = page;
	for ( const [ index, name ] of [ 'title', 'eyebrow' ].entries() ) {
		const box = await slider.root
			.locator( '.gslider-before-after-case' )
			.nth( index )
			.locator( `.gslider-before-after-${ name }` )
			.boundingBox();
		const y = box.y + box.height / 2;
		await mouse.move( box.x + 200, y );
		await mouse.down();
		await mouse.move( box.x - 160, y, { steps: 10 } );
		await mouse.up();
		await expect.poll( place, name ).toBe( index + 1 );
		await expectInView( slider, [ 'Bathroom', 'Hall' ][ index ] );
	}
	expect( await valuesOf( slider.root ) ).toEqual( [
		'70',
		'50',
		'50',
		'50',
	] );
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
		const { slider, first, place } = await open(
			page,
			isVertical ? 2 : 0,
			isVertical
		);
		const shift = await shiftOf( slider );
		await first.drag( 80, 20 );
		expect( await place() ).toBe( 0 );
		// From the picture, nearly its whole width: the slides stand still.
		await page.mouse.move( ...( await first.point( 90, 60 ) ) );
		await page.mouse.down();
		await page.mouse.move( ...( await first.point( 15, 60 ) ), {
			steps: 8,
		} );
		await first.expectAt( isVertical ? 60 : 15 );
		expect( await shiftOf( slider ) ).toBe( shift );
		await page.mouse.up();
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
	const y = box.y + box.height * 0.6;
	const shift = await shiftOf( slider );
	await page.mouse.move( box.x + box.width * 0.9, y );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width * 0.2, y, { steps: 8 } );
	await expect( input ).toHaveValue( '20' );
	expect( await shiftOf( slider ) ).toBe( shift );
	await page.mouse.up();
	await expect( input ).toHaveValue( '20' );
	// No key reaches the slider behind, on the control or on a button.
	await page.keyboard.press( 'ArrowRight' );
	await expect( input ).toHaveValue( '21' );
	await page.keyboard.press( 'ArrowLeft' );
	await expect( input ).toHaveValue( '20' );
	await page.locator( 'dialog[open] .gslider-before-after-close' ).focus();
	await page.keyboard.press( 'ArrowRight' );
	expect( await place() ).toBe( 1 );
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
	// The divider goes to the side of the key.
	const value = Number( await first.input.inputValue() );
	await page.keyboard.press( 'ArrowRight' );
	await first.expectAt( value - 1 );
	await page.keyboard.press( 'ArrowLeft' );
	await first.expectAt( value );
	expect( await place() ).toBe( 0 );
	const [ next, prev ] = [
		await slider.next.boundingBox(),
		await slider.prev.boundingBox(),
	];
	expect( next.x ).toBeLessThan( prev.x );
	await slider.next.click();
	await expect.poll( place ).toBe( 1 );
} );

test( 'with reduced motion the slide and the divider jump', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const { slider, first } = await open( page );
	const width = await slider.track.evaluate(
		( { clientWidth } ) => clientWidth
	);
	// Both read in the same frame as the press, before anything can glide.
	const jump = await slider.root.evaluate( ( root ) => {
		root.querySelector( '.swiper-button-next' ).click();
		return new Promise( ( done ) =>
			window.requestAnimationFrame( () =>
				done(
					root.querySelector( '.swiper' ).getBoundingClientRect()
						.left -
						root
							.querySelector( '.swiper-slide' )
							.getBoundingClientRect().left
				)
			)
		);
	} );
	expect( jump ).toBeGreaterThanOrEqual( width );
	await slider.prev.click();
	await first.record( 'is-none' );
	await page.mouse.click( ...( await first.point( 80, 60 ) ) );
	await first.expectAt( 80 );
	expect( ( await first.recorded() ).places ).toEqual( [ 50, 80 ] );
} );

test.describe( 'with a finger', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );
	test.skip(
		( { browserName } ) => browserName !== 'chromium',
		'No finger can be sent.'
	);

	test( 'a swipe on the text moves the slide, one on the picture the divider', async ( {
		page,
	} ) => {
		const { slider, first, place } = await open( page );
		await expect( slider.next ).toBeHidden();
		// Not on the button at the top.
		await first.swipe(
			await first.point( 90, 60 ),
			await first.point( 15, 60 )
		);
		await first.expectAt( 15 );
		expect( await place() ).toBe( 0 );

		await first.swipe(
			await first.point( 90, 125 ),
			await first.point( 5, 125 )
		);
		await expect.poll( place ).toBe( 1 );
		await expectInView( slider, 'Bathroom' );
		expect( await valuesOf( slider.root ) ).toEqual( [
			'15',
			'50',
			'50',
			'50',
		] );
		await slider.dots.nth( 3 ).tap();
		await expect.poll( place ).toBe( 3 );
		await expectInView( slider, 'Garden' );
	} );

	test( 'an up-down divider leaves the sideways swipes to the slides', async ( {
		page,
	} ) => {
		const { slider, first, place } = await open( page, 2, true );
		const { x, y, width, height } = await first.handle.boundingBox();
		const grip = [ x + width / 2, y + height / 2 ];
		await first.swipe( grip, await first.point( 50, 80 ) );
		await first.expectAt( 80 );
		expect( await place() ).toBe( 0 );
		// The page scrolls, and the rest stands still.
		await first.scrollWithFinger( 60, 150 );
		await first.expectAt( 80 );
		expect( await place() ).toBe( 0 );

		await first.show();
		await first.swipe(
			await first.point( 90, 30 ),
			await first.point( 5, 30 )
		);
		await expect.poll( place ).toBe( 1 );
		await expectInView( slider, 'The next one' );
		expect( await valuesOf( slider.root ) ).toEqual( [ '80', '50' ] );
	} );
} );

for ( const [ index, layout ] of [
	[ 2, 'split' ],
	[ 3, 'hero' ],
] ) {
	test( `arrows in a corner stay there: ${ layout }`, async ( { page } ) => {
		const { slider } = await open(
			page,
			index,
			false,
			'before-after-count'
		);
		const [ block, prev, next ] = await Promise.all(
			[ slider.root, slider.prev, slider.next ].map( ( locator ) =>
				locator.boundingBox()
			)
		);
		expect(
			Math.abs( block.x + block.width - next.x - next.width )
		).toBeLessThanOrEqual( 2 );
		expect( next.x - prev.x - prev.width ).toBeLessThan( 30 );
		expect( next.x ).toBeGreaterThan( prev.x );
	} );
}

test.describe( 'the thumbnails', () => {
	const openThumbs = async ( page, index ) => {
		const opened = await open( page, index, false, 'before-after-thumbs' );
		const strip = opened.slider.root.getByRole( 'complementary', {
			name: 'Case thumbnails',
		} );
		const thumbs = strip.getByRole( 'button' );
		// Which ones are marked as the case in view.
		const marked = () =>
			thumbs.evaluateAll( ( buttons ) =>
				buttons.flatMap( ( { classList }, place ) =>
					classList.contains( 'swiper-slide-thumb-active' )
						? [ place ]
						: []
				)
			);
		return { ...opened, strip, thumbs, marked };
	};

	test( 'show a case with a click, Enter and Space, and follow the arrows', async ( {
		page,
	} ) => {
		const { slider, thumbs, marked, place } = await openThumbs( page );
		await expect( thumbs ).toHaveCount( 8 );
		await expect( thumbs.nth( 2 ) ).toHaveAccessibleName( 'Room 3' );
		expect( await marked() ).toEqual( [ 0 ] );

		await thumbs.nth( 2 ).click();
		await expect.poll( place ).toBe( 2 );
		await expectInView( slider, 'Room 3' );
		expect( await marked() ).toEqual( [ 2 ] );
		for ( const key of [ 'Enter', 'Space' ] ) {
			await slider.prev.click();
			await expect.poll( place ).toBe( 1 );
			expect( await marked() ).toEqual( [ 1 ] );
			const { y } = await thumbs.nth( 2 ).boundingBox();
			await thumbs.nth( 2 ).focus();
			await page.keyboard.press( key );
			await expect.poll( place ).toBe( 2 );
			expect( await marked() ).toEqual( [ 2 ] );
			// The key does not scroll the page.
			expect( ( await thumbs.nth( 2 ).boundingBox() ).y ).toBe( y );
		}

		// The strip brings the one of the last case along.
		await expect( thumbs.nth( 7 ) ).not.toBeInViewport();
		for ( let next = 3; next < 8; next++ ) {
			await slider.next.click();
			await expect.poll( place ).toBe( next );
		}
		await expect( thumbs.nth( 7 ) ).toBeInViewport( { ratio: 0.9 } );
		expect( await marked() ).toEqual( [ 7 ] );
	} );

	test( 'are whole in the strip and show a ring with the keyboard, also the one of the case in view', async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		const { strip, thumbs, marked } = await openThumbs( page );
		const ringOf = ( thumb ) =>
			thumb.evaluate( ( button ) => {
				const ring = window.getComputedStyle( button, '::after' );
				// An outline of the button itself would be cut by the strip.
				const own = window.getComputedStyle( button ).outlineStyle;
				return [ own, ring.outlineStyle, ring.outlineWidth ];
			} );
		await page.keyboard.press( 'Shift' );
		expect( await marked() ).toEqual( [ 0 ] );
		for ( let place = 0; place < 8; place++ ) {
			const thumb = thumbs.nth( place );
			await thumb.focus();
			expect( await ringOf( thumb ) ).toEqual( [
				'none',
				'solid',
				'2px',
			] );
			await expect( thumb ).toHaveCSS( 'opacity', '1' );
			await expect
				.poll( async () => {
					const [ edge, box ] = await Promise.all( [
						strip.boundingBox(),
						thumb.boundingBox(),
					] );
					return (
						box.x >= edge.x - 1 &&
						box.x + box.width <= edge.x + edge.width + 1
					);
				} )
				.toBe( true );
		}
	} );

	test( 'have no arrows on a phone, where they are off, also not in a corner', async ( {
		page,
	} ) => {
		const { slider } = await openThumbs( page, 2 );
		await expect( slider.next ).toBeVisible();
		await page.setViewportSize( { width: 390, height: 900 } );
		await expect( slider.next ).toBeHidden();
	} );

	test( 'stay buttons with the names of their cases', async ( { page } ) => {
		const { slider, thumbs, marked } = await openThumbs( page );
		const expectNames = async () => {
			await expect( thumbs ).toHaveCount( 8 );
			for ( const place of [ 0, 1, 7 ] ) {
				await expect( thumbs.nth( place ) ).toHaveAccessibleName(
					`Room ${ place + 1 }`
				);
			}
		};
		await expectNames();
		await slider.next.click();
		await expect.poll( marked ).toEqual( [ 1 ] );
		await expectNames();
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await expectNames();
		await page.emulateMedia( { reducedMotion: 'no-preference' } );
		await slider.next.click();
		await expect.poll( marked ).toEqual( [ 2 ] );
		await expectNames();
	} );

	test( 'stay where they are while the divider is dragged', async ( {
		page,
	} ) => {
		const { slider, first, strip, marked, place } =
			await openThumbs( page );
		const shift = () =>
			strip.evaluate( ( { swiper } ) => swiper.translate );
		await first.drag( 30 );
		expect( await place() ).toBe( 0 );
		expect( [ await shift(), await marked() ] ).toEqual( [ 0, [ 0 ] ] );
		expect( ( await valuesOf( slider.root ) )[ 0 ] ).toBe( '30' );
	} );

	test( 'begin at the right from right to left', async ( { page } ) => {
		const { slider, thumbs, marked, place } = await openThumbs( page, 1 );
		const boxes = await thumbs.evaluateAll( ( all ) =>
			all.map( ( one ) => one.getBoundingClientRect().right )
		);
		expect( boxes ).toEqual( [ ...boxes ].sort( ( a, b ) => b - a ) );
		const track = await slider.track.boundingBox();
		expect( boxes[ 0 ] ).toBeCloseTo( track.x + track.width, 0 );
		await thumbs.nth( 2 ).click();
		await expect.poll( place ).toBe( 2 );
		await expect(
			slider.track.locator( '.swiper-slide' ).nth( 2 )
		).toBeInViewport( { ratio: 0.5 } );
		expect( await marked() ).toEqual( [ 2 ] );
	} );

	test( 'stand between the slides and the row of the controls', async ( {
		page,
	} ) => {
		const { slider, strip } = await openThumbs( page, 2 );
		const [ track, row, count, next ] = await Promise.all(
			[
				slider.track,
				strip,
				slider.root.locator( '.gslider-before-after-count' ),
				slider.next,
			].map( ( locator ) => locator.boundingBox() )
		);
		expect( row.y ).toBeGreaterThanOrEqual( track.y + track.height );
		expect( [ row.x, row.width ] ).toEqual( [ track.x, track.width ] );
		expect( count.y ).toBeGreaterThanOrEqual( row.y + row.height );
		expect( next.y ).toBeGreaterThanOrEqual( row.y + row.height );
	} );

	test.describe( 'without scripts', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'are not there, as nothing would happen', async ( { page } ) => {
			await page.goto( '/before-after-thumbs/' );
			const strips = page.locator( '.gslider-post-thumbs' );
			await expect( strips ).toHaveCount( 3 );
			await expect( strips.first() ).toBeHidden();
		} );
	} );
} );

for ( const hasTouch of [ false, true ] ) {
	test.describe( `the dots on a phone, pressed with a ${
		hasTouch ? 'finger' : 'mouse'
	}`, () => {
		test.use( {
			viewport: { width: 390, height: 844 },
			hasTouch,
			isMobile: hasTouch,
		} );

		for ( const path of [
			'before-after-carousel',
			'before-after-preset-collection-carousel',
		] ) {
			test( `have 24 pixels each: ${ path }`, async ( { page } ) => {
				const { slider } = await open( page, 0, false, path );
				await slider.dots.first().scrollIntoViewIfNeeded();
				const missed = await slider.dots.evaluateAll( ( dots ) =>
					dots.flatMap( ( dot, index ) => {
						const { left, top, width, height } =
							dot.getBoundingClientRect();
						const [ x, y ] = [ left + width / 2, top + height / 2 ];
						return [
							[ -11, 0 ],
							[ 11, 0 ],
							[ 0, -11 ],
							[ 0, 11 ],
						]
							.filter(
								( [ right, down ] ) =>
									dot.ownerDocument.elementFromPoint(
										x + right,
										y + down
									) !== dot
							)
							.map( ( place ) => [ index, ...place ] );
					} )
				);
				expect( missed ).toEqual( [] );
			} );
		}
	} );
}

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

test.describe( 'the preset Collection', () => {
	const PATH = 'before-after-preset-collection-carousel';
	/** How many cases the blocks of the page have. */
	const COUNTS = [ 4, 2, 3, 7 ];

	/**
	 * What shows of the cases, from the start of a line on.
	 *
	 * @param {Object} slider The slider.
	 * @return {Promise<string[]>} The place of each one from 1, its width, and a mark on the case in view.
	 */
	const shown = ( slider ) =>
		slider.track.evaluate( ( element ) => {
			const frame = element.getBoundingClientRect();
			const { direction } =
				element.ownerDocument.defaultView.getComputedStyle( element );
			return [ ...element.querySelectorAll( '.swiper-slide' ) ]
				.map( ( slide ) => {
					const box = slide.getBoundingClientRect();
					const width =
						Math.min( box.right, frame.right ) -
						Math.max( box.left, frame.left );
					return {
						left: box.left,
						width,
						text: `${
							slide.textContent.match( /Kitchen (\d)/ )[ 1 ]
						}${
							slide.classList.contains( 'swiper-slide-active' )
								? '*'
								: ''
						} ${ Math.round( width ) }`,
					};
				} )
				.filter( ( { width } ) => width > 1 )
				.sort(
					( a, b ) =>
						( a.left - b.left ) * ( direction === 'rtl' ? -1 : 1 )
				)
				.map( ( { text } ) => text );
		} );

	for ( const [ dir, width ] of [
		[ 'ltr', 1280 ],
		[ 'rtl', 820 ],
		[ 'ltr', 390 ],
	] ) {
		test( `shows the edge of the next case at every step, ${ dir } at ${ width } px`, async ( {
			page,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			// Each step is over at once. A test below looks at one that moves.
			await page.emulateMedia( { reducedMotion: 'reduce' } );
			if ( dir === 'rtl' ) {
				await mirror( page );
			}
			for ( const [ index, count ] of COUNTS.entries() ) {
				const { slider } = await open( page, index, false, PATH );
				const whole =
					( await slider.track.evaluate(
						( { clientWidth } ) => clientWidth
					) ) - 36;
				let current = 1;
				let isAtEnd = false;
				const expectEdge = async () => {
					const next = ( current % count ) + 1;
					// Two cases have none to spare: the last one has the other at its side.
					await expect
						.poll( () => shown( slider ) )
						.toEqual(
							count === 2 && isAtEnd
								? [ `${ next } 24`, `${ current }* ${ whole }` ]
								: [ `${ current }* ${ whole }`, `${ next } 24` ]
						);
				};
				await expectEdge();
				for ( let step = 0; step <= count; step++ ) {
					await slider.next.click();
					current = ( current % count ) + 1;
					isAtEnd = true;
					await expectEdge();
				}
				isAtEnd = false;
				for ( let step = 0; step < 2; step++ ) {
					await slider.prev.click();
					current = ( ( current - 2 + count ) % count ) + 1;
					await expectEdge();
				}
			}
		} );
	}

	for ( const width of [ 1280, 390 ] ) {
		test( `has its look at ${ width } px, with one row under the cases`, async ( {
			page,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			const { slider, first } = await open( page, 0, false, PATH );
			const { root, dots } = slider;
			const count = root.locator( '.gslider-before-after-count' );
			const frame = await first.frame.boundingBox();
			expect( frame.width / frame.height ).toBeCloseTo(
				width === 390 ? 1 : 16 / 9,
				1
			);
			const next = root.locator( '.swiper-slide' ).nth( 1 );
			await expect( next ).toHaveCSS( 'opacity', '0.55' );
			await expect(
				next.locator( '.gslider-before-after-label' ).first()
			).toHaveCSS( 'opacity', '0' );
			await expect( slider.next ).toHaveCSS( 'box-shadow', /inset/ );

			const [ text, active, dot, last, prev, arrow, slides ] =
				await Promise.all(
					[
						count,
						dots.nth( 0 ),
						dots.nth( 1 ),
						dots.nth( 3 ),
						slider.prev,
						slider.next,
						slider.track,
					].map( ( locator ) => locator.boundingBox() )
				);
			expect( [ active.width, active.height ] ).toEqual( [ 24, 10 ] );
			expect( [ dot.width, dot.height ] ).toEqual( [ 10, 10 ] );
			expect( [ arrow.width, arrow.height ] ).toEqual( [ 44, 44 ] );
			expect( text.x ).toBeCloseTo( slides.x, 0 );
			expect( text.x + text.width ).toBeLessThan( active.x );
			expect( last.x + last.width + 7 ).toBeLessThan( prev.x );
			expect( arrow.x + arrow.width ).toBeCloseTo(
				slides.x + slides.width,
				0
			);
			const middle = arrow.y + 22;
			for ( const box of [ text, active, dot ] ) {
				expect(
					Math.abs( box.y + box.height / 2 - middle )
				).toBeLessThanOrEqual( 1 );
			}
			expect( text.y ).toBeGreaterThan( slides.y + slides.height );

			// WordPress can print the stylesheet after the settings.
			await page.evaluate(
				() =>
					new Promise( ( resolve ) => {
						const sheet = document.getElementById(
							'gslider-blocks-before-after-style-css'
						);
						// Moved, it loads again.
						sheet.onload = resolve;
						document.body.append( sheet );
					} )
			);
			// The dots change their size in a transition.
			await root
				.locator( '> .swiper-pagination' )
				.evaluate( ( element ) =>
					Promise.all(
						element
							.getAnimations( { subtree: true } )
							.map( ( { finished } ) => finished )
					)
				);
			for ( const [ index, box ] of [ active, dot ].entries() ) {
				expect( await dots.nth( index ).boundingBox() ).toEqual( box );
			}

			// At the corner of its press area, not on the dot.
			await page.mouse.click( dot.x - 5, dot.y - 15 );
			await expect( count ).toHaveText( '02 / 04' );

			// More cases have no dots, and a single one has no controls.
			const blocks = page.locator( '.gslider-before-after-wrapper' );
			// With the content over the picture the edge is in the block too.
			const hero = await Promise.all(
				[ blocks.nth( 5 ), blocks.nth( 5 ).locator( '.swiper' ) ].map(
					( locator ) => locator.boundingBox()
				)
			);
			expect( hero[ 1 ].width ).toBeCloseTo( hero[ 0 ].width, 0 );

			await expect(
				blocks.nth( 3 ).locator( '.swiper-pagination' )
			).toBeHidden();
			const single = blocks.nth( 4 );
			await expect( single ).not.toHaveClass( /is-cases-carousel/ );
			await expect( single.locator( '.swiper-button-next' ) ).toHaveCount(
				0
			);
			expect(
				(
					await single
						.locator( '.gslider-before-after-frame' )
						.boundingBox()
				).width
			).toBeCloseTo( slides.width, 0 );
		} );
	}

	for ( const dir of [ 'ltr', 'rtl' ] ) {
		test( `leaves the picture to the divider, and the edge only to a swipe, ${ dir }`, async ( {
			page,
			browserName,
		} ) => {
			if ( dir === 'rtl' ) {
				await mirror( page );
			}
			const { slider, first } = await open( page, 0, false, PATH );
			first.isMirrored = dir === 'rtl';
			const before = await shown( slider );
			await first.drag( 20 );
			await page.mouse.click( ...( await first.point( 70, 60 ) ) );
			expect( await shown( slider ) ).toEqual( before );
			const values = await valuesOf( slider.root );
			expect( values[ 0 ] ).not.toBe( '50' );

			const box = await slider.track.boundingBox();
			await page.mouse.click(
				dir === 'rtl' ? box.x + 10 : box.x + box.width - 10,
				box.y + 100
			);
			await slider.settle();
			expect( await valuesOf( slider.root ) ).toEqual( values );
			expect( await shown( slider ) ).toEqual( before );

			// From its last link to the arrows, not to the case at the edge.
			await slider.press( slider.next );
			const link = slider.root.locator( '.swiper-slide-active a' );
			await link.focus();
			// Safari goes to links and buttons with Option and Tab only.
			const key = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
			await page.keyboard.press( key );
			await expect( slider.prev ).toBeFocused();
			await page.keyboard.press( `Shift+${ key }` );
			await expect( link ).toBeFocused();
			expect( await valuesOf( slider.root ) ).toEqual( values );

			// On a phone a finger often begins at the edge.
			const [ second ] = await shown( slider );
			const [ x, y ] = [
				dir === 'rtl' ? box.x + 10 : box.x + box.width - 10,
				( await slider.track.boundingBox() ).y + 100,
			];
			await page.mouse.move( x, y );
			await page.mouse.down();
			await page.mouse.move( dir === 'rtl' ? x + 300 : x - 300, y, {
				steps: 8,
			} );
			await page.mouse.up();
			await slider.settle();
			expect( second ).toMatch( /^2\*/ );
			expect( ( await shown( slider ) )[ 0 ] ).toMatch( /^3\*/ );
			expect( await valuesOf( slider.root ) ).toEqual( values );
		} );
	}

	test( 'never has an empty place beside the case while it moves', async ( {
		page,
	} ) => {
		const { slider } = await open( page, 2, false, PATH );
		const holes = await slider.root.evaluate( async ( root ) => {
			const { requestAnimationFrame } = root.ownerDocument.defaultView;
			const track = root.querySelector( '.swiper' );
			const slides = [ ...root.querySelectorAll( '.swiper-slide' ) ];
			const found = [];
			for ( let press = 0; press < 5; press++ ) {
				root.querySelector( '.swiper-button-next' ).click();
				const start = Date.now();
				let most = 0;
				while ( Date.now() - start < 700 ) {
					await new Promise( requestAnimationFrame );
					const { left, right } = track.getBoundingClientRect();
					const seen = slides
						.map( ( slide ) => slide.getBoundingClientRect() )
						.filter(
							( box ) =>
								box.right > left + 1 && box.left < right - 1
						);
					const empty =
						right -
						left -
						seen.reduce(
							( sum, box ) =>
								sum +
								Math.min( box.right, right ) -
								Math.max( box.left, left ),
							0
						);
					most = Math.max( most, empty );
				}
				found.push( Math.round( most ) );
			}
			return found;
		} );
		// Only the gaps: at most two of 12 px are in view, and a rounding.
		holes.forEach( ( hole ) => expect( hole ).toBeLessThanOrEqual( 26 ) );
	} );

	for ( const dir of [ 'ltr', 'rtl' ] ) {
		test( `goes on from where a swipe on the text ends, ${ dir }`, async ( {
			page,
		} ) => {
			const way = dir === 'rtl' ? 1 : -1;
			if ( dir === 'rtl' ) {
				await mirror( page );
			}
			const { slider } = await open( page, 0, false, PATH );
			await slider.press( slider.next );
			await slider.press( slider.next );
			const title = await slider.root
				.locator( '.swiper-slide-active .gslider-before-after-title' )
				.boundingBox();
			const x = title.x + title.width / 2 - way * 100;
			const y = title.y + title.height / 2;
			await page.mouse.move( x, y );
			await page.mouse.down();
			await page.mouse.move( x + way * 200, y, { steps: 8 } );
			const left = () =>
				slider.track.evaluate(
					( { swiper, ownerDocument } ) =>
						new Promise( ( done ) =>
							ownerDocument.defaultView.requestAnimationFrame(
								() =>
									done(
										[ ...swiper.slides ]
											.find( ( { textContent } ) =>
												textContent.includes(
													'Kitchen 4'
												)
											)
											.getBoundingClientRect().left
									)
							)
						)
				);
			const held = await left();
			// The last case is the one it goes to: the first moves behind it here.
			await page.mouse.up();
			const released = await left();
			const further = ( released - held ) * way;
			expect( further ).toBeGreaterThanOrEqual( -1 );
			expect( further ).toBeLessThan( 250 );
			await expect
				.poll( async () => ( await shown( slider ) )[ 0 ] )
				.toMatch( /^4\*/ );
		} );
	}
} );
