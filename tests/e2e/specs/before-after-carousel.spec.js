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
} ) => {
	const { slider, first, place } = await open( page );
	const slides = slider.root.locator( '.swiper-slide' );
	await expect( slides ).toHaveCount( 4 );
	await expect( slider.dots ).toHaveCount( 4 );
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
	await page.locator( 'dialog[open] button' ).last().focus();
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
