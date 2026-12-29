/**
 * A Before/After block in a slide of Flexi Content, and one that comes to the
 * page after it was loaded.
 */
const { test, expect, Slider } = require( '../slider' );

const open = async ( page, dir ) => {
	if ( dir ) {
		await page.route( '**/before-after-in-slider/', async ( route ) => {
			const response = await route.fetch();
			const html = await response.text();
			await route.fulfill( {
				response,
				body: html.replace( '<html ', `<html dir="${ dir }" ` ),
			} );
		} );
	}
	await page.goto( '/before-after-in-slider/' );
	const slider = await new Slider( page, 'flexi-content' ).ready();
	await slider.track.evaluate( ( track ) =>
		track.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
	return slider;
};

/**
 * The slide that fills the slider.
 *
 * @param {Object} slider The slider.
 * @return {Promise<Object>} Its locator, and a name that is its own.
 */
const current = async ( slider ) => {
	const index = await slider.track.evaluate( ( track ) => {
		const { left, width } = track.getBoundingClientRect();
		return [ ...track.querySelectorAll( '.swiper-slide' ) ].findIndex(
			( slide ) =>
				Math.abs( slide.getBoundingClientRect().left - left ) <
				width / 100
		);
	} );
	expect( index, 'one slide fills the slider' ).toBeGreaterThan( -1 );
	const slide = slider.track.locator( '.swiper-slide' ).nth( index );
	return {
		slide,
		name: await slide.evaluate( ( element ) => element.className ),
	};
};

/**
 * Where the divider of a slide stands.
 *
 * @param {Object} slide Locator of the slide.
 * @return {Promise<string>} Percent from the left, on every page.
 */
const placeOf = ( slide ) =>
	slide.getByRole( 'slider' ).evaluate( ( input ) => {
		const isMirrored =
			window.getComputedStyle( document.documentElement ).direction ===
			'rtl';
		return String( isMirrored ? 100 - input.value : input.value );
	} );

/**
 * Drags in the comparison and checks that the slide stands still all the way.
 *
 * @param {Object}  slider    The slider.
 * @param {number}  from      Start, as a part of the width of the frame.
 * @param {number}  to        End.
 * @param {number}  down      Height, as a part of the frame.
 * @param {boolean} hasFinger Whether a finger drags.
 */
const drag = async ( slider, from, to, down, hasFinger ) => {
	const { page } = slider;
	const { slide } = await current( slider );
	const frame = slide.locator( '.gslider-before-after-frame' );
	const box = await frame.boundingBox();
	await slider.track.evaluate( ( track ) => {
		const wrapper = track.querySelector( '.swiper-wrapper' );
		const read = () => wrapper.getBoundingClientRect().left;
		const start = read();
		window.slideMoved = 0;
		// One watcher at a time: an older one has another start.
		window.cancelAnimationFrame( window.slideWatch );
		const watch = () => {
			window.slideMoved = Math.max(
				window.slideMoved,
				Math.abs( read() - start )
			);
			window.slideWatch = window.requestAnimationFrame( watch );
		};
		watch();
	} );
	const path = Array.from( { length: 9 }, ( _, step ) => [
		box.x + box.width * ( from + ( ( to - from ) * step ) / 8 ),
		box.y + box.height * down,
	] );
	if ( hasFinger ) {
		await slider.dragFinger( path );
	} else {
		await page.mouse.move( ...path[ 0 ] );
		await page.mouse.down();
		for ( const point of path ) {
			await page.mouse.move( ...point );
		}
		await page.mouse.up();
	}
	await slider.settle();
	expect( await page.evaluate( () => window.slideMoved ) ).toBeLessThan( 1 );
};

/**
 * Drags the handle and the picture of the comparison in view.
 *
 * @param {Object}  slider    The slider.
 * @param {boolean} hasFinger Whether a finger drags.
 */
const checkDrags = async ( slider, hasFinger ) => {
	const { name, slide } = await current( slider );
	expect( await placeOf( slide ) ).toBe( '50' );

	// The handle, at half the height.
	await drag( slider, 0.5, 0.2, 0.5, hasFinger );
	await expect.poll( () => placeOf( slide ) ).toBe( '20' );

	// The picture, far enough to change the slide.
	await drag( slider, 0.9, 0.3, 0.2, hasFinger );
	await expect.poll( () => placeOf( slide ) ).toBe( '30' );
	await drag( slider, 0.1, 0.7, 0.2, hasFinger );
	await expect.poll( () => placeOf( slide ) ).toBe( '70' );
	expect( ( await current( slider ) ).name ).toBe( name );
};

for ( const dir of [ '', 'rtl' ] ) {
	test( `a drag moves the divider and not the slide ${ dir }`, async ( {
		page,
	} ) => {
		const slider = await open( page, dir );
		const first = await current( slider );
		await checkDrags( slider );

		// The arrows still change the slide, and the next one works as well.
		await slider.next.click();
		await expect
			.poll( async () => {
				await slider.settle();
				return ( await current( slider ) ).name;
			} )
			.not.toBe( first.name );
		await checkDrags( slider );
		// Each comparison keeps its own place.
		await slider.prev.click();
		await slider.settle();
		await expect
			.poll( async () => ( await current( slider ) ).name )
			.toBe( first.name );
		expect( await placeOf( ( await current( slider ) ).slide ) ).toBe(
			'70'
		);
	} );
}

test( 'the arrow keys on the divider do not change the slide', async ( {
	page,
} ) => {
	const slider = await open( page );
	const { slide, name } = await current( slider );
	const input = slide.getByRole( 'slider' );
	await input.focus();
	for ( const [ key, value ] of [
		[ 'ArrowRight', '51' ],
		[ 'ArrowRight', '52' ],
		[ 'ArrowLeft', '51' ],
		[ 'ArrowUp', '52' ],
		[ 'ArrowDown', '51' ],
	] ) {
		await page.keyboard.press( key );
		await expect( input ).toHaveValue( value );
	}
	await slider.settle();
	expect( ( await current( slider ) ).name ).toBe( name );

	// The keyboard setting of the slider is on: without the focus in the
	// comparison the same key changes the slide.
	await input.blur();
	await page.keyboard.press( 'ArrowRight' );
	await expect
		.poll( async () => {
			await slider.settle();
			return ( await current( slider ) ).name;
		} )
		.not.toBe( name );
} );

test( 'a comparison in a Details block of a slide works once it is open', async ( {
	page,
} ) => {
	const slider = await open( page );
	await slider.prev.click();
	await expect
		.poll( async () => {
			await slider.settle();
			return ( await current( slider ) ).slide
				.locator( 'details' )
				.count();
		} )
		.toBe( 1 );
	const { slide } = await current( slider );
	await slide.locator( 'summary' ).click();
	const frame = slide.locator( '.gslider-before-after-frame' );
	await expect( frame ).toBeVisible();
	// The slider makes room: nothing of the frame is cut off.
	await expect
		.poll( async () => {
			const box = await frame.boundingBox();
			const track = await slider.track.boundingBox();
			return (
				box.height > 100 &&
				box.y + box.height <= track.y + track.height + 1
			);
		} )
		.toBe( true );
	await frame.scrollIntoViewIfNeeded();
	await checkDrags( slider );
} );

test.describe( 'with a finger', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	for ( const dir of [ '', 'rtl' ] ) {
		test( `a drag moves the divider and not the slide ${ dir }`, async ( {
			page,
			browserName,
		} ) => {
			test.skip( browserName !== 'chromium', 'No finger can be sent.' );
			await checkDrags( await open( page, dir ), true );
		} );
	}
} );

test( 'a comparison that comes later works', async ( { page } ) => {
	await open( page );
	// As a tab does that loads its content: the markup alone, without scripts.
	await page.evaluate( () => {
		const html = [
			...document.querySelectorAll( '.gslider-before-after-wrapper' ),
		].find( ( wrapper ) => ! wrapper.closest( 'details' ) ).outerHTML;
		const tab = document.createElement( 'section' );
		tab.id = 'late';
		tab.innerHTML = html;
		document.querySelector( '.gslider-flexi-content-wrapper' ).after( tab );
	} );
	const frame = page.locator( '#late .gslider-before-after-frame' );
	await frame.evaluate( ( element ) =>
		element.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
	const box = await frame.boundingBox();
	await page.mouse.click( box.x + box.width * 0.25, box.y + 20 );
	await expect( frame.getByRole( 'slider' ) ).toHaveValue( '25' );
} );

/**
 * Opens a page with one slider and returns what the tests below read.
 *
 * @param {Object}  page       Page of the browser.
 * @param {string}  path       Its address.
 * @param {boolean} [isUpDown] Whether the dividers go up and down.
 * @return {Promise<Object>} The slider, and functions that ask it.
 */
const openOther = async ( page, path, isUpDown ) => {
	if ( isUpDown ) {
		await page.route( `**${ path }`, async ( route ) => {
			const response = await route.fetch();
			const html = await response.text();
			// The classes that the setting gives the block.
			await route.fulfill( {
				response,
				body: html.replaceAll(
					'gslider-before-after-wrapper',
					'is-vertical-desktop is-vertical-tablet is-vertical-mobile gslider-before-after-wrapper'
				),
			} );
		} );
	}
	await page.goto( path );
	const slider = await new Slider( page, 'flexi-content' ).ready();
	const { track } = slider;
	await track.evaluate( ( element ) =>
		element.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
	const active = track.locator( '.swiper-slide-active' );
	return {
		slider,
		/** Number of the slide in view. */
		index: () => track.evaluate( ( { swiper } ) => swiper.realIndex ),
		autoplay: () =>
			track.evaluate( ( { swiper: { autoplay } } ) => ( {
				running: autoplay.running,
				paused: autoplay.paused,
			} ) ),
		/** Values of all comparisons, in the order of the slides. */
		values: () =>
			track.evaluate( ( element ) =>
				[ ...element.querySelectorAll( '.swiper-slide' ) ]
					.sort(
						( a, b ) =>
							a.dataset.swiperSlideIndex -
							b.dataset.swiperSlideIndex
					)
					.map( ( slide ) => slide.querySelector( 'input' ).value )
			),
		/** A point of the comparison in view, from parts of its size. */
		pointIn: async () => {
			const box = await active
				.locator( '.gslider-before-after-frame' )
				.boundingBox();
			return ( x, y ) => [
				box.x + box.width * x,
				box.y + box.height * y,
			];
		},
	};
};

test( 'with Fade a press moves the divider of the slide in view', async ( {
	page,
} ) => {
	const { slider, index, values, pointIn } = await openOther(
		page,
		'/before-after-in-fade/'
	);
	const expected = [ '50', '50', '50' ];
	// The first slide lies under the two others, the second one under the last.
	for ( const shown of [ 0, 1 ] ) {
		await expect.poll( index ).toBe( shown );
		const at = await pointIn();
		await page.mouse.move( ...at( 0.5, 0.5 ) );
		await page.mouse.down();
		await page.mouse.move( ...at( 0.3, 0.5 ), { steps: 5 } );
		await page.mouse.up();
		expected[ shown ] = '30';
		await expect.poll( values ).toEqual( expected );
		expect( await index() ).toBe( shown );
		if ( ! shown ) {
			await slider.next.click();
		}
	}
	expect( expected ).toEqual( [ '30', '30', '50' ] );
} );

test( 'the autoplay waits for a drag and goes on after it', async ( {
	page,
} ) => {
	const { slider, index, autoplay, pointIn } = await openOther(
		page,
		'/before-after-in-vertical/'
	);
	const start = await index();
	await expect.poll( index, { intervals: [ 50 ] } ).not.toBe( start );
	await slider.settle();
	const at = await pointIn();
	await page.mouse.move( ...at( 0.5, 0.5 ) );
	await page.mouse.down();
	const shown = await index();
	// Longer than the two seconds.
	for ( let step = 0; step < 30; step++ ) {
		await page.mouse.move( ...at( step % 2 ? 0.3 : 0.7, 0.5 ) );
		await page.waitForTimeout( 120 );
		expect( await index() ).toBe( shown );
	}
	expect( await autoplay() ).toEqual( { running: true, paused: true } );
	await page.mouse.up();
	await expect.poll( index ).not.toBe( shown );
} );

test.describe( 'a swipe that the divider does not use', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	const dragTo = async ( { slider, pointIn }, from, to ) => {
		const at = await pointIn();
		await slider.dragFinger(
			Array.from( { length: 9 }, ( _, step ) =>
				at(
					from[ 0 ] + ( ( to[ 0 ] - from[ 0 ] ) * step ) / 8,
					from[ 1 ] + ( ( to[ 1 ] - from[ 1 ] ) * step ) / 8
				)
			)
		);
		await slider.settle();
	};

	test( 'a swipe up on the picture moves the slide, a drag sideways the divider', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const other = await openOther( page, '/before-after-in-vertical/' );
		const { slider, index, autoplay, values } = other;
		// As a visitor does who stops the slider: no press may start it again.
		await slider.track.evaluate( ( { swiper } ) => swiper.autoplay.stop() );
		await slider.settle();
		const shown = await index();
		const expected = [ '50', '50', '50' ];
		await dragTo( other, [ 0.8, 0.2 ], [ 0.3, 0.25 ] );
		expected[ shown ] = '30';
		await expect.poll( values ).toEqual( expected );
		expect( await index() ).toBe( shown );

		// The handle is for the divider alone, whichever way it goes.
		await dragTo( other, [ 0.3, 0.5 ], [ 0.6, 0.9 ] );
		expected[ shown ] = '60';
		await expect.poll( values ).toEqual( expected );
		expect( await index() ).toBe( shown );

		// More than half of the slider, so that a slow swipe counts too.
		await dragTo( other, [ 0.8, 0.95 ], [ 0.8, -0.3 ] );
		await expect.poll( index ).toBe( ( shown + 1 ) % 3 );
		expect( await values() ).toEqual( expected );
		expect( ( await autoplay() ).running ).toBe( false );
	} );

	for ( const [ name, path, end ] of [
		[ 'sideways', '/before-after-in-slider/', [ 0.02, 0.25 ] ],
		[ 'up and down', '/before-after-in-vertical/', [ 0.9, -0.95 ] ],
	] ) {
		test( `an up/down divider in a slider that goes ${ name }`, async ( {
			page,
			browserName,
		} ) => {
			test.skip( browserName !== 'chromium', 'No finger can be sent.' );
			const other = await openOther( page, path, true );
			const { slider, index } = other;
			await slider.track.evaluate( ( { swiper } ) =>
				swiper.autoplay.stop()
			);
			await slider.settle();
			const shown = await index();
			const input = slider.track
				.locator( '.swiper-slide-active' )
				.getByRole( 'slider' );
			await expect( input ).toHaveAttribute(
				'aria-orientation',
				'vertical'
			);

			await dragTo( other, [ 0.5, 0.5 ], [ 0.5, 0.25 ] );
			await expect( input ).toHaveValue( '25' );
			expect( await index() ).toBe( shown );

			await dragTo( other, [ 0.9, 0.3 ], end );
			await expect.poll( index ).toBe( ( shown + 1 ) % 3 );
		} );
	}
} );
