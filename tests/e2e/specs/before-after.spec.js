/**
 * The Before/After block on a page, used with a mouse, a finger and keys. The
 * pages come from tests/e2e/site/pages.mjs and seed.php.
 */
const { test, expect } = require( '../slider' );
const { Comparison } = require( '../comparison' );

const open = async ( page, slug = 'before-after' ) => {
	await page.goto( `/${ slug }/` );
	return new Comparison( page ).ready();
};

/**
 * Counts the pixels that clearly differ between two pictures of one size.
 *
 * @param {Object}   page     Playwright page.
 * @param {string[]} pictures Two PNG files in base64.
 * @return {Promise<number>} How many.
 */
const countChanges = ( page, ...pictures ) =>
	page.evaluate( async ( files ) => {
		const [ first, second ] = await Promise.all(
			files.map( async ( file ) => {
				const image = new window.Image();
				image.src = `data:image/png;base64,${ file }`;
				await image.decode();
				const canvas = document.createElement( 'canvas' );
				canvas.width = image.width;
				canvas.height = image.height;
				const context = canvas.getContext( '2d' );
				context.drawImage( image, 0, 0 );
				return context.getImageData( 0, 0, image.width, image.height )
					.data;
			} )
		);
		let count = 0;
		for ( let at = 0; at < first.length; at += 4 ) {
			const isChanged = [ 0, 1, 2 ].some(
				( tone ) =>
					Math.abs( first[ at + tone ] - second[ at + tone ] ) > 60
			);
			count += isChanged ? 1 : 0;
		}
		return count;
	}, pictures );

const scrolled = ( page ) => page.evaluate( () => window.scrollY );

// The `page` of the tests notices an error that is thrown, not one that is logged.
let logged = [];
test.beforeEach( ( { page } ) => {
	logged = [];
	page.on( 'console', ( message ) => {
		if ( message.type() === 'error' ) {
			logged.push( message.text() );
		}
	} );
} );
test.afterEach( () => {
	expect( logged, 'errors in the console' ).toEqual( [] );
} );

test( 'before-after: the handle follows the mouse and stops at both ends', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await comparison.expectAt( 50 );
	await comparison.drag( 30, 70, 105, -5, 40 );
	// The mouse is up: the divider stays where it was left.
	await page.mouse.move( ...( await comparison.point( 80 ) ) );
	await comparison.expectAt( 40 );
} );

test( 'before-after: all parts move at once in a theme with transitions for every element', async ( {
	page,
} ) => {
	const style = {
		content: `*, *::before, *::after, main img, main input {
			transition: all 10s;
		}`,
	};
	const comparison = await open( page );
	await page.addStyleTag( style );
	const { mouse } = page;
	await mouse.move( ...( await comparison.point( 50, 50 ) ) );
	await mouse.down();
	await mouse.move( ...( await comparison.point( 80, 50 ) ), { steps: 3 } );
	const [ divider, cut, handle ] = await comparison.root.evaluate(
		async ( root ) => {
			const next = () =>
				new Promise( ( done ) => window.requestAnimationFrame( done ) );
			await next();
			await next();
			const find = ( name ) =>
				root.querySelector( `.gslider-before-after-${ name }` );
			const frame = find( 'frame' );
			const { left, width } = find( 'handle' ).getBoundingClientRect();
			const box = frame.getBoundingClientRect();
			return [
				window
					.getComputedStyle( frame )
					.getPropertyValue( '--gslider-ba-position' ),
				// `inset(0 20% 0 0)`: what is cut off at the right.
				window
					.getComputedStyle( find( 'image.is-before' ) )
					.clipPath.split( ' ' )[ 1 ],
				( ( left + width / 2 - box.left ) / box.width ) * 100,
			].map( parseFloat );
		}
	);
	expect( divider ).toBeCloseTo( 80, 0 );
	expect( cut ).toBeCloseTo( 100 - divider, 1 );
	expect( handle ).toBeCloseTo( divider, 0 );
	await mouse.up();

	// The track of a fade, and the lens.
	for ( const [ slug, name ] of [
		[ 'fade', 'range' ],
		[ 'spotlight', 'lens' ],
	] ) {
		await page.goto( `/before-after-${ slug }/` );
		await page.addStyleTag( style );
		await expect(
			page.locator( `.gslider-before-after-${ name }` ).first()
		).toHaveCSS( 'transition-duration', '0s' );
	}
} );

test( 'before-after: a click on the picture moves the divider there', async ( {
	page,
} ) => {
	const comparison = await open( page );
	for ( const place of [ 25, 80 ] ) {
		await page.mouse.click( ...( await comparison.point( place ) ) );
		await comparison.expectAt( place );
	}
} );

test( 'before-after: the keys of a range input move the divider, not the page', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await comparison.input.focus();
	const top = await scrolled( page );
	for ( const [ key, value ] of [
		[ 'ArrowRight', 51 ],
		[ 'ArrowUp', 52 ],
		[ 'ArrowLeft', 51 ],
		[ 'ArrowDown', 50 ],
		[ 'PageUp', 60 ],
		[ 'PageDown', 50 ],
		[ 'Home', 0 ],
		[ 'ArrowLeft', 0 ],
		[ 'End', 100 ],
		[ 'ArrowRight', 100 ],
	] ) {
		await page.keyboard.press( key );
		await comparison.expectAt( value );
	}
	expect( await scrolled( page ) ).toBe( top );
} );

test( 'before-after: a block without a preset is a Slider with Classic', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await expect( comparison.root ).toHaveClass(
		/ is-preset-slider has-layout-classic /
	);
	await comparison.input.focus();
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( 51 );
} );

test( 'before-after: the control and the divider agree after the Back button', async ( {
	page,
} ) => {
	// The page is loaded again, not taken from the memory of the browser.
	await page.route( '**/before-after/', async ( route ) => {
		const response = await route.fetch();
		await route.fulfill( {
			response,
			headers: { ...response.headers(), 'cache-control': 'no-store' },
		} );
	} );
	const comparison = await open( page );
	await page.mouse.click( ...( await comparison.point( 80 ) ) );
	await comparison.expectAt( 80 );
	await page.goto( '/ready/' );
	await page.goBack();
	await comparison.ready();
	await comparison.expectAt( 50 );
	await comparison.input.focus();
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( 51 );
} );

test.describe( 'before-after on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a tap moves the divider', async ( { page } ) => {
		const comparison = await open( page );
		await page.touchscreen.tap( ...( await comparison.point( 25 ) ) );
		await comparison.expectAt( 25 );
	} );

	test( 'a swipe up scrolls the page and leaves the divider', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = await open( page, 'before-after-sticky' );
		// From the picture, and from the handle.
		for ( const start of [
			[ 80, 70 ],
			[ 50, 50 ],
		] ) {
			await comparison.show();
			const top = await scrolled( page );
			const [ x, y ] = await comparison.point( ...start );
			await comparison.swipe( [ x, y ], [ x, y - 220 ] );
			await expect
				.poll( () => scrolled( page ) )
				.toBeGreaterThan( top + 100 );
			await comparison.show();
			await comparison.expectAt( 50 );
		}
	} );

	test( 'a swipe sideways moves the divider, not the page', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = await open( page, 'before-after-sticky' );
		const place = () =>
			page.evaluate( () => [ window.scrollX, window.scrollY ] );
		const before = await place();
		// A finger seldom goes quite straight.
		await comparison.swipe(
			await comparison.point( 80, 20 ),
			await comparison.point( 30, 30 )
		);
		await comparison.expectAt( 30 );
		// The handle, from where it is now.
		await comparison.swipe(
			await comparison.point( 30, 50 ),
			await comparison.point( 70, 50 )
		);
		await comparison.expectAt( 70 );
		expect( await place() ).toEqual( before );
	} );

	test( 'in a row of cases the handle keeps the whole drag, and only there', async ( {
		page,
	} ) => {
		const actionOf = ( part ) =>
			page
				.locator( `.is-cases-grid .gslider-before-after-${ part }` )
				.first()
				.evaluate(
					( element ) =>
						window.getComputedStyle( element ).touchAction
				);
		await page.goto( '/before-after-grid-row/' );
		// With "pan-y" Safari on iOS scrolls the row in place of the divider.
		expect( await actionOf( 'handle' ) ).toBe( 'pinch-zoom' );
		await page.setViewportSize( { width: 820, height: 1180 } );
		expect( await actionOf( 'handle' ) ).toBe( 'auto' );
		expect( await actionOf( 'frame' ) ).toBe( 'pan-y pinch-zoom' );
	} );
} );

const openVertical = async ( page, index = 0 ) => {
	await page.goto( '/before-after-vertical/' );
	return new Comparison( page, index, true ).ready();
};

test( 'before-after: an up/down divider follows the mouse and the keys', async ( {
	page,
} ) => {
	const comparison = await openVertical( page );
	await comparison.expectAt( 50 );
	await expect( comparison.input ).toHaveAttribute(
		'aria-orientation',
		'vertical'
	);
	await comparison.drag( 30, 70, 105, -5, 40 );
	await page.mouse.click( ...( await comparison.point( 20, 75 ) ) );
	await comparison.expectAt( 75 );
	const top = await scrolled( page );
	for ( const [ key, value ] of [
		[ 'ArrowDown', 76 ],
		[ 'ArrowRight', 77 ],
		[ 'ArrowUp', 76 ],
		[ 'ArrowLeft', 75 ],
	] ) {
		await page.keyboard.press( key );
		await comparison.expectAt( value );
	}
	expect( await scrolled( page ) ).toBe( top );
} );

test( 'before-after: an up/down divider stays with the mouse while the wheel scrolls the page', async ( {
	page,
} ) => {
	const comparison = await openVertical( page );
	const { height } = await comparison.frame.boundingBox();
	const spot = await comparison.point( 50, 50 );
	const top = await scrolled( page );
	await page.mouse.move( ...spot );
	await page.mouse.down();
	await page.mouse.wheel( 0, Math.round( height / 5 ) );
	await expect
		.poll( () => scrolled( page ) )
		.toBe( top + Math.round( height / 5 ) );
	await page.mouse.move( spot[ 0 ] + 1, spot[ 1 ] );
	await comparison.expectAt( 70 );
	await page.mouse.up();
	await comparison.expectAt( 70 );
} );

test.describe( 'before-after up and down on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );
	test.beforeEach( ( { browserName } ) =>
		test.skip( browserName !== 'chromium', 'No finger can be sent.' )
	);

	test( 'a finger drags the middle of the handle, not the page', async ( {
		page,
	} ) => {
		const comparison = await openVertical( page );
		const top = await scrolled( page );
		let from = 50;
		for ( const to of [ 80, 30 ] ) {
			await comparison.swipe(
				await comparison.point( 50, from ),
				await comparison.point( 50, to )
			);
			await comparison.expectAt( to );
			expect( await scrolled( page ) ).toBe( top );
			from = to;
		}
	} );

	for ( const [ name, index, start ] of [
		[ 'from the picture', 0, [ 20, 80 ] ],
		[ 'from a handle that is only clicked', 1, [ 50, 50 ] ],
	] ) {
		test( `a swipe ${ name } scrolls the page`, async ( { page } ) => {
			const comparison = await openVertical( page, index );
			const top = await scrolled( page );
			const [ x, y ] = await comparison.point( ...start );
			await comparison.swipe( [ x, y ], [ x, y - 220 ] );
			await expect
				.poll( () => scrolled( page ) )
				.toBeGreaterThan( top + 100 );
			await comparison.show();
			await comparison.expectAt( 50 );
		} );
	}
} );

test( 'before-after: two on a page move on their own', async ( { page } ) => {
	const first = await open( page, 'before-after-two' );
	const second = new Comparison( page, 1 );
	await first.drag( 30 );
	await second.ready();
	await second.expectAt( 50 );
	await page.mouse.click( ...( await second.point( 80 ) ) );
	await second.expectAt( 80 );
	await first.show();
	await first.expectAt( 30 );
} );

for ( const [ slug, files ] of [
	[ 'before-after', [] ],
	[ 'before-after-cases', [] ],
	[ 'before-after-grid', [] ],
	[
		'before-after-carousel',
		[
			'carousel.js',
			'swiper-arrows.css',
			'swiper-bundle.min.css',
			'swiper-bundle.min.js',
		],
	],
] ) {
	test( `${ slug }: ${
		files.length ? 'loads the slider once' : 'loads no slider'
	}`, async ( { page } ) => {
		const requests = [];
		page.on( 'request', ( request ) =>
			requests.push( new URL( request.url() ).pathname )
		);
		await page.goto( `/${ slug }/` );
		// The block itself does load its script.
		expect( requests.join() ).toContain( '/before-after/view.js' );
		expect(
			requests
				.filter( ( name ) => /swiper|carousel\.js/.test( name ) )
				.map( ( name ) => name.split( '/' ).pop() )
				.sort()
		).toEqual( files );
	} );
}

/**
 * The cases of one block on the page "before-after-cases".
 *
 * @param {Object} page  Playwright page.
 * @param {number} index Which block, in the order of the page.
 * @return {Promise<Object>} The block and its cases.
 */
const openCases = async ( page, index = 0 ) => {
	if ( ! page.url().includes( 'before-after-cases' ) ) {
		await page.goto( '/before-after-cases/' );
	}
	const block = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	// The first block has three cases, the others two.
	const before = index && 1 + index * 2;
	const cases = Array.from(
		{ length: index ? 2 : 3 },
		( _, place ) =>
			new Comparison(
				page,
				before + place,
				false,
				'.gslider-before-after-case'
			)
	);
	await block.scrollIntoViewIfNeeded();
	return { block, cases };
};

test( 'before-after: several cases are a list, and each control has its own name', async ( {
	page,
} ) => {
	const { block, cases } = await openCases( page );
	await expect( block.getByRole( 'listitem' ) ).toHaveCount( 3 );
	for ( const [ index, name ] of [
		'Kitchen',
		'case 2 of 3',
		'case 3 of 3',
	].entries() ) {
		await expect( cases[ index ].input ).toHaveAccessibleName(
			`Compare before and after, ${ name }`
		);
	}
	const gap = ( list ) =>
		list
			.locator( '.gslider-before-after-cases' )
			.evaluate(
				( element ) => window.getComputedStyle( element ).rowGap
			);
	const set = ( await openCases( page, 1 ) ).block;
	for ( const [ width, ...gaps ] of [
		[ 1280, '32px', '60px' ],
		[ 820, '24px', '60px' ],
		[ 390, '24px', '10px' ],
	] ) {
		await page.setViewportSize( { width, height: 800 } );
		expect( [ await gap( block ), await gap( set ) ] ).toEqual( gaps );
	}
} );

for ( const direction of [ 'ltr', 'rtl' ] ) {
	test( `before-after: each case moves alone: ${ direction }`, async ( {
		page,
	} ) => {
		const { block, cases } = await openCases( page );
		await block.evaluate( ( root, dir ) => {
			root.parentElement.dir = dir;
		}, direction );
		const [ first, second, third ] = cases;
		cases.forEach( ( one ) => {
			one.isMirrored = direction === 'rtl';
		} );
		await second.ready();
		await second.drag( 30 );
		const moved = direction === 'rtl' ? 70 : 30;
		await third.ready();
		await third.input.focus();
		await page.keyboard.press( 'ArrowRight' );
		await page.keyboard.press( 'ArrowRight' );
		await third.expectAt( direction === 'rtl' ? 48 : 52 );
		await second.show();
		await second.expectAt( moved );
		await first.ready();
		await first.expectAt( 50 );
	} );
}

/**
 * Where the cases of a grid stand, and what is in them, in whole px.
 *
 * @param {Object} page  Playwright page.
 * @param {number} index Which block of the page "before-after-grid".
 * @return {Promise<Object[]>} The cells, in the order of the markup.
 */
const cellsOf = ( page, index ) =>
	page
		.locator( '.gslider-before-after-wrapper' )
		.nth( index )
		.locator( '.gslider-before-after-case' )
		.evaluateAll( ( cells ) => {
			const boxOf = ( element ) => {
				const box = element?.getBoundingClientRect();
				return (
					box && {
						left: Math.round( box.left ),
						top: Math.round( box.top ),
						width: Math.round( box.width ),
						bottom: Math.round( box.bottom ),
					}
				);
			};
			return cells.map( ( cell ) => ( {
				...boxOf( cell ),
				frame: boxOf(
					cell.querySelector( '.gslider-before-after-frame' )
				),
				button: boxOf(
					cell.querySelector( '.gslider-before-after-button' )
				),
			} ) );
		} );
const different = ( cells, key ) =>
	new Set( cells.map( ( cell ) => cell[ key ] ) ).size;

test( 'before-after: a grid has its columns on each device, and one height for each row', async ( {
	page,
} ) => {
	await page.goto( '/before-after-grid/' );
	for ( const [ width, columns, set ] of [
		[ 1280, 3, 6 ],
		[ 820, 2, 4 ],
		[ 390, 1, 2 ],
	] ) {
		await page.setViewportSize( { width, height: 900 } );
		const cells = await cellsOf( page, 0 );
		expect( cells ).toHaveLength( 7 );
		// The last row too, which is not full.
		expect( different( cells, 'left' ), `at ${ width }` ).toBe( columns );
		expect( different( cells, 'width' ) ).toBe( 1 );
		expect( cells.at( -1 ).left ).toBe( cells[ 0 ].left );
		for ( let from = 0; from < cells.length; from += columns ) {
			const row = cells.slice( from, from + columns );
			expect( different( row, 'top' ) ).toBe( 1 );
			expect( different( row, 'bottom' ) ).toBe( 1 );
			// 16px is the padding of the card.
			row.filter( ( { button } ) => button ).forEach( ( cell ) =>
				expect(
					Math.abs( cell.bottom - 16 - cell.button.bottom )
				).toBeLessThanOrEqual( 1 )
			);
		}
		expect( different( await cellsOf( page, 1 ), 'left' ) ).toBe( set );
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= window.innerWidth
			)
		).toBe( true );
	}
} );

for ( const [ index, name ] of [
	[ 4, 'switch' ],
	[ 5, 'reveal' ],
] ) {
	test( `before-after: the button of a preset is under a small picture: ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 1280, height: 900 } );
		await page.goto( '/before-after-grid/' );
		const block = page
			.locator( '.gslider-before-after-wrapper' )
			.nth( index );
		await block.scrollIntoViewIfNeeded();
		const box = ( part ) =>
			block
				.locator( `.gslider-before-after-${ part }` )
				.first()
				.boundingBox();
		const [ frame, button, caption ] = [
			await box( 'frame' ),
			await box( name ),
			await box( 'caption' ),
		];
		expect( frame.width ).toBeLessThan( 220 );
		expect( button.y ).toBeGreaterThan( frame.y + frame.height );
		expect( button.y + button.height ).toBeLessThanOrEqual( caption.y );
		expect( button.x ).toBeCloseTo( frame.x, 0 );
		expect( button.width ).toBeCloseTo( frame.width, 0 );
		// Each word in one line.
		expect( button.height ).toBeLessThan( 60 );
	} );
}

test( 'before-after: a grid beside a word in a row has the rest of the width', async ( {
	page,
} ) => {
	await page.goto( '/before-after-grid/' );
	const [ row, block, word ] = await page
		.locator( '.gslider-before-after-wrapper' )
		.nth( 1 )
		.evaluate( ( wrapper ) => {
			const group = document.createElement( 'div' );
			group.style.display = 'flex';
			const text = document.createElement( 'p' );
			text.textContent = 'Beside';
			wrapper.before( group );
			group.append( text, wrapper );
			return [ group, wrapper, text ].map(
				( element ) => element.getBoundingClientRect().width
			);
		} );
	expect( word ).toBeGreaterThan( 0 );
	expect( block ).toBeCloseTo( row - word, 0 );
} );

test( 'before-after: over the picture, each picture of a row fills its cell', async ( {
	page,
} ) => {
	await page.goto( '/before-after-grid/' );
	const expectFilled = async () => {
		const cells = await cellsOf( page, 3 );
		const [ first, second, third, withoutText ] = cells;
		expect( first.bottom ).toBe( second.bottom );
		if ( third.top === withoutText.top ) {
			expect( third.bottom ).toBe( withoutText.bottom );
		}
		cells.forEach( ( { frame, ...cell } ) =>
			expect( frame ).toEqual( {
				left: cell.left,
				top: cell.top,
				width: cell.width,
				bottom: cell.bottom,
			} )
		);
		return second.bottom - second.top;
	};
	// With the longest text in the row.
	expect( await expectFilled() ).toBeGreaterThan( 480 );

	const square = new Comparison(
		page,
		17,
		false,
		'.gslider-before-after-case'
	);
	await square.ready();
	// So wide that the square picture is higher than that.
	const block = page.locator( '.gslider-before-after-wrapper' ).nth( 3 );
	await block.evaluate( ( { style } ) => {
		style.cssText +=
			'; width: 1200px; max-width: none; margin-inline: calc(50% - 600px) !important; --gslider-ba-columns: 2';
	} );
	expect( await expectFilled() ).toBeGreaterThan( 500 );
	const image = block.locator( '.is-after.gslider-before-after-image' );
	expect( ( await image.first().boundingBox() ).height ).toBeGreaterThan(
		500
	);
} );

for ( const direction of [ 'ltr', 'rtl' ] ) {
	test( `before-after: each case of a grid moves alone: ${ direction }`, async ( {
		page,
	} ) => {
		await page.goto( '/before-after-grid/' );
		const isMirrored = direction === 'rtl';
		await page
			.locator( '.gslider-before-after-wrapper' )
			.first()
			.evaluate( ( root, dir ) => {
				root.parentElement.dir = dir;
			}, direction );
		const cells = await cellsOf( page, 0 );
		expect( cells[ 0 ].left > cells[ 1 ].left ).toBe( isMirrored );
		expect( cells[ 0 ].top ).toBe( cells[ 1 ].top );

		const block = page.locator( '.gslider-before-after-wrapper' ).first();
		const values = () =>
			block
				.locator( '.gslider-before-after-range' )
				.evaluateAll( ( inputs ) =>
					inputs.map( ( { value } ) => Number( value ) )
				);
		const second = await new Comparison(
			page,
			1,
			false,
			'.gslider-before-after-case'
		).ready();
		const { x, y, width, height } = await second.handle.boundingBox();
		await page.mouse.move( x + width / 2, y + height / 2 );
		await page.mouse.down();
		await page.mouse.move( ...( await second.point( 30, 50 ) ), {
			steps: 6,
		} );
		await page.mouse.up();
		const [ before, moved, ...others ] = await values();
		// One px of so small a picture is more than half a percent.
		expect(
			Math.abs( moved - ( isMirrored ? 70 : 30 ) )
		).toBeLessThanOrEqual( 1 );
		expect( [ before, ...others ] ).toEqual( Array( 6 ).fill( 50 ) );

		await block.getByRole( 'slider' ).nth( 4 ).focus();
		await page.keyboard.press( 'ArrowRight' );
		expect( await values() ).toEqual( [
			50,
			moved,
			50,
			50,
			isMirrored ? 49 : 51,
			50,
			50,
		] );
	} );
}

test( 'before-after: in a cell of 100 px the handle and the button are apart', async ( {
	page,
} ) => {
	await page.goto( '/before-after-grid/' );
	const block = page.locator( '.gslider-before-after-wrapper' ).nth( 1 );
	const [ frame, handle, button ] = await Promise.all(
		[ 'frame', 'handle', 'expand' ].map( ( name ) =>
			block
				.locator( `.gslider-before-after-${ name }` )
				.first()
				.boundingBox()
		)
	);
	expect( frame.width ).toBeLessThan( 110 );
	expect( button.width ).toBeGreaterThanOrEqual( 24 );
	expect( button.height ).toBeGreaterThanOrEqual( 24 );
	// Two circles.
	expect(
		Math.hypot(
			button.x + button.width / 2 - handle.x - handle.width / 2,
			button.y + button.height / 2 - handle.y - handle.height / 2
		)
	).toBeGreaterThan( ( button.width + handle.width ) / 2 );
} );

/**
 * The row of buttons on the page "before-after-filter".
 *
 * @param {Object} page Playwright page.
 * @return {Promise<Object>} The block, its row and what shows.
 */
const openFilter = async ( page ) => {
	await page.goto( '/before-after-filter/' );
	const block = page.locator( '.gslider-before-after-wrapper' );
	const row = block.getByRole( 'group', {
		name: 'Filter cases by category',
	} );
	return {
		block,
		row,
		// By role: what a screen reader still finds.
		titles: () => block.getByRole( 'heading' ).allTextContents(),
		pressed: () =>
			row
				.locator( '[aria-pressed="true"]' )
				.evaluateAll( ( all ) =>
					all.map( ( one ) => one.getAttribute( 'aria-label' ) )
				),
		status: block.getByRole( 'status' ),
	};
};

const ALL_TITLES = [
	'Beach',
	'Hall',
	'Harbor',
	'Pier',
	'Attic',
	'Garden',
	'Square',
];

test( 'before-after: the buttons over a grid show the cases of one category', async ( {
	page,
} ) => {
	const { block, row, titles, pressed, status } = await openFilter( page );
	await expect( row.getByRole( 'button' ) ).toHaveText( [
		'All7',
		'Coast3',
		'Old Town3',
		'Green & wild1',
	] );
	expect( await titles() ).toEqual( ALL_TITLES );
	expect( await pressed() ).toEqual( [ 'All, 7 cases' ] );
	await expect( status ).toHaveText( '' );

	// With the keys. The row is before the cases.
	await row.getByRole( 'button' ).first().focus();
	await page.keyboard.press( 'Tab' );
	await page.keyboard.press( 'Enter' );
	expect( await pressed() ).toEqual( [ 'Coast, 3 cases' ] );
	expect( await titles() ).toEqual( [ 'Beach', 'Harbor', 'Pier' ] );
	await expect( block.getByRole( 'slider' ) ).toHaveCount( 3 );
	await expect( block.getByRole( 'listitem' ) ).toHaveCount( 3 );
	await expect( status ).toHaveText( '3 of 7 cases shown' );
	const button = row.getByRole( 'button', { name: 'Coast, 3 cases' } );
	await expect( button ).toBeFocused();
	expect(
		await button.evaluate( ( element ) => {
			const style = window.getComputedStyle( element );
			return [ style.outlineStyle, style.textDecorationLine ];
		} )
	).toEqual( [ 'solid', 'underline' ] );
	// The shown ones stand together.
	const cells = ( await cellsOf( page, 0 ) ).filter( ( { width } ) => width );
	expect( different( cells, 'top' ) ).toBe( 1 );
	expect( different( cells, 'left' ) ).toBe( 3 );

	await page.keyboard.press( 'Tab' );
	await page.keyboard.press( 'Tab' );
	await page.keyboard.press( 'Space' );
	expect( await titles() ).toEqual( [ 'Garden' ] );
	await expect( status ).toHaveText( '1 of 7 cases shown' );

	await row.getByRole( 'button', { name: 'All, 7 cases' } ).click();
	expect( await titles() ).toEqual( ALL_TITLES );
	await expect( status ).toHaveText( '7 of 7 cases shown' );
} );

for ( const width of [ 1280, 390 ] ) {
	test( `before-after: the buttons of the categories have room and start at the side people read from: ${ width }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { block, row } = await openFilter( page );
		const boxes = () =>
			row
				.locator( 'button' )
				.evaluateAll( ( all ) =>
					all.map( ( one ) => one.getBoundingClientRect().toJSON() )
				);
		const frame = await row.boundingBox();
		const [ first, second ] = await boxes();
		expect( Math.abs( first.left - frame.x ) ).toBeLessThan( 1 );
		expect( second.left ).toBeGreaterThan( first.right );
		( await boxes() ).forEach( ( box ) => {
			expect( Math.min( box.width, box.height ) ).toBeGreaterThanOrEqual(
				24
			);
			expect( box.right ).toBeLessThanOrEqual( width );
		} );

		// A theme neither widens a button nor moves the one with the focus.
		const button = row.locator( 'button' ).first();
		await button.focus();
		const own = await boxes();
		// Nor does it color one that is not hovered.
		await page.addStyleTag( {
			content: `${ STRICT_THEME } button:not(:hover):not(:active):not(.has-background) { background: #28303d; color: #d1e4dd; }`,
		} );
		expect( await boxes() ).toEqual( own );
		const [ light, dark ] = [ 'rgb(255, 255, 255)', 'rgb(17, 28, 45)' ];
		await expect( button ).toHaveCSS( 'background-color', dark );
		await expect( button ).toHaveCSS( 'color', light );
		const other = row.locator( 'button' ).nth( 1 );
		await expect( other ).toHaveCSS( 'background-color', light );
		await expect( other ).toHaveCSS( 'color', dark );
		await expect( button ).toHaveCSS( 'text-shadow', 'none' );

		await block.evaluate( ( root ) => {
			root.parentElement.dir = 'rtl';
		} );
		const [ all, next ] = await boxes();
		expect( Math.abs( all.right - frame.x - frame.width ) ).toBeLessThan(
			1
		);
		expect( next.right ).toBeLessThan( all.left );

		// A setting wins, also where the stylesheet comes after it.
		await block.evaluate( ( element ) => {
			const id = element.className.match(
				/gslider-before-after-(?!wrapper)[\w-]+/
			)[ 0 ];
			const style = document.createElement( 'style' );
			style.textContent = `.${ id }.gslider-before-after-wrapper .gslider-before-after-filter { justify-content: center; }`;
			const sheet = document.getElementById(
				'gslider-blocks-before-after-style-css'
			);
			return new Promise( ( resolve ) => {
				// Moved, it loads again.
				sheet.onload = resolve;
				document.body.append( style, sheet );
			} );
		} );
		await expect( row ).toHaveCSS( 'justify-content', 'center' );
	} );
}

test.describe( 'before-after: a grid with categories, without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'has every case and no buttons', async ( { page } ) => {
		await page.goto( '/before-after-filter/' );
		await expect(
			page.locator( '.gslider-before-after-filter' )
		).toBeHidden();
		await expect( page.getByRole( 'slider' ) ).toHaveCount( 7 );
	} );
} );

/**
 * A block of the page "before-after-grid-row".
 *
 * @param {Object} page      Playwright page.
 * @param {number} index     Which block.
 * @param {string} direction `ltr` or `rtl`, for the element around it.
 * @return {Promise<Object>} The block, its list, its dots and where the list is.
 */
const openRow = async ( page, index = 0, direction = 'ltr' ) => {
	await page.goto( '/before-after-grid-row/' );
	const block = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	await block.evaluate( ( root, dir ) => {
		root.parentElement.dir = dir;
	}, direction );
	await block.scrollIntoViewIfNeeded();
	return {
		block,
		list: block.locator( '.gslider-before-after-cases' ),
		dots: block.locator( '.gslider-before-after-row-dot' ),
		/** Which case is at the start of the row, from 0. -1 between two. */
		first: () =>
			block.evaluate( ( root ) => {
				const list = root.querySelector(
					'.gslider-before-after-cases'
				);
				const side =
					window.getComputedStyle( list ).direction === 'rtl'
						? 'right'
						: 'left';
				const start = list.getBoundingClientRect()[ side ];
				return [ ...list.children ]
					.filter( ( { hidden } ) => ! hidden )
					.findIndex(
						( element ) =>
							Math.abs(
								element.getBoundingClientRect()[ side ] - start
							) < 2
					);
			} ),
		scrolled: () =>
			block
				.locator( '.gslider-before-after-cases' )
				.evaluate( ( { scrollLeft } ) => Math.abs( scrollLeft ) ),
	};
};

/**
 * What the script reads: `handle` where a finger drags the handle only.
 *
 * @param {Object} block Locator of the block.
 */
const dragArea = ( block ) =>
	block
		.locator( '.gslider-before-after-frame' )
		.first()
		.evaluate( ( frame ) =>
			window
				.getComputedStyle( frame )
				.getPropertyValue( '--gslider-ba-drag' )
		);
const isPageAsWide = ( page ) =>
	page.evaluate( () => {
		window.scrollBy( { left: 50, behavior: 'instant' } );
		return window.scrollX === 0;
	} );

for ( const [ width, columns ] of [
	[ 1280, 3 ],
	[ 820, 2 ],
] ) {
	test( `before-after: a row on phones is a grid on a wide screen: ${ width }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { block, dots } = await openRow( page );
		const cells = await cellsOf( page, 0 );
		expect( different( cells, 'left' ) ).toBe( columns );
		expect( different( cells, 'width' ) ).toBe( 1 );
		await expect( dots.first() ).toBeHidden();
		// The picture belongs to the divider.
		expect( await dragArea( block ) ).toBe( '' );
	} );
}

for ( const direction of [ 'ltr', 'rtl' ] ) {
	test.describe( `before-after: a grid as a row on a phone: ${ direction }`, () => {
		test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );
		const isMirrored = direction === 'rtl';

		test( 'the dots and the keys reach every case', async ( { page } ) => {
			const { block, list, dots, first } = await openRow(
				page,
				0,
				direction
			);
			const [ one, two ] = await cellsOf( page, 0 );
			const row = await list.boundingBox();
			// The edge of the next case shows.
			expect( Math.round( row.width - one.width ) ).toBe( 36 );
			expect( two.top ).toBe( one.top );
			expect( two.left > one.left ).toBe( ! isMirrored );
			expect( await isPageAsWide( page ) ).toBe( true );

			await expect( dots ).toHaveCount( 3 );
			const boxes = await dots.evaluateAll( ( all ) =>
				all.map( ( dot ) => dot.getBoundingClientRect().toJSON() )
			);
			boxes.forEach( ( box ) => {
				expect( box.width ).toBeGreaterThanOrEqual( 24 );
				expect( box.height ).toBeGreaterThanOrEqual( 44 );
			} );
			expect( boxes[ 1 ].left > boxes[ 0 ].left ).toBe( ! isMirrored );
			expect( boxes[ 0 ].width ).toBeGreaterThan( boxes[ 1 ].width );

			const current = block.locator(
				'.gslider-before-after-row-dot[aria-current]'
			);
			await block
				.getByRole( 'button', { name: 'Show case 3 of 3' } )
				.click();
			// The last one stands at the end of the row.
			await expect( current ).toHaveAccessibleName( 'Show case 3 of 3' );
			await expect
				.poll( async () => {
					const cells = await cellsOf( page, 0 );
					return Math.abs(
						isMirrored
							? cells[ 2 ].left - row.x
							: cells[ 2 ].left +
									cells[ 2 ].width -
									row.x -
									row.width
					);
				} )
				.toBeLessThanOrEqual( 1 );
			await dots.nth( 1 ).click();
			await expect.poll( first ).toBe( 1 );
			await expect( current ).toHaveAccessibleName( 'Show case 2 of 3' );
			await dots.first().click();
			await expect.poll( first ).toBe( 0 );

			// Tab goes through the case, and then to the next one. WebKit goes
			// past links and buttons.
			const next = block.getByRole( 'slider' ).nth( 1 );
			await block.getByRole( 'slider' ).first().focus();
			await expect( async () => {
				await page.keyboard.press( 'Tab' );
				await expect( next ).toBeFocused( { timeout: 100 } );
			} ).toPass( { timeout: 5000 } );
			await expect.poll( first ).toBe( 1 );
		} );

		test( 'a swipe on the picture moves the row, and the handle moves the divider', async ( {
			page,
			browserName,
		} ) => {
			test.skip( browserName !== 'chromium', 'No finger can be sent.' );
			const {
				block,
				first,
				scrolled: rowScrolled,
			} = await openRow( page, 0, direction );
			const comparison = new Comparison(
				page,
				0,
				false,
				'.gslider-before-after-case'
			);
			comparison.isMirrored = isMirrored;
			await comparison.ready();

			// The script knows it before the browser takes the swipe.
			expect( await dragArea( block ) ).toBe( 'handle' );

			// The handle first: the row stays.
			const [ from, to ] = isMirrored ? [ 50, 75 ] : [ 50, 25 ];
			await comparison.swipe(
				await comparison.point( from, 50 ),
				await comparison.point( to, 50 )
			);
			await comparison.expectAt( 25 );
			expect( await rowScrolled() ).toBe( 0 );
			await page.touchscreen.tap(
				...( await comparison.point( isMirrored ? 40 : 60 ) )
			);
			await comparison.expectAt( 60 );
			expect( await rowScrolled() ).toBe( 0 );

			// Up: the page.
			const top = await scrolled( page );
			const [ x, y ] = await comparison.point( 80, 70 );
			await comparison.swipe( [ x, y ], [ x, y - 220 ] );
			await expect
				.poll( () => scrolled( page ) )
				.toBeGreaterThan( top + 100 );
			await comparison.show();
			await comparison.expectAt( 60 );

			// Sideways on the picture: one case on, and the divider stays.
			const ends = isMirrored ? [ 15, 85 ] : [ 85, 15 ];
			await comparison.swipe(
				await comparison.point( ends[ 0 ], 20 ),
				await comparison.point( ends[ 1 ], 20 )
			);
			await expect.poll( first ).toBe( 1 );
			await expect( comparison.input ).toHaveValue( '60' );
			expect( await isPageAsWide( page ) ).toBe( true );
		} );

		test( 'a phone that is turned and turned back shows the case it had', async ( {
			page,
		} ) => {
			const { dots, first } = await openRow( page, 0, direction );
			await dots.nth( 1 ).click();
			await expect.poll( first ).toBe( 1 );
			await page.setViewportSize( { width: 844, height: 390 } );
			await expect( dots.first() ).toBeHidden();
			await page.setViewportSize( { width: 390, height: 844 } );
			await expect.poll( first ).toBe( 1 );
			await expect( dots.nth( 1 ) ).toHaveAttribute(
				'aria-current',
				'true'
			);

			// A theme does not move a dot with the focus.
			await dots.nth( 1 ).focus();
			const { y } = await dots.nth( 1 ).boundingBox();
			await page.addStyleTag( { content: STRICT_THEME } );
			expect( ( await dots.nth( 1 ).boundingBox() ).y ).toBe( y );

			// Paper does not scroll, so every case is under the one before.
			await page.emulateMedia( { media: 'print' } );
			await expect( dots.first() ).toBeHidden();
			const cells = await cellsOf( page, 0 );
			expect( cells[ 2 ].top ).toBeGreaterThan( cells[ 0 ].top );
		} );

		test( 'a category takes its cases to the start', async ( { page } ) => {
			const { block, dots, first } = await openRow( page, 1, direction );
			await dots.nth( 2 ).click();
			await expect( dots.nth( 2 ) ).toHaveAttribute(
				'aria-current',
				'true'
			);
			await block
				.getByRole( 'button', { name: 'Coast, 2 cases' } )
				.click();
			await expect.poll( first ).toBe( 0 );
			await expect( block.getByRole( 'listitem' ) ).toHaveCount( 2 );
			await expect( dots.nth( 1 ) ).toBeHidden();
			await expect( dots.first() ).toHaveAttribute(
				'aria-current',
				'true'
			);

			// Also while the row still glides to a dot.
			await block.getByRole( 'button', { name: 'All, 3 cases' } ).click();
			await expect( dots.nth( 1 ) ).toBeVisible();
			await block.evaluate( async ( root ) => {
				const wait = ( time ) =>
					new Promise( ( resolve ) => setTimeout( resolve, time ) );
				root.querySelectorAll(
					'.gslider-before-after-row-dot'
				)[ 2 ].click();
				await wait( 120 );
				root.querySelector( '[data-category="coast"]' ).click();
				await wait( 300 );
			} );
			expect( await first() ).toBe( 0 );

			// One case needs no dots, and has the whole width.
			await block.getByRole( 'button', { name: 'Town, 1 case' } ).click();
			await expect( dots.nth( 1 ) ).toBeHidden();
			const width = ( element ) =>
				element.evaluate( ( { offsetWidth } ) => offsetWidth );
			expect( await width( block.getByRole( 'listitem' ) ) ).toBe(
				await width( block )
			);
		} );
	} );
}

test.describe( 'before-after: a grid as a row, without scripts', () => {
	test.use( {
		viewport: { width: 390, height: 844 },
		javaScriptEnabled: false,
	} );

	test( 'scrolls and has no dots', async ( { page } ) => {
		await page.goto( '/before-after-grid-row/' );
		const list = page.locator( '.gslider-before-after-cases' ).first();
		await expect(
			page.locator( '.gslider-before-after-row-dots' )
		).toHaveCount( 2 );
		await expect(
			page.locator( '.gslider-before-after-row-dots' ).first()
		).toBeHidden();
		await list.hover();
		// Less than a case: it snaps to the next one.
		await page.mouse.wheel( 250, 0 );
		const second = list.getByRole( 'listitem' ).nth( 1 );
		await expect
			.poll( async () =>
				Math.abs(
					( await second.boundingBox() ).x -
						( await list.boundingBox() ).x
				)
			)
			.toBeLessThan( 2 );
	} );
} );

test( 'before-after: every type and movement works in each case alone', async ( {
	page,
} ) => {
	const pair = async ( index ) => {
		const { cases } = await openCases( page, index );
		await cases[ 1 ].show();
		return cases;
	};
	const value = ( input ) => input.inputValue();

	const fade = await pair( 3 );
	await fade[ 1 ].input.focus();
	await page.keyboard.press( 'End' );
	expect( await value( fade[ 0 ].input ) ).toBe( '50' );
	expect( await value( fade[ 1 ].input ) ).toBe( '100' );

	const pressed = ( { root } ) =>
		root
			.getByRole( 'button' )
			.evaluateAll( ( all ) =>
				all.map( ( button ) => button.getAttribute( 'aria-pressed' ) )
			);
	const switches = await pair( 4 );
	const rest = await pressed( switches[ 0 ] );
	await switches[ 1 ].root.getByRole( 'button', { pressed: false } ).click();
	expect( await pressed( switches[ 0 ] ) ).toEqual( rest );
	expect( await pressed( switches[ 1 ] ) ).toEqual( [ ...rest ].reverse() );

	const lenses = await pair( 5 );
	const across = ( { root } ) =>
		root.getByRole( 'slider', { name: 'Lens, left to right' } );
	await across( lenses[ 1 ] ).focus();
	await page.keyboard.press( 'ArrowRight' );
	expect( await value( across( lenses[ 0 ] ) ) ).toBe( '50' );
	expect( await value( across( lenses[ 1 ] ) ) ).not.toBe( '50' );

	const position = ( { frame } ) =>
		// WebKit has the mouse on whole pixels.
		frame.evaluate( ( element ) =>
			Math.round(
				parseFloat(
					element.style.getPropertyValue( '--gslider-ba-position' )
				)
			)
		);
	const hovered = await pair( 8 );
	await hovered[ 1 ].ready();
	await page.mouse.move( ...( await hovered[ 1 ].point( 50 ) ) );
	await page.mouse.move( ...( await hovered[ 1 ].point( 20 ) ), {
		steps: 4,
	} );
	await expect.poll( () => position( hovered[ 1 ] ) ).toBe( 20 );
	expect( await position( hovered[ 0 ] ) ).toBeNaN();
	await page.mouse.move( 0, 0 );

	const three = await pair( 9 );
	const values = ( { input } ) =>
		input.evaluateAll( ( all ) =>
			all.map( ( one ) => Number( one.value ) )
		);
	const [ start, end ] = await values( three[ 0 ] );
	await three[ 1 ].input.last().focus();
	await page.keyboard.press( 'ArrowRight' );
	expect( await values( three[ 0 ] ) ).toEqual( [ start, end ] );
	expect( await values( three[ 1 ] ) ).toEqual( [ start, end + 1 ] );
} );

test( 'before-after: each case plays its own hint', async ( { page } ) => {
	await page.goto( '/before-after-cases/' );
	const {
		cases: [ first, second ],
	} = await openCases( page, 6 );
	// The classes tell what waits, what plays and what is over.
	for ( const one of [ first, second ] ) {
		await one.ready();
		await expect( one.root ).toHaveClass( /is-hinting/ );
		await expect( one.root ).not.toHaveClass( /has-hint|is-hinting/ );
		await one.expectAt( 50 );
	}
} );

test( 'before-after: each case follows the scroll at its own place', async ( {
	page,
} ) => {
	const { cases } = await openCases( page, 7 );
	await cases[ 0 ].ready();
	await cases[ 1 ].ready();
	const shown = async ( one ) => ( await one.look() ).before;
	await expect
		.poll(
			async () =>
				( await shown( cases[ 1 ] ) ) !== ( await shown( cases[ 0 ] ) )
		)
		.toBe( true );
} );

for ( const [ index, layout ] of [
	[ 1, 'a card' ],
	[ 2, 'beside the content' ],
] ) {
	test( `before-after: two cases that are not alike each have their own room, pause button and large view: ${ layout }`, async ( {
		page,
	} ) => {
		const {
			block,
			cases: [ full, bare ],
		} = await openCases( page, index );
		await full.ready();
		await bare.ready();
		await bare.show();

		// From the edges of the frame: the mark and the after label.
		const places = ( { root } ) =>
			root.evaluate( ( element ) => {
				const find = ( name ) =>
					element.querySelector( `.gslider-before-after-${ name }` );
				const frame = find( 'frame' ).getBoundingClientRect();
				const label = element
					.querySelector( '.gslider-before-after-label.is-after' )
					.getBoundingClientRect();
				return {
					mark: window.getComputedStyle( find( 'watermark' ) )
						.paddingTop,
					label: Math.round( frame.right - label.right ),
				};
			} );
		const room = await places( full );
		expect( await places( bare ) ).toEqual( room );

		// Without its pause button the first case takes that room back alone.
		await full.root
			.locator( '.gslider-play-pause' )
			.evaluate( ( button ) => {
				button.hidden = true;
			} );
		expect( ( await places( full ) ).label ).toBeLessThan( room.label );
		expect( await places( bare ) ).toEqual( room );
		await full.root
			.locator( '.gslider-play-pause' )
			.evaluate( ( button ) => {
				button.hidden = false;
			} );

		// Only the first one has a content, and only there it takes a part.
		const widths = await Promise.all(
			[ full, bare ].map( ( { frame } ) =>
				frame.evaluate( ( element ) => element.offsetWidth )
			)
		);
		expect( widths[ 0 ] ).toBeLessThanOrEqual( widths[ 1 ] );

		const icon = ( { root } ) =>
			root.locator( '.gslider-play-pause-icon.is-play' );
		await bare.root.locator( '.gslider-play-pause' ).click();
		await expect( icon( bare ) ).toBeVisible();
		await expect( icon( full ) ).toBeHidden();
		await expect( block ).not.toHaveClass( /is-paused/ );

		await bare.root.locator( '.gslider-before-after-expand' ).click();
		await expect( bare.root.locator( 'dialog' ) ).toBeVisible();
		await expect( full.root.locator( 'dialog' ) ).toBeHidden();
		await expect(
			bare.root.locator( 'dialog .gslider-before-after-frame' )
		).toBeVisible();
		await page.keyboard.press( 'Escape' );
		await expect( bare.root.locator( 'dialog' ) ).toBeHidden();
	} );
}

test( 'before-after: content over the picture is a matter of each case', async ( {
	page,
} ) => {
	const { block } = await openCases( page, 10 );
	const [ first, bare, last ] = [ 0, 1, 2 ].map( ( place ) =>
		block.locator( '.gslider-before-after-case' ).nth( place )
	);
	const look = ( root ) =>
		root.evaluate( ( element ) => {
			const find = ( name ) =>
				element.querySelector( `.gslider-before-after-${ name }` );
			const frame = find( 'frame' ).getBoundingClientRect();
			const image = find( 'image.is-after' );
			return {
				hasStage: !! find( 'stage' ),
				// 0 for a picture that is not cut.
				cut: Math.round(
					frame.height -
						( frame.width * image.naturalHeight ) /
							image.naturalWidth
				),
				mark: parseFloat(
					window.getComputedStyle( find( 'watermark' ) ).paddingBottom
				),
			};
		} );
	await bare.scrollIntoViewIfNeeded();
	const plain = await look( bare );
	expect( plain ).toMatchObject( { hasStage: false, cut: 0 } );
	const over = await look( last );
	expect( over.hasStage ).toBe( true );
	expect( over.cut ).toBeGreaterThan( 0 );
	// The button is in the corner of the mark, which stands above it.
	expect( over.mark ).toBe( 56 );
	expect( plain.mark ).toBeLessThan( 56 );

	// Without its button, the mark of one case goes down alone.
	await first
		.locator( '.gslider-before-after-expand' )
		.evaluate( ( button ) => button.remove() );
	expect( ( await look( first ) ).mark ).toBe( plain.mark );
	expect( await look( last ) ).toEqual( over );

	await last.locator( '.gslider-before-after-expand' ).click();
	await expect( last.locator( 'dialog' ) ).toBeVisible();
	await expect( bare.locator( 'dialog' ) ).toBeHidden();
	await page.keyboard.press( 'Escape' );
	await expect( last.locator( 'dialog' ) ).toBeHidden();
	expect( await look( last ) ).toEqual( over );
} );

for ( const [ index, name, reveal ] of [
	[ 0, 'a closed Details block', ( page ) => page.click( 'summary' ) ],
	[
		1,
		'a hidden Group',
		( page ) =>
			page
				.locator( '.e2e-hidden' )
				.evaluate( ( group ) =>
					group.classList.remove( 'e2e-hidden' )
				),
	],
] ) {
	test( `before-after: works in ${ name } once it is shown`, async ( {
		page,
	} ) => {
		await page.goto( '/before-after-hidden/' );
		const comparison = new Comparison( page, index );
		await expect( comparison.root ).toBeAttached();
		await expect( comparison.frame ).toBeHidden();
		await reveal( page );
		await comparison.ready();
		const { height } = await comparison.frame.boundingBox();
		expect( height ).toBeGreaterThan( 100 );
		await comparison.expectAt( 50 );
		await comparison.drag( 30 );
	} );
}

test( 'before-after: has its final height and works before the images arrive', async ( {
	page,
} ) => {
	let release;
	const held = new Promise( ( done ) => ( release = done ) );
	await page.route( '**/uploads/**/comparison-*', async ( route ) => {
		await held;
		await route.continue();
	} );
	await page.goto( '/before-after-media/', {
		waitUntil: 'domcontentloaded',
	} );
	const comparison = new Comparison( page );
	await comparison.show();
	const early = await comparison.frame.boundingBox();
	// The pictures are 800 by 500.
	expect( early.height / early.width ).toBeCloseTo( 5 / 8, 2 );
	await comparison.drag( 30 );
	expect(
		await comparison.images.evaluateAll( ( images ) =>
			images.some( ( image ) => image.naturalWidth > 0 )
		)
	).toBe( false );

	release();
	await comparison.ready();
	const late = await comparison.frame.boundingBox();
	expect( late.height ).toBeCloseTo( early.height, 0 );
	await comparison.expectAt( 30 );
} );

test( 'before-after: images of the media library have their sizes', async ( {
	page,
} ) => {
	const comparison = await open( page, 'before-after-media' );
	for ( const side of [ 'before', 'after' ] ) {
		const image = comparison.root.locator( `img.is-${ side }` );
		await expect( image ).toHaveAttribute( 'alt', `Picture ${ side }` );
		await expect( image ).toHaveAttribute( 'width', '800' );
		await expect( image ).toHaveAttribute( 'height', '500' );
		// As wide as the window. WordPress puts "auto" before it since 6.7.
		await expect( image ).toHaveAttribute( 'sizes', /^(auto, )?100vw$/ );
		await expect( image ).toHaveAttribute(
			'srcset',
			new RegExp( `comparison-${ side }-300x\\d+\\.png 300w` )
		);
	}
} );

test( 'before-after: works on a page that an Author saves', async ( {
	page,
} ) => {
	const comparison = await open( page, 'filtered-before-after-author' );
	// The filter writes `&` as `&amp;`. The browser has to ask for `&` again.
	const queries = await comparison.images.evaluateAll( ( images ) =>
		images.map( ( { src } ) => new URL( src ).search )
	);
	expect( queries ).toEqual( [ '?size=large&v=2', '?size=large&v=2' ] );
	await expect( comparison.images.first() ).toHaveAttribute(
		'alt',
		'Kitchen & hall, old'
	);
	await comparison.expectAt( 50 );
	await comparison.drag( 30 );
} );

test( 'before-after: a sticky bar stays on top and keeps the press', async ( {
	page,
} ) => {
	const comparison = await open( page, 'before-after-sticky' );
	const bar = page.locator( '.e2e-sticky' );
	for ( const part of [ 'handle', 'label.is-before', 'label.is-after' ] ) {
		// The part goes under the middle of the bar.
		const element = comparison.root.locator(
			`.gslider-before-after-${ part }`
		);
		const { y, height } = await element.boundingBox();
		const barHeight = ( await bar.boundingBox() ).height;
		await page.evaluate(
			( distance ) =>
				window.scrollBy( { top: distance, behavior: 'instant' } ),
			y + height / 2 - barHeight / 2
		);
		await expect
			.poll( async () => Math.round( ( await bar.boundingBox() ).y ) )
			.toBe( 0 );
		const box = await element.boundingBox();
		const spot = [ box.x + box.width / 2, box.y + box.height / 2 ];
		expect(
			await page.evaluate(
				( point ) =>
					!! document
						.elementFromPoint( ...point )
						?.closest( '.e2e-sticky' ),
				spot
			),
			`the bar is on top of ${ part }`
		).toBe( true );
		await page.mouse.move( ...spot );
		await page.mouse.down();
		await page.mouse.move( spot[ 0 ] + 60, spot[ 1 ], { steps: 4 } );
		await page.mouse.up();
	}
	await comparison.show();
	await comparison.expectAt( 50 );
} );

/**
 * Opens a page as WordPress prints it in a language from right to left.
 *
 * @param {Object} page Playwright page.
 * @param {string} slug Slug of the page.
 * @return {Promise<Comparison>} The comparison on it.
 */
const openRightToLeft = async ( page, slug = 'before-after' ) => {
	await page.route( `**/${ slug }/`, async ( route ) => {
		const response = await route.fetch();
		// The stylesheet stands in the page itself, so the right-to-left one is
		// added after it.
		await route.fulfill( {
			response,
			body: ( await response.text() )
				.replace( '<html ', '<html dir="rtl" ' )
				.replace(
					'</head>',
					'<link rel="stylesheet" href="/wp-content/plugins/gslider-blocks/build/blocks/before-after/style-index-rtl.css"></head>'
				),
		} );
	} );
	const comparison = await open( page, slug );
	await expect( comparison.root ).toHaveCSS( 'direction', 'rtl' );
	comparison.isMirrored = true;
	return comparison;
};

/**
 * Where the labels and the handle stand in the frame.
 *
 * @param {Comparison} comparison The comparison.
 * @return {Promise<number[][]>} Their centers, in px from the left and the top.
 */
const places = ( comparison ) =>
	comparison.root.evaluate( ( root ) => {
		const frame = root
			.querySelector( '.gslider-before-after-frame' )
			.getBoundingClientRect();
		return [
			...root.querySelectorAll(
				'.gslider-before-after-label, .gslider-before-after-handle'
			),
		].map( ( element ) => {
			const box = element.getBoundingClientRect();
			return [
				Math.round( box.left + box.width / 2 - frame.left ),
				Math.round( box.top + box.height / 2 - frame.top ),
			];
		} );
	} );

test( 'before-after: is mirrored on a right-to-left page', async ( {
	page,
} ) => {
	const old = await open( page );
	const { width } = await old.frame.boundingBox();
	const expected = ( await places( old ) ).map( ( [ x, y ] ) => [
		width - x,
		y,
	] );

	const comparison = await openRightToLeft( page );
	await comparison.expectAt( 50 );
	for ( const [ index, place ] of ( await places( comparison ) ).entries() ) {
		// The rounding of a half pixel goes the other way.
		expect( Math.abs( place[ 0 ] - expected[ index ][ 0 ] ) ).toBeLessThan(
			1.5
		);
		expect( place[ 1 ] ).toBe( expected[ index ][ 1 ] );
	}

	// To the left shows more of the before image.
	await comparison.drag( 30, 105, -5, 40 );
	await page.mouse.click( ...( await comparison.point( 80 ) ) );
	await comparison.expectAt( 20 );
	await comparison.input.focus();
	for ( const [ key, value ] of [
		[ 'ArrowLeft', 21 ],
		[ 'ArrowRight', 20 ],
		[ 'PageUp', 30 ],
		[ 'PageDown', 20 ],
		[ 'End', 100 ],
		[ 'Home', 0 ],
	] ) {
		await page.keyboard.press( key );
		await comparison.expectAt( value );
	}
} );

test( 'before-after: a part of a page has its own direction', async ( {
	page,
} ) => {
	const turn = ( comparison, direction ) =>
		comparison.root.evaluate( ( root, dir ) => {
			root.parentElement.dir = dir;
		}, direction );

	const inner = await open( page );
	await turn( inner, 'rtl' );
	inner.isMirrored = true;
	await inner.drag( 30 );

	const comparison = await openRightToLeft( page );
	await turn( comparison, 'ltr' );
	comparison.isMirrored = false;
	await comparison.expectAt( 50 );
	await comparison.drag( 30 );
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( 31 );
} );

test( 'before-after: swapped sides are mirrored once more on a right-to-left page', async ( {
	page,
} ) => {
	const swapped = await open( page, 'before-after-swapped' );
	swapped.isMirrored = true;
	await swapped.expectAt( 50 );

	const comparison = await openRightToLeft( page, 'before-after-swapped' );
	comparison.isMirrored = false;
	await comparison.drag( 30 );
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( 31 );
} );

test( 'before-after: an up/down divider is the same on a right-to-left page', async ( {
	page,
} ) => {
	const look = async ( comparison ) => {
		await page.mouse.click( ...( await comparison.point( 50, 30 ) ) );
		await expect( comparison.input ).toHaveValue( '30' );
		await comparison.input.focus();
		await page.keyboard.press( 'ArrowDown' );
		await page.keyboard.press( 'ArrowRight' );
		await expect( comparison.input ).toHaveValue( '32' );
		let last;
		// Once it stands still.
		await expect
			.poll( async () => {
				const before = last;
				last = JSON.stringify( await places( comparison ) );
				return last === before;
			} )
			.toBe( true );
		return last;
	};
	const expected = await look( await open( page, 'before-after-vertical' ) );
	const comparison = await openRightToLeft( page, 'before-after-vertical' );
	expect( await look( comparison ) ).toBe( expected );
} );

for ( const [ colorScheme, slug ] of [
	[ 'light', 'before-after' ],
	[ 'dark', 'before-after' ],
	[ 'light', 'before-after-preset-slider-classic' ],
] ) {
	test( `before-after: shows its control in forced colors: ${ colorScheme }, ${ slug }`, async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'webkit', 'It has no forced colors.' );
		await page.emulateMedia( { forcedColors: 'active', colorScheme } );
		const comparison = await open( page, slug );
		// With a key, so that the ring shows.
		await comparison.input.focus();
		await page.keyboard.press( 'ArrowRight' );
		const lost = await comparison.root.evaluate( ( root ) => {
			const probe = document.body.appendChild(
				document.createElement( 'i' )
			);
			const colors = [ 'CanvasText', 'ButtonText', 'Highlight' ].map(
				( name ) => {
					probe.style.color = name;
					return window.getComputedStyle( probe ).color;
				}
			);
			probe.remove();
			const isDrawn = ( style, side ) =>
				style[ `${ side }Style` ] !== 'none' &&
				parseFloat( style[ `${ side }Width` ] ) >= 1 &&
				colors.includes( style[ `${ side }Color` ] );
			const find = ( name ) =>
				root.querySelector( `.gslider-before-after-${ name }` );
			const line = window.getComputedStyle(
				find( 'divider' ),
				'::before'
			);
			const handle = window.getComputedStyle( find( 'handle' ) );
			const drawn = {
				divider: isDrawn( line, 'borderLeft' ),
				handle: isDrawn( handle, 'borderTop' ),
				ring: isDrawn( handle, 'outline' ),
			};
			return Object.keys( drawn ).filter( ( name ) => ! drawn[ name ] );
		} );
		expect( lost ).toEqual( [] );
	} );
}

/** The shapes on the page "before-after-handles". */
const HANDLES = [ 'none', 'circle', 'pill', 'bar', 'arrows' ];

const showPlainPhotos = ( page, color ) =>
	page.route( '**/before-after-1-*.svg', ( route ) =>
		route.fulfill( {
			contentType: 'image/svg+xml',
			body: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="${ color }"/></svg>`,
		} )
	);

/**
 * Expects that a visitor sees when the Tab key reaches the handle.
 *
 * @param {Comparison} comparison The comparison.
 * @param {string}     shape      Shape of its handle, for the message.
 */
const expectFocusToShow = async ( comparison, shape ) => {
	const { page, input } = comparison;
	await input.focus();
	await page.keyboard.press( 'Shift+Tab' );
	await expect( input ).not.toBeFocused();
	const rest = await comparison.picture();
	await page.keyboard.press( 'Tab' );
	await expect( input ).toBeFocused();
	// The smallest ring has far more pixels than this.
	await expect
		.poll(
			async () => countChanges( page, rest, await comparison.picture() ),
			{ message: `pixels that the focus changes: ${ shape }` }
		)
		.toBeGreaterThan( 100 );
};

// The ring can have the color of the photo then: white in a dark scheme, black
// in a light one. Its computed style says nothing about that.
for ( const [ colorScheme, photo ] of [
	[ 'light', 'black' ],
	[ 'dark', 'white' ],
] ) {
	test( `before-after: the focus shows on a ${ photo } photo in forced colors`, async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'webkit', 'It has no forced colors.' );
		await page.emulateMedia( { forcedColors: 'active', colorScheme } );
		await showPlainPhotos( page, photo );
		await page.goto( '/before-after-handles/' );
		for ( const [ index, shape ] of HANDLES.entries() ) {
			await expectFocusToShow(
				await new Comparison( page, index ).ready(),
				shape
			);
		}
	} );
}

for ( const [ reducedMotion, name ] of [
	[ 'no-preference', 'glides after a click' ],
	[ 'reduce', 'does not glide with reduced motion' ],
] ) {
	test( `before-after: ${ name }`, async ( { page } ) => {
		await page.emulateMedia( { reducedMotion } );
		const comparison = await open( page );
		// Every place where the handle is drawn, from before the click on.
		await comparison.handle.evaluate( ( handle ) => {
			window.e2ePlaces = [];
			const note = () => {
				const place = Math.round( handle.getBoundingClientRect().left );
				if ( window.e2ePlaces.at( -1 ) !== place ) {
					window.e2ePlaces.push( place );
				}
				window.requestAnimationFrame( note );
			};
			note();
		} );
		await page.mouse.click( ...( await comparison.point( 80 ) ) );
		await comparison.expectAt( 80 );
		// The last place is noted with the next frame.
		await expect
			.poll( () => page.evaluate( () => window.e2ePlaces.length ) )
			.toBeGreaterThan( 1 );
		const count = await page.evaluate( () => window.e2ePlaces.length );
		if ( reducedMotion === 'reduce' ) {
			// Where it was, and where it is.
			expect( count ).toBe( 2 );
		} else {
			expect( count ).toBeGreaterThan( 2 );
		}
	} );
}

test.describe( 'before-after without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'both images are cut at the start position', async ( { page } ) => {
		const comparison = await open( page );
		await comparison.expectAt( 50 );
	} );

	test( 'the cut is on the other side on a right-to-left page', async ( {
		page,
	} ) => {
		const comparison = await openRightToLeft( page );
		await comparison.expectAt( 50 );
	} );
} );

test( 'before-after: swapped sides turn the picture, the mouse and the keys around', async ( {
	page,
} ) => {
	const comparison = await open( page, 'before-after-swapped' );
	comparison.isMirrored = true;
	await comparison.expectAt( 50 );
	// To the right: more of the after image.
	await comparison.drag( 70 );
	await page.mouse.click( ...( await comparison.point( 40 ) ) );
	await comparison.expectAt( 60 );
	await comparison.input.focus();
	await page.keyboard.press( 'ArrowLeft' );
	await comparison.expectAt( 61 );
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( 60 );
} );

test( 'before-after: one follows the mouse and goes back, one moves to a click only', async ( {
	page,
} ) => {
	const hover = await open( page, 'before-after-move' );
	await page.mouse.move( ...( await hover.point( 25 ) ) );
	await hover.expectAt( 25 );
	await page.mouse.move( ...( await hover.point( 80 ) ) );
	await hover.expectAt( 80 );
	await page.mouse.move( 1, 1 );
	await hover.expectAt( 50 );

	const click = await new Comparison( page, 1 ).ready();
	// From the picture, and from the handle.
	for ( const start of [
		[ 20, 25 ],
		[ 50, 50 ],
	] ) {
		await page.mouse.move( ...( await click.point( ...start ) ) );
		await page.mouse.down();
		await page.mouse.move( ...( await click.point( 70 ) ), { steps: 4 } );
		await page.mouse.up();
		await click.expectAt( 50 );
	}
	await page.mouse.click( ...( await click.point( 25 ) ) );
	await click.expectAt( 25 );
} );

test.describe( 'before-after on a phone, by hover or click', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'both take a tap and let the page scroll', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		await open( page, 'before-after-move' );
		for ( const index of [ 0, 1 ] ) {
			const comparison = await new Comparison( page, index ).ready();
			await page.touchscreen.tap( ...( await comparison.point( 25 ) ) );
			await comparison.expectAt( 25 );
			const top = await scrolled( page );
			const [ x, y ] = await comparison.point( 80, 70 );
			await comparison.swipe( [ x, y ], [ x, y - 220 ] );
			await expect
				.poll( () => scrolled( page ) )
				.toBeGreaterThan( top + 100 );
			await comparison.show();
			await comparison.expectAt( 25 );
		}
	} );
} );

/** The start position on a desktop and on a phone. */
const STARTS = [
	[ { width: 1280, height: 900 }, 30 ],
	[ { width: 390, height: 844 }, 70 ],
];

test( 'before-after: starts at the position of the device, until it is moved', async ( {
	page,
} ) => {
	const comparison = await open( page, 'before-after-start' );
	for ( const [ viewport, start ] of STARTS ) {
		await page.setViewportSize( viewport );
		await comparison.show();
		await comparison.expectAt( start );
	}
	await comparison.drag( 40 );
	await page.setViewportSize( STARTS[ 0 ][ 0 ] );
	await comparison.show();
	await comparison.expectAt( 40 );
	await comparison.drag( 60 );
} );

test.describe( 'before-after without scripts, with a start position', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'both images are cut at the one of the device', async ( {
		page,
	} ) => {
		for ( const [ viewport, start ] of STARTS ) {
			await page.setViewportSize( viewport );
			const comparison = await open( page, 'before-after-start' );
			expect( await comparison.look() ).toMatchObject( {
				before: start,
				isAfterThere: true,
				isHandleThere: true,
			} );
		}
	} );
} );

test( 'before-after: every handle drags, shows the focus and looks the same from right to left', async ( {
	page,
} ) => {
	await showPlainPhotos( page, 'gray' );
	await page.goto( '/before-after-handles/' );
	for ( const [ index, shape ] of HANDLES.entries() ) {
		const comparison = await new Comparison( page, index ).ready();
		const picture = await comparison.picture();
		// Not the page: its text could move the block by a part of a pixel.
		const turn = ( direction ) =>
			comparison.root.evaluate( ( root, dir ) => {
				root.dir = dir;
			}, direction );
		await turn( 'rtl' );
		expect(
			await countChanges( page, picture, await comparison.picture() ),
			`pixels that differ from right to left: ${ shape }`
		).toBe( 0 );
		await turn( 'ltr' );
		await comparison.drag( 30 );
		await expectFocusToShow( comparison, shape );
	}
} );

test( 'before-after: the frame has the ratio of the device before the images arrive', async ( {
	page,
} ) => {
	let release;
	const held = new Promise( ( done ) => ( release = done ) );
	await page.route( '**/uploads/**/comparison-*', async ( route ) => {
		await held;
		await route.continue();
	} );
	for ( const [ width, ratio ] of [
		[ 1280, 16 / 9 ],
		[ 390, 1 ],
	] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/before-after-ratio/', {
			waitUntil: 'domcontentloaded',
		} );
		const comparison = new Comparison( page );
		await comparison.show();
		const box = await comparison.frame.boundingBox();
		expect( box.width / box.height ).toBeCloseTo( ratio, 1 );
		await comparison.drag( 30 );
	}
	release();
} );

test( 'before-after: a frame with a ratio and a carousel fill a Row', async ( {
	page,
} ) => {
	for ( const width of [ 1280, 390 ] ) {
		await page.setViewportSize( { width, height: 844 } );
		await page.goto( '/before-after-ratio/' );
		const blocks = page.locator(
			'.is-layout-flex > .gslider-before-after-wrapper'
		);
		await expect( blocks ).toHaveCount( 2 );
		for ( const block of await blocks.all() ) {
			await block.scrollIntoViewIfNeeded();
			await expect
				.poll( () =>
					block.evaluate(
						( wrapper ) =>
							wrapper.offsetWidth -
							wrapper.parentElement.clientWidth
					)
				)
				.toBe( 0 );
			// The arrows of the carousel stand beside its picture.
			const frame = block
				.locator( '.gslider-before-after-frame' )
				.first();
			expect( ( await frame.boundingBox() ).width ).toBeGreaterThan(
				( await block.boundingBox() ).width * 0.8
			);
		}
	}
} );

test( 'before-after: the browser loads a file as wide as the image is drawn', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 390, height: 844 } );
	await page.goto( '/before-after-ratio/' );
	// The pictures are 800 by 500 and the frame is 9 by 16: one that fills it
	// is drawn three times as wide as the window. WooCommerce adds the size of 600.
	for ( const [ index, file, isAuto ] of [
		[ 1, /^comparison-before\.png$/, false ],
		[ 2, /^comparison-before-(600x375|768x480)\.png$/, true ],
		[ 3, /^comparison-before-300x188\.png$/, false ],
	] ) {
		const comparison = await new Comparison( page, index ).ready();
		const image = await comparison.images
			.first()
			.evaluate( ( { currentSrc, sizes } ) => ( {
				file: currentSrc.split( '/' ).pop(),
				isAuto: sizes.startsWith( 'auto' ),
			} ) );
		expect( image ).toEqual( {
			file: expect.stringMatching( file ),
			isAuto,
		} );
	}
} );

test( 'before-after: a frame with a width, corners and a border', async ( {
	page,
} ) => {
	for ( const openPage of [ open, openRightToLeft ] ) {
		const comparison = await openPage( page, 'before-after-frame' );
		const frame = await comparison.frame.boundingBox();
		const root = await comparison.root.boundingBox();
		expect( root.width ).toBeGreaterThan( 610 );
		expect( frame.width ).toBeCloseTo( 600, 0 );
		expect( frame.x + 300 ).toBeCloseTo( root.x + root.width / 2, 0 );

		// The inner corners have a radius of 14px, so the dark border reaches
		// further in there. Read from a picture: WebKit finds an image under the
		// pointer also where the corner cuts it.
		const rows = await brightnessOf( page, frame );
		const isBorderAt = ( inset ) =>
			[ rows.at( inset ), rows.at( -1 - inset ) ].flatMap( ( row ) =>
				[ row.at( inset ), row.at( -1 - inset ) ].map(
					( brightness ) => brightness < 40
				)
			);
		expect( [ isBorderAt( 12 ), isBorderAt( 18 ) ] ).toEqual( [
			[ true, true, true, true ],
			[ false, false, false, false ],
		] );

		// The border is no part of the way.
		await page.mouse.click( ...( await comparison.point( 10 ) ) );
		await comparison.expectAt( comparison.isMirrored ? 90 : 10 );
		await comparison.drag( 50, 90 );
	}
} );

test( 'before-after: a caption and the credits stand under the picture, without a script', async ( {
	page,
} ) => {
	const comparison = await open( page, 'before-after-caption' );
	const caption = comparison.root.locator( 'figcaption' );
	await expect( caption ).toContainText( 'Our kitchen' );
	await expect(
		caption.getByRole( 'link', { name: 'kitchen' } )
	).toHaveAttribute( 'href', '/ready/' );
	// A credit is plain text.
	await expect( caption ).toContainText( 'Ada & Co' );
	await expect( caption ).toContainText( '<b>Grace</b>' );
	await expect( caption.locator( 'script, img, b' ) ).toHaveCount( 0 );
	expect( await page.evaluate( () => window.e2eCaption ) ).toBeUndefined();

	const frame = await comparison.frame.boundingBox();
	const box = await caption.boundingBox();
	expect( box.y ).toBeGreaterThanOrEqual( frame.y + frame.height );
	await comparison.drag( 30 );
} );

/** The page of the preset Slider, layout Classic. */
const CLASSIC = 'before-after-preset-slider-classic';

/**
 * Size and corners of the frame, and where the labels and the handle stand in it.
 *
 * @param {Comparison} comparison The comparison.
 * @return {Promise<Object>} In px; `room` is the width the frame could have.
 */
const lookOf = ( { root } ) =>
	root.evaluate( ( wrapper ) => {
		const find = ( name ) =>
			wrapper.querySelector( `.gslider-before-after-${ name }` );
		const frame = find( 'frame' ).getBoundingClientRect();
		const inFrame = ( name ) => {
			const box = find( name ).getBoundingClientRect();
			return {
				left: Math.round( box.left - frame.left ),
				right: Math.round( frame.right - box.right ),
				top: Math.round( box.top - frame.top ),
				bottom: Math.round( frame.bottom - box.bottom ),
				height: Math.round( box.height ),
			};
		};
		return {
			room: Math.round( wrapper.getBoundingClientRect().width ),
			width: Math.round( frame.width ),
			height: Math.round( frame.height ),
			ratio: frame.width / frame.height,
			corners: window.getComputedStyle( find( 'frame' ) ).borderRadius,
			before: inFrame( 'label.is-before' ),
			after: inFrame( 'label.is-after' ),
			handle: inFrame( 'handle' ),
		};
	} );

for ( const [ width, ratio ] of [
	[ 1280, 16 / 9 ],
	[ 820, 16 / 9 ],
	[ 390, 4 / 3 ],
] ) {
	test( `before-after: Slider with Classic has its look at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/${ CLASSIC }/` );
		const look = await lookOf( await new Comparison( page ).ready() );
		expect( look.width ).toBe( look.room );
		expect( look.ratio ).toBeCloseTo( ratio, 1 );
		expect( look.corners ).toBe( '16px' );
		expect( look.handle.height ).toBe( 44 );
		expect( look.before ).toMatchObject( {
			left: 14,
			bottom: 14,
			height: 28,
		} );
		expect( look.after ).toMatchObject( {
			right: 14,
			bottom: 14,
			height: 28,
		} );

		// Up and down, each label stands in a corner of its own image.
		const upright = await lookOf(
			await new Comparison( page, 2, true ).ready()
		);
		expect( upright.before ).toMatchObject( { left: 14, top: 14 } );
		expect( upright.after ).toMatchObject( { right: 14, bottom: 14 } );
	} );
}

test( 'before-after: Slider with Classic at full width fits a low window, not in the large view', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 400 } );
	await page.goto( `/${ CLASSIC }/` );
	const comparison = await new Comparison( page, 1 ).ready();
	const look = await lookOf( comparison );
	expect( look.height ).toBe( 320 );
	expect( look.width ).toBeGreaterThan( 1200 );
	expect( look.width ).toBe( look.room );
	await comparison.root.locator( '.gslider-before-after-expand' ).click();
	await expect
		.poll( async () => ( await lookOf( comparison ) ).height )
		.toBeGreaterThan( 330 );
	await page.keyboard.press( 'Escape' );

	// At normal width the author's ratio holds, however high it is.
	for ( const [ index, ratio ] of [
		[ 3, 3 / 4 ],
		[ 4, 9 / 16 ],
	] ) {
		const upright = await lookOf(
			await new Comparison( page, index ).ready()
		);
		expect( upright.ratio ).toBeCloseTo( ratio, 2 );
		expect( upright.width ).toBe( upright.room );
	}

	// Without a ratio the picture gives the height, and is not cut.
	await page.goto( '/before-after/' );
	const plain = await lookOf( await new Comparison( page ).ready() );
	expect( plain.height ).toBeGreaterThan( 330 );
	expect( plain.corners ).toBe( '0px' );
} );

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Slider with Classic works with the mouse and keys, ${ dir }`, async ( {
		page,
	} ) => {
		// Without the hint, which moves the divider by itself.
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison =
			dir === 'rtl'
				? await openRightToLeft( page, CLASSIC )
				: await open( page, CLASSIC );
		const { before } = await lookOf( comparison );
		expect( before[ dir === 'rtl' ? 'right' : 'left' ] ).toBe( 14 );

		await comparison.drag( 30, 70 );
		await page.mouse.click( ...( await comparison.point( 20 ) ) );
		await comparison.expectAt( dir === 'rtl' ? 80 : 20 );

		// The whole handle stays in the frame at both ends.
		for ( const [ key, value ] of [
			[ 'Home', 0 ],
			[ 'End', 100 ],
		] ) {
			await comparison.input.press( key );
			await comparison.expectAt( value );
			const { handle } = await lookOf( comparison );
			expect( Math.min( handle.left, handle.right ) ).toBe( 6 );
		}
		// Towards the side of the before image.
		await comparison.input.press(
			dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
		);
		await expect( comparison.input ).not.toHaveValue( '100' );

		// It gives way while it is held.
		await expect( comparison.handle ).toHaveCSS( 'scale', 'none' );
		const box = await comparison.handle.boundingBox();
		await page.mouse.move( box.x + 22, box.y + 22 );
		await page.mouse.down();
		await page.mouse.move( ...( await comparison.point( 50 ) ) );
		await expect( comparison.handle ).toHaveCSS( 'scale', '0.94' );
		await page.mouse.up();
		await expect( comparison.handle ).toHaveCSS( 'scale', 'none' );
	} );
}

test.describe( 'before-after: Slider with Classic on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a tap moves the divider', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, CLASSIC );
		await page.touchscreen.tap( ...( await comparison.point( 25 ) ) );
		await comparison.expectAt( 25 );
	} );
} );

/** The page of the preset Slider, layout Editorial. */
const EDITORIAL = 'before-after-preset-slider-editorial';

/**
 * How bright a part of the page is, read from a picture of it.
 *
 * @param {Object} page Playwright page.
 * @param {Object} clip The part: `x`, `y`, `width` and `height` in px.
 * @return {Promise<number[][]>} Rows of numbers from 0 to 255, one for each px.
 */
const brightnessOf = async ( page, clip ) => {
	const picture = await page.screenshot( {
		// A pixel for each px, also on a screen with more.
		scale: 'css',
		clip: Object.fromEntries(
			Object.entries( clip ).map( ( [ name, value ] ) => [
				name,
				Math.round( value ),
			] )
		),
	} );
	return page.evaluate( async ( file ) => {
		const image = new window.Image();
		image.src = `data:image/png;base64,${ file }`;
		await image.decode();
		const { width, height } = image;
		const canvas = document.createElement( 'canvas' );
		Object.assign( canvas, { width, height } );
		const context = canvas.getContext( '2d' );
		context.drawImage( image, 0, 0 );
		const { data } = context.getImageData( 0, 0, width, height );
		return Array.from( { length: height }, ( row, y ) =>
			Array.from(
				{ length: width },
				( column, x ) => data[ ( y * width + x ) * 4 ]
			)
		);
	}, picture.toString( 'base64' ) );
};

/**
 * Where the marker is drawn on the rule under the picture.
 *
 * @param {Comparison} comparison The comparison.
 * @return {Promise<number[]>} Left and right end in px from the left of the frame.
 */
const markerOf = async ( { page, frame } ) => {
	const { x, y, width, height } = await frame.boundingBox();
	const rows = await brightnessOf( page, {
		x,
		y: y + height + 12,
		width,
		height: 10,
	} );
	// A column of the marker has three dark pixels, one of the rule has none.
	const dark = rows[ 0 ]
		.map( ( first, column ) => column )
		.filter(
			( column ) =>
				rows.filter( ( row ) => row[ column ] < 90 ).length >= 2
		);
	return [ dark[ 0 ], dark.at( -1 ) + 1 ];
};

/**
 * Expects the marker under the divider, and whole at both ends.
 *
 * @param {Comparison} comparison The comparison.
 * @param {number}     value      Share of the before image, in percent.
 */
const expectMarkerAt = async ( comparison, value ) => {
	const { width } = await comparison.frame.boundingBox();
	const share = comparison.isMirrored ? 100 - value : value;
	const middle = Math.min(
		Math.max( ( width * share ) / 100, 14 ),
		width - 14
	);
	await expect
		.poll( async () => {
			const [ start, end ] = await markerOf( comparison );
			return (
				Math.abs( start - ( middle - 14 ) ) <= 1.5 &&
				Math.abs( end - ( middle + 14 ) ) <= 1.5
			);
		} )
		.toBe( true );
};

for ( const width of [ 1280, 820, 390 ] ) {
	test( `before-after: Slider with Editorial has its words under the picture at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const comparison = await open( page, EDITORIAL );
		const look = await lookOf( comparison );
		expect( look.ratio ).toBeCloseTo( width === 390 ? 4 / 3 : 16 / 9, 1 );
		expect( look.corners ).toBe( '0px' );
		// 16 px to the rule, its 3 px, and 14 px to the labels.
		expect( look.before ).toMatchObject( { left: 0, height: 17 } );
		expect( look.after ).toMatchObject( { right: 0, height: 17 } );
		expect( look.before.bottom ).toBe( -50 );
		expect( look.after.bottom ).toBe( -50 );
		await expect(
			comparison.root.locator( '.gslider-before-after-label' ).first()
		).toHaveCSS( 'background-color', 'rgba(0, 0, 0, 0)' );
		await expectMarkerAt( comparison, 54 );

		const { y, height } = await comparison.frame.boundingBox();
		const caption = await comparison.root
			.locator( '.gslider-before-after-caption-text' )
			.boundingBox();
		expect( caption.y ).toBeGreaterThan( y + height + 50 );
		const [ before, after ] = await comparison.root
			.locator( '.gslider-before-after-credit' )
			.evaluateAll( ( all ) =>
				all.map( ( one ) => one.getBoundingClientRect().top )
			);
		expect( after > before ).toBe( width === 390 );
	} );
}

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Slider with Editorial follows the mouse and shows its grip for keys, ${ dir }`, async ( {
		page,
	} ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison =
			dir === 'rtl'
				? await openRightToLeft( page, EDITORIAL )
				: await open( page, EDITORIAL );
		const { before } = await lookOf( comparison );
		expect( before[ dir === 'rtl' ? 'right' : 'left' ] ).toBe( 0 );
		await expect( comparison.handle ).toHaveCSS( 'opacity', '0' );

		await page.mouse.move( ...( await comparison.point( 20 ) ) );
		await page.mouse.move( ...( await comparison.point( 30 ) ), {
			steps: 4,
		} );
		const value = dir === 'rtl' ? 70 : 30;
		await comparison.expectAt( value );
		await expectMarkerAt( comparison, value );
		await expect( comparison.handle ).toHaveCSS( 'opacity', '0' );
		await page.mouse.move( 5, 5 );
		await comparison.expectAt( 54 );
		await expectMarkerAt( comparison, 54 );

		await comparison.input.focus();
		for ( const [ key, end ] of [
			[ 'Home', 0 ],
			[ 'End', 100 ],
		] ) {
			await page.keyboard.press( key );
			await expect
				.poll( () => comparison.look() )
				.toMatchObject( { before: end, value: String( end ) } );
			await expectMarkerAt( comparison, end );
			await expect( comparison.handle ).toHaveCSS( 'opacity', '1' );
			// The bar is slim, so it stands nearer to the edge than a circle.
			const { handle } = await lookOf( comparison );
			expect( Math.min( handle.left, handle.right ) ).toBe( 9 );
		}
	} );
}

test( 'before-after: Slider with Editorial has its row below a border and with swapped sides, and a watermark keeps its corner', async ( {
	page,
} ) => {
	await page.goto( `/${ EDITORIAL }/` );
	for ( const index of [ 1, 2 ] ) {
		const comparison = await new Comparison( page, index, true ).ready();
		const { before, after } = await lookOf( comparison );
		// As without a border: 33 px from the frame, and 17 px high.
		expect( [ before.bottom, after.bottom ] ).toEqual( [ -50, -50 ] );
		const frame = await comparison.frame.boundingBox();
		const block = await comparison.root.boundingBox();
		expect( block.y + block.height ).toBeCloseTo(
			frame.y + frame.height + 50,
			0
		);
		const [ rule, mark ] = await comparison.frame.evaluate( ( element ) => {
			const { top } = window.getComputedStyle( element, '::before' );
			const watermark = element.querySelector(
				'.gslider-before-after-watermark'
			);
			return [
				// From the lower edge of the picture, across the border.
				Math.round( parseFloat( top ) - element.clientHeight ),
				window.getComputedStyle( watermark ).paddingBottom,
			];
		} );
		expect( rule ).toBe( 56 );
		expect( mark ).toBe( '16px' );
	}
} );

test( 'before-after: Slider with Editorial shows its marker in forced colors', async ( {
	page,
	browserName,
} ) => {
	test.skip( browserName === 'webkit', 'It has no forced colors.' );
	await page.emulateMedia( { forcedColors: 'active', colorScheme: 'light' } );
	await expectMarkerAt( await open( page, EDITORIAL ), 54 );
} );

test( 'before-after: Slider with Editorial has nothing under a picture with content over it', async ( {
	page,
} ) => {
	await page.goto( `/${ EDITORIAL }/` );
	const { root, frame } = await new Comparison( page, 3, true ).ready();
	const picture = await frame.boundingBox();
	const inside = [ root, root.locator( '.gslider-before-after-button' ) ];
	for ( const part of [ ...inside, root.getByText( 'After' ) ] ) {
		const { y, height } = await part.boundingBox();
		expect( y + height ).toBeLessThan( picture.y + picture.height + 1 );
	}
} );

test.describe( 'before-after: Slider with Editorial on a phone', () => {
	test.use( {
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		isMobile: true,
	} );

	test( 'the grip shows, and a swipe sideways moves the divider', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = await open( page, EDITORIAL );
		await expect( comparison.handle ).toHaveCSS( 'opacity', '1' );
		await comparison.swipe(
			await comparison.point( 54 ),
			await comparison.point( 80 )
		);
		await expect
			.poll( async () => Number( await comparison.input.inputValue() ) )
			.toBeGreaterThan( 70 );
	} );
} );

/** What some themes have for all their buttons and inputs. */
const STRICT_THEME = `
	main button, main input {
		width: 100%;
		min-height: 60px;
		text-shadow: 0 1px #000;
		text-transform: uppercase;
	}
	main button:hover, main button:focus { transform: translateY(-4px); }
`;

/** The page of the preset Fade, layout Track. */
const TRACK = 'before-after-preset-fade-track';

for ( const width of [ 1280, 820, 390 ] ) {
	test( `before-after: Fade with Track has its track under the picture at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.goto( `/${ TRACK }/` );
		const placesOf = ( { root } ) =>
			root.evaluate( ( wrapper ) => {
				const find = ( name ) =>
					wrapper.querySelector( `.gslider-before-after-${ name }` );
				const frame = find( 'frame' ).getBoundingClientRect();
				return Object.fromEntries(
					[
						'frame',
						'readout',
						'end.is-before',
						'end.is-after',
						'range',
					].map( ( name ) => {
						const box = find( name ).getBoundingClientRect();
						return [
							name,
							{
								left: Math.round( box.left - frame.left ),
								right: Math.round( frame.right - box.right ),
								top: Math.round( box.top - frame.top ),
								below: Math.round( box.top - frame.bottom ),
								width: box.width,
								height: Math.round( box.height ),
							},
						];
					} )
				);
			} );
		await page.addStyleTag( { content: STRICT_THEME } );
		const comparison = await new Comparison( page ).ready();
		const button = comparison.root.getByRole( 'button', {
			name: 'Before',
		} );
		await button.hover();
		for ( const name of [ 'text-shadow', 'text-transform', 'transform' ] ) {
			await expect( button ).toHaveCSS( name, 'none' );
		}
		const look = await placesOf( comparison );
		const ratio = width === 390 ? 4 / 3 : 16 / 9;
		expect( look.frame.width / look.frame.height ).toBeCloseTo( ratio, 1 );
		await expect( comparison.frame ).toHaveCSS( 'border-radius', '16px' );
		expect( look.readout ).toMatchObject( { left: 14, top: 14 } );
		const before = look[ 'end.is-before' ];
		const after = look[ 'end.is-after' ];
		expect( before ).toMatchObject( { left: 0, below: 14, height: 44 } );
		// As wide as its word, with 44 px or more.
		expect( before.width ).toBeLessThan( 80 );
		expect( after ).toMatchObject( { right: 0, below: 14, height: 44 } );
		expect( look.range ).toMatchObject( { left: 0, right: 0, height: 44 } );

		// Long labels stay beside each other, each in one line.
		const long = await placesOf( await new Comparison( page, 1 ).ready() );
		for ( const side of [ 'before', 'after' ] ) {
			const word = long[ `end.is-${ side }` ];
			expect( word.height ).toBe( 44 );
			expect( word.width ).toBeLessThanOrEqual( long.frame.width / 2 );
		}
		expect(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth
			)
		).toBe( true );
	} );
}

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Fade with Track is filled up to its thumb, and its words show one image, ${ dir }`, async ( {
		page,
	} ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison =
			dir === 'rtl'
				? await openRightToLeft( page, TRACK )
				: await open( page, TRACK );
		const { root, input } = comparison;
		const image = comparison.images.first();
		await expect( image ).toHaveCSS( 'opacity', '0' );
		await expect( input ).toHaveValue( '0' );

		const word = root.getByRole( 'button', { name: 'Before' } );
		const frame = await comparison.frame.boundingBox();
		const box = await word.boundingBox();
		expect( box.x < frame.x + frame.width / 2 ).toBe( dir === 'ltr' );
		// The shorter word is narrower than its button, and still at its end.
		const after = await root
			.getByRole( 'button', { name: 'After' } )
			.evaluate( ( button ) => {
				const text = document.createRange();
				text.selectNodeContents( button );
				const { left, right } = text.getBoundingClientRect();
				return { left, right };
			} );
		expect(
			dir === 'rtl'
				? after.left - frame.x
				: frame.x + frame.width - after.right
		).toBeCloseTo( 0, 0 );
		await word.click();
		await expect( image ).toHaveCSS( 'opacity', '1' );
		await expect( input ).toHaveValue( '100' );

		// The share of the before image, then px from the word "Before".
		await input.fill( '40' );
		const track = await input.boundingBox();
		const [ row ] = await brightnessOf( page, {
			...track,
			y: track.y + track.height / 2,
			height: 1,
		} );
		const fromBefore = dir === 'rtl' ? row.reverse() : row;
		const middle = 14 + ( track.width - 28 ) * 0.6;
		const at = ( place ) => fromBefore[ Math.round( place ) ];
		expect( at( 20 ) ).toBeLessThan( 40 );
		expect( at( middle - 20 ) ).toBeLessThan( 40 );
		// The thumb is dark, with a white ring.
		expect( at( middle ) ).toBeLessThan( 40 );
		for ( const side of [ -1, 1 ] ) {
			const ring = [ 11, 12, 13 ].map( ( far ) =>
				at( middle + side * far )
			);
			expect( Math.max( ...ring ) ).toBeGreaterThan( 230 );
		}
		expect( at( middle + 20 ) ).toBeGreaterThan( 90 );
		expect( at( track.width - 20 ) ).toBeGreaterThan( 90 );
	} );
}

test.describe( 'before-after: Fade with Track on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a finger that goes up scrolls the page', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, TRACK );
		await comparison.scrollWithFinger( 70, 220 );
		await expect( comparison.input ).toHaveValue( '0' );
	} );
} );

test.describe( 'before-after: Fade with Track without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'only the after image shows', async ( { page } ) => {
		const comparison = await open( page, TRACK );
		await expect( comparison.images.first() ).toHaveCSS( 'opacity', '0' );
		await expect(
			comparison.root.locator( '.gslider-before-after-readout' )
		).toHaveText( 'After' );
		await expect( comparison.input ).toBeHidden();
	} );
} );

/** The page of the preset Fade, layout Switch. */
const SWITCH = 'before-after-preset-fade-switch';

for ( const width of [ 1280, 820, 390 ] ) {
	test( `before-after: Fade with Switch has its switch on the picture at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/${ SWITCH }/` );
		await page.addStyleTag( { content: STRICT_THEME } );
		const placeOf = async ( index, name ) => {
			const root = page
				.locator( '.gslider-before-after-wrapper' )
				.nth( index );
			const frame = await root
				.locator( '.gslider-before-after-frame' )
				.boundingBox();
			const box = await root.locator( name ).first().boundingBox();
			return {
				frame,
				...box,
				left: box.x - frame.x,
				right: frame.x + frame.width - box.x - box.width,
				bottom: frame.y + frame.height - box.y - box.height,
			};
		};
		const group = '.gslider-before-after-switch';
		const hold = '.gslider-before-after-hold';
		for ( const [ index, name ] of [
			[ 0, group ],
			[ 1, group ],
			[ 2, hold ],
		] ) {
			const place = await placeOf( index, name );
			const { frame } = place;
			expect( frame.width / frame.height ).toBeCloseTo(
				width === 390 ? 4 / 3 : 16 / 9,
				1
			);
			expect( place.left ).toBeCloseTo( place.right, 0 );
			// The author made these two narrower, too small for buttons on them.
			if ( width === 390 && index > 0 ) {
				expect( frame.width ).toBeLessThan( 220 );
				expect( place.bottom + place.height ).toBeCloseTo( -8, 0 );
				expect( place.width ).toBeCloseTo( frame.width, 0 );
				continue;
			}
			expect( place.bottom ).toBeCloseTo( 12, 0 );
			expect( place.left ).toBeGreaterThanOrEqual( 12 );
			expect( place.y ).toBeGreaterThan( frame.y );
			// As wide as its text, also where a theme fills the line.
			expect( place.width ).toBeLessThan( 480 );
			if ( width === 390 ) {
				expect( place.width ).toBeLessThanOrEqual( 280 );
			}
		}
		const button = await placeOf( 0, `${ group } button` );
		expect( button.width ).toBeGreaterThanOrEqual( 104 );
		expect( button.height ).toBe( 44 );
		// A long text goes on in the next line, inside of its button.
		expect(
			await page
				.locator( `${ group } button` )
				.evaluateAll( ( all ) =>
					all.every(
						( one ) =>
							one.scrollWidth <= one.clientWidth &&
							one.scrollHeight <= one.clientHeight
					)
				)
		).toBe( true );
		await expect(
			page
				.locator( '.gslider-before-after-wrapper' )
				.first()
				.locator( '.gslider-before-after-label' )
		).toHaveCount( 0 );
		// Above a border of 40 px, and under the label of the author.
		const above = await placeOf( 3, group );
		expect( above.bottom ).toBeCloseTo( 52, 0 );
		const label = await placeOf( 3, '.gslider-before-after-label' );
		expect( label.y + label.height ).toBeLessThanOrEqual( above.y - 8 );
		await expect(
			page.locator( '.gslider-before-after-watermark' )
		).toHaveCSS( 'padding-bottom', '108px' );
		const caption = await placeOf( 1, 'figcaption' );
		expect( caption.y ).toBeGreaterThan(
			caption.frame.y + caption.frame.height
		);
	} );
}

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Fade with Switch changes the picture and its pill, ${ dir }`, async ( {
		page,
	} ) => {
		const comparison =
			dir === 'rtl'
				? await openRightToLeft( page, SWITCH )
				: await open( page, SWITCH );
		const { root } = comparison;
		const before = root.getByRole( 'button', { name: 'Before' } );
		const after = root.getByRole( 'button', { name: 'After' } );
		const boxes = [ await before.boundingBox(), await after.boundingBox() ];
		expect( boxes[ 0 ].x < boxes[ 1 ].x ).toBe( dir === 'ltr' );

		/** Which button has the white pill under it, and which image shows. */
		const look = async () => {
			const isWhite = [];
			for ( const { x, y, height } of boxes ) {
				const [ [ color ] ] = await brightnessOf( page, {
					x: x + 9,
					y: y + height / 2,
					width: 1,
					height: 1,
				} );
				isWhite.push( color > 250 );
			}
			const opacity = await comparison.images.evaluateAll( ( all ) =>
				all.map( ( one ) =>
					Number( window.getComputedStyle( one ).opacity )
				)
			);
			return [ ...isWhite, ...opacity ];
		};
		const BEFORE = [ true, false, 1, 0 ];
		const AFTER = [ false, true, 0, 1 ];
		await expect.poll( look ).toEqual( BEFORE );
		await after.click();
		await expect.poll( look ).toEqual( AFTER );
		await before.focus();
		await page.keyboard.press( 'Enter' );
		await expect.poll( look ).toEqual( BEFORE );
		await after.focus();
		await page.keyboard.press( 'Space' );
		await expect.poll( look ).toEqual( AFTER );
		await page.mouse.click( ...( await comparison.point( 20, 20 ) ) );
		await expect.poll( look ).toEqual( BEFORE );
	} );
}

test( 'before-after: Fade with Switch changes softly, and at once with reduced motion', async ( {
	page,
} ) => {
	const { root, images } = await open( page, SWITCH );
	await page.addStyleTag( {
		content: `${ STRICT_THEME } main button { transition: all 0.3s }`,
	} );
	const button = root.getByRole( 'button', { name: 'After' } );
	await button.hover();
	for ( const name of [ 'text-shadow', 'text-transform', 'transform' ] ) {
		await expect( button ).toHaveCSS( name, 'none' );
	}
	const times = async () => [
		await images
			.first()
			.evaluate(
				( image ) => window.getComputedStyle( image ).transitionDuration
			),
		await root
			.locator( '.gslider-before-after-switch' )
			.evaluate(
				( group ) =>
					window.getComputedStyle( group, '::before' )
						.transitionDuration
			),
	];
	expect( await times() ).toEqual( [ '0.36s', '0.32s' ] );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	expect( await times() ).toEqual( [ '0s', '0s' ] );
	await expect( button ).toHaveCSS( 'transition-duration', '0s' );
} );

test( 'before-after: Fade with Switch leaves its whole place on the page while it is open large', async ( {
	page,
} ) => {
	await page.goto( `/${ SWITCH }/` );
	const comparison = await new Comparison( page, 1 ).ready();
	const { root } = comparison;
	const { height } = await root.boundingBox();
	await root.locator( '.gslider-before-after-expand' ).click();
	await expect( root.locator( 'dialog' ) ).toBeVisible();
	expect( ( await root.boundingBox() ).height ).toBeCloseTo( height, 0 );
} );

test.describe( 'before-after: Fade with Switch on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a tap on the picture changes it', async ( { page } ) => {
		const comparison = await open( page, SWITCH );
		await page.touchscreen.tap( ...( await comparison.point( 40, 30 ) ) );
		await expect( comparison.images.first() ).toHaveCSS( 'opacity', '0' );
	} );
} );

/** The page of the preset Spotlight. */
const SPOTLIGHT = 'before-after-preset-spotlight';

/**
 * Where a part of a comparison stands in its frame.
 *
 * @param {Object} root Locator of the block.
 * @param {string} name Class name of the part.
 * @return {Promise<Object>} Its size, and px from the edges of the frame.
 */
const insideOf = async ( root, name ) => {
	const frame = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	const box = await root.locator( name ).boundingBox();
	return {
		frame,
		width: box.width,
		height: box.height,
		left: box.x - frame.x,
		right: frame.x + frame.width - box.x - box.width,
		bottom: frame.y + frame.height - box.y - box.height,
	};
};

const LENS = '.gslider-before-after-lens';
const REVEAL = '.gslider-before-after-reveal';

for ( const [ width, lensSize ] of [
	[ 1280, 240 ],
	[ 820, 200 ],
	[ 390, 130 ],
] ) {
	test( `before-after: Spotlight has its lens and its button on the picture at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/${ SPOTLIGHT }/` );
		const roots = page.locator( '.gslider-before-after-wrapper' );
		const lens = await insideOf( roots.first(), LENS );
		expect( lens.frame.width / lens.frame.height ).toBeCloseTo(
			width === 390 ? 4 / 3 : 16 / 9,
			1
		);
		expect( [ lens.width, lens.height ].map( Math.round ) ).toEqual( [
			lensSize,
			lensSize,
		] );
		expect( lens.left ).toBeCloseTo( lens.right, 0 );
		// The second one has a caption, which keeps its own row.
		for ( const index of [ 0, 1 ] ) {
			const button = await insideOf( roots.nth( index ), REVEAL );
			expect( button.right ).toBeCloseTo( 12, 0 );
			expect( button.bottom ).toBeCloseTo( 12, 0 );
			expect( button.height ).toBeCloseTo( 44, 0 );
			expect( button.left ).toBeGreaterThan( 12 );
		}
		const caption = await insideOf( roots.nth( 1 ), 'figcaption' );
		expect( caption.bottom ).toBeLessThan( 0 );
		// A narrow frame with 30px of border at the right and 40px below.
		const inner = await insideOf( roots.nth( 2 ), REVEAL );
		expect( inner.right ).toBeCloseTo( 42, 0 );
		expect( inner.bottom ).toBeCloseTo( 52, 0 );
		await expect(
			page.locator( '.gslider-before-after-watermark' )
		).toHaveCSS( 'padding-bottom', '64px' );
	} );
}

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Spotlight shows the whole after image with its button, ${ dir }`, async ( {
		page,
	} ) => {
		const { root, images } =
			dir === 'rtl'
				? await openRightToLeft( page, SPOTLIGHT )
				: await open( page, SPOTLIGHT );
		const button = root.locator( REVEAL );
		const place = await insideOf( root, REVEAL );
		const near = dir === 'rtl' ? place.left : place.right;
		expect( near ).toBeCloseTo( 12, 0 );
		// Under the narrow frame too, whose sides are not the same.
		const inner = await insideOf(
			page.locator( '.gslider-before-after-wrapper' ).nth( 2 ),
			REVEAL
		);
		expect( dir === 'rtl' ? inner.left : inner.right ).toBeCloseTo(
			dir === 'rtl' ? 12 : 42,
			0
		);

		/** The cut of the after image, and whether the other one shows. */
		const look = () =>
			images.evaluateAll( ( [ before, after ] ) => [
				window
					.getComputedStyle( after )
					.clipPath.startsWith( 'ellipse(150% 150%' ),
				window.getComputedStyle( before ).visibility,
			] );
		await button.click();
		await expect.poll( look ).toEqual( [ true, 'hidden' ] );
		await expect( root.locator( LENS ) ).toBeHidden();
		// No control that is not seen gets the focus.
		await button.focus();
		await page.keyboard.press( 'Shift+Tab' );
		await expect( button ).not.toBeFocused();
		await expect( root.locator( `${ LENS } :focus` ) ).toHaveCount( 0 );
		await button.focus();
		await page.keyboard.press( 'Enter' );
		await expect.poll( look ).toEqual( [ false, 'visible' ] );
		await expect( root.locator( LENS ) ).toBeVisible();
		await page.keyboard.press( 'Shift+Tab' );
		await expect( root.locator( LENS ) ).toHaveCSS(
			'outline-width',
			'2px'
		);
	} );
}

test( 'before-after: Spotlight opens softly, and at once with reduced motion', async ( {
	page,
} ) => {
	const { root } = await open( page, SPOTLIGHT );
	const figure = root.locator( '.gslider-before-after' );
	const time = () =>
		figure.evaluate(
			( element ) => window.getComputedStyle( element ).transitionDuration
		);
	expect( await time() ).toBe( '0.3s' );
	// As some themes have it for all their buttons.
	await page.addStyleTag( {
		content: `${ STRICT_THEME } main button { transition: all 0.3s }`,
	} );
	const button = root.locator( REVEAL );
	await button.hover();
	for ( const name of [ 'text-shadow', 'text-transform', 'transform' ] ) {
		await expect( button ).toHaveCSS( name, 'none' );
	}
	expect( ( await button.boundingBox() ).height ).toBe( 44 );
	await expect( button ).toHaveCSS( 'transition-duration', '0s' );
	await button.click();
	expect( await time() ).toBe( '0.45s' );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	expect( await time() ).toBe( '0s' );
} );

test( 'before-after: Spotlight leaves its whole place on the page while it is open large', async ( {
	page,
} ) => {
	await page.goto( `/${ SPOTLIGHT }/` );
	const { root } = await new Comparison( page, 1 ).ready();
	const { height } = await root.boundingBox();
	await root.locator( '.gslider-before-after-expand' ).click();
	await expect( root.locator( 'dialog' ) ).toBeVisible();
	expect( ( await root.boundingBox() ).height ).toBeCloseTo( height, 0 );
	const button = await insideOf( root, REVEAL );
	expect( [ button.right, button.bottom ].map( Math.round ) ).toEqual( [
		12, 12,
	] );
} );

test.describe( 'before-after: Spotlight on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a tap on the button is none on the picture, and a finger that goes up scrolls the page', async ( {
		page,
		browserName,
	} ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, SPOTLIGHT );
		const { root, frame } = comparison;
		await root.locator( REVEAL ).tap();
		await expect( root.locator( REVEAL ) ).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		await expect( frame ).not.toHaveAttribute( 'style', /gslider-ba-x/ );
		await root.locator( REVEAL ).tap();
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		await comparison.scrollWithFinger( 10, 220 );
		await expect( frame ).not.toHaveAttribute( 'style', /gslider-ba-x/ );
	} );
} );

/** The page of the preset Side by Side. */
const PAIR = 'before-after-preset-side-by-side';

for ( const [ width, gap ] of [
	[ 1280, 56 ],
	[ 820, 40 ],
	[ 390, 12 ],
] ) {
	test( `before-after: Side by Side has two equal pictures at ${ width } px, larger in the dialog`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { root, images } = await open( page, PAIR );
		const boxes = async () => [
			await images.first().boundingBox(),
			await images.last().boundingBox(),
		];
		const [ before, after ] = await boxes();
		expect( after.y ).toBeCloseTo( before.y, 0 );
		expect( after.height ).toBeCloseTo( before.height, 0 );
		expect( after.x - before.x - before.width ).toBeCloseTo( gap, 0 );
		expect( before.width / before.height ).toBeCloseTo(
			width === 390 ? 3 / 4 : 4 / 3,
			1
		);

		const button = root.locator( '.gslider-before-after-expand' );
		const sign = await button.boundingBox();
		expect( sign.y - after.y ).toBeCloseTo( 12, 0 );
		expect( after.x + after.width - sign.x - sign.width ).toBeCloseTo(
			12,
			0
		);
		await button.click();
		await expect(
			root.locator( '.gslider-before-after-close' )
		).toBeFocused();
		const [ first, second ] = await boxes();
		expect( first.width ).toBeGreaterThan( before.width );
		expect( second.width ).toBeCloseTo( first.width, 0 );
		// One above the other on a phone.
		expect( second.y > first.y + first.height ).toBe( width === 390 );
		await page.keyboard.press( 'Escape' );
		await expect( root.locator( 'dialog' ) ).toBeHidden();
		await expect( button ).toBeFocused();
	} );
}

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Side by Side has its arrow from before to after, ${ dir }`, async ( {
		page,
	} ) => {
		if ( dir === 'rtl' ) {
			await openRightToLeft( page, PAIR );
		} else {
			await open( page, PAIR );
		}
		const roots = page.locator( '.gslider-before-after-wrapper' );
		// The middle of the arrow from that of the gap, and where it points.
		const arrow = ( index ) =>
			roots.nth( index ).evaluate( ( root ) => {
				const [ before, after ] = [
					...root.querySelectorAll( '.gslider-before-after-image' ),
				].map( ( image ) => image.getBoundingClientRect() );
				const frame = root.querySelector(
					'.gslider-before-after-frame'
				);
				const box = frame.getBoundingClientRect();
				const style = window.getComputedStyle( frame, '::before' );
				const [ left, width, bottom, height ] = [
					style.left,
					style.width,
					style.bottom,
					style.height,
				].map( parseFloat );
				return {
					across: Math.round(
						box.left +
							left +
							width / 2 -
							( before.left + after.right ) / 2
					),
					down: Math.round(
						box.bottom -
							bottom -
							height / 2 -
							( after.top + after.bottom ) / 2
					),
					turned: style.scale.startsWith( '-1' ),
					isBeforeLeft: before.left < after.left,
				};
			} );
		const isRight = dir === 'ltr';
		expect( await arrow( 0 ) ).toEqual( {
			across: 0,
			down: 0,
			turned: ! isRight,
			isBeforeLeft: isRight,
		} );
		// The sides of the second one are swapped.
		expect( await arrow( 1 ) ).toMatchObject( {
			down: 0,
			turned: isRight,
			isBeforeLeft: ! isRight,
		} );
		// A long label keeps to one line.
		const [ long, short ] = await roots
			.nth( 1 )
			.locator( '.gslider-before-after-label' )
			.evaluateAll( ( all ) => all.map( ( one ) => one.offsetHeight ) );
		expect( long ).toBe( short );
	} );
}

test.describe( 'before-after: Side by Side without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'both pictures and labels show, and no button', async ( {
		page,
	} ) => {
		await page.goto( `/${ PAIR }/` );
		const root = page.locator( '.gslider-before-after-wrapper' ).first();
		for ( const part of [ 'image', 'label' ] ) {
			const both = root.locator( `.gslider-before-after-${ part }` );
			await expect( both ).toHaveCount( 2 );
			await expect( both.first() ).toBeVisible();
			await expect( both.last() ).toBeVisible();
		}
		await expect( root.locator( 'button:visible' ) ).toHaveCount( 0 );
	} );
} );

/** The page of the preset Case with Hero. */
const CASE_HERO = 'before-after-preset-case-hero';

/** The three comparisons on it. */
const [ AT_START, AT_END, LEANING ] = [ 0, 1, 2 ];

/**
 * Makes both pictures white, which is the worst for white text.
 *
 * @param {Object} page Playwright page.
 */
const whiten = ( page ) =>
	page.route( '**/before-after-1-*.svg*', ( route ) =>
		route.fulfill( {
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="100%" height="100%" fill="#fff"/></svg>',
		} )
	);

/**
 * The contrast of white text on the lightest place behind it.
 *
 * @param {Object} page  Playwright page.
 * @param {Object} root  Locator of the wrapper.
 * @param {string} names Selector of the texts.
 * @return {Promise<number>} The ratio, such as 4.5.
 */
const contrastOf = async ( page, root, names ) => {
	const texts = root.locator( names );
	await texts.evaluateAll( ( all ) =>
		all.forEach( ( text ) =>
			text.style.setProperty( 'color', 'transparent', 'important' )
		)
	);
	const lightest = [];
	for ( const text of await texts.all() ) {
		const rows = await brightnessOf( page, await text.boundingBox() );
		lightest.push( ...rows.map( ( row ) => Math.max( ...row ) ) );
	}
	const share = Math.max( ...lightest ) / 255;
	return 1.05 / ( ( ( share + 0.055 ) / 1.055 ) ** 2.4 + 0.05 );
};

for ( const width of [ 1280, 820, 390 ] ) {
	test( `before-after: Case with Hero has its whole text on a dark layer at ${ width } px, clear of the handle`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await whiten( page );
		await open( page, CASE_HERO );
		for ( const index of [ AT_START, AT_END ] ) {
			const comparison = new Comparison( page, index );
			await comparison.show();
			const { root, frame } = comparison;
			const { height } = await frame.boundingBox();
			expect( height ).toBeGreaterThanOrEqual( 440 );
			expect( height ).toBeLessThanOrEqual( 560 );

			const parts = await root.evaluate( ( wrapper ) => {
				const find = ( name ) =>
					wrapper.querySelector( `.gslider-before-after-${ name }` );
				const lines = ( name ) => {
					const range = document.createRange();
					range.selectNodeContents( find( name ) );
					return new Set(
						[ ...range.getClientRects() ].map( ( { top } ) =>
							Math.round( top )
						)
					).size;
				};
				const room = ( name ) => {
					const element = find( name );
					const style = window.getComputedStyle( element );
					return Math.round(
						( element.clientHeight -
							parseFloat( style.paddingBottom ) ) /
							parseFloat( style.lineHeight )
					);
				};
				return {
					title: [ lines( 'title' ), room( 'title' ) ],
					text: [ lines( 'text' ), room( 'text' ) ],
					button: find( 'button' ).offsetHeight,
				};
			} );
			expect( parts.title ).toEqual( [ 2, 2 ] );
			expect( parts.text[ 0 ] ).toBe( parts.text[ 1 ] );
			expect( parts.button ).toBe( 46 );

			for ( const value of [ 0, 50, 100 ] ) {
				await comparison.input.fill( String( value ) );
				const handle = await comparison.handle.boundingBox();
				const boxes = await root
					.locator(
						'.gslider-before-after-content > :visible, .gslider-before-after-label'
					)
					.evaluateAll( ( all ) =>
						all.map( ( one ) => {
							const { top, bottom } = one.getBoundingClientRect();
							return [ top, bottom ];
						} )
					);
				expect( boxes ).toHaveLength( 6 );
				// Below the labels and above the text, wherever it is.
				for ( const [ top, bottom ] of boxes ) {
					expect(
						bottom <= handle.y || top >= handle.y + handle.height
					).toBe( true );
				}
			}
			expect(
				await contrastOf(
					page,
					root,
					'.gslider-before-after-content > :is(p, h3)'
				)
			).toBeGreaterThan( 8 );
		}
	} );

	test( `before-after: Case with Hero has the pause button beside the text at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await open( page, CASE_HERO );
		await page.addStyleTag( {
			content: `${ STRICT_THEME } main a { width: 100%; transform: translateY(-4px); }`,
		} );
		for ( const index of [ AT_START, AT_END ] ) {
			const root = page
				.locator( '.gslider-before-after-wrapper' )
				.nth( index );
			await root.scrollIntoViewIfNeeded();
			const box = ( name ) => root.locator( name ).boundingBox();
			const pause = await box( '.gslider-play-pause' );
			const link = await box( '.gslider-before-after-button' );
			const frame = await box( '.gslider-before-after-frame' );
			expect( [ pause.width, pause.height ] ).toEqual( [ 44, 44 ] );
			expect( pause.y + 22 ).toBeCloseTo( link.y + link.height / 2, 0 );
			const isAtStart = index === AT_END && width > 390;
			if ( isAtStart ) {
				expect( pause.x + 44 ).toBeLessThan( link.x );
			} else {
				expect( pause.x ).toBeGreaterThan( link.x + link.width );
			}
			const edge = { 1280: 36, 820: 28, 390: 20 }[ width ];
			expect(
				isAtStart
					? pause.x - frame.x
					: frame.x + frame.width - pause.x - 44
			).toBeCloseTo( edge, 0 );
		}
		// The dark ring of the focus, which shows on a light picture.
		const button = page.locator( '.gslider-play-pause' ).first();
		await button.focus();
		await page.keyboard.press( 'Shift+Tab' );
		await page.keyboard.press( 'Tab' );
		await expect( button ).toBeFocused();
		await expect( button ).toHaveCSS(
			'box-shadow',
			'rgb(17, 28, 45) 0px 0px 0px 4px'
		);
	} );

	test( `before-after: Case with Hero has room for a long title beside a seam that leans at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.route( '**/before-after-1-*.svg*', ( route ) =>
			route.fulfill( {
				contentType: 'image/svg+xml',
				body: `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="100%" height="100%" fill="${
					route.request().url().includes( 'before.svg' )
						? '#333'
						: '#fff'
				}"/></svg>`,
			} )
		);
		await open( page, CASE_HERO );
		const comparison = new Comparison( page, LEANING );
		await comparison.show();
		const { root, frame } = comparison;
		// Every line of the title, and the frame is higher for it.
		const lines = await root
			.locator( '.gslider-before-after-title' )
			.evaluate(
				( title ) =>
					title.offsetHeight /
					parseFloat( window.getComputedStyle( title ).lineHeight )
			);
		expect( lines ).toBeCloseTo( 4, 1 );
		const stage = await root
			.locator( '.gslider-before-after-stage' )
			.boundingBox();
		expect( stage.height ).toBeGreaterThan( width === 390 ? 480 : 440 );
		expect( ( await frame.boundingBox() ).height ).toBeCloseTo(
			stage.height,
			0
		);

		// The arrow, in the first line of a button with more than one.
		const link = await root
			.locator( '.gslider-before-after-button' )
			.boundingBox();
		const arrow = await brightnessOf( page, {
			x: link.x + link.width - 40,
			y: link.y + 12,
			width: 18,
			height: 22,
		} );
		expect( Math.min( ...arrow.flat() ) ).toBeLessThan( 100 );

		// The handle is on the seam: halfway between the places above and below.
		// The dark layer of a phone, which goes with the box, would hide it.
		await root
			.locator( '.gslider-before-after-content' )
			.evaluate( ( box ) => {
				box.style.visibility = 'hidden';
			} );
		const handle = await comparison.handle.boundingBox();
		const { x, width: whole } = await frame.boundingBox();
		const seam = [];
		for ( const y of [ handle.y - 8, handle.y + handle.height + 8 ] ) {
			const [ row ] = await brightnessOf( page, {
				x,
				y,
				width: whole,
				height: 1,
			} );
			seam.push( row.findLastIndex( ( light ) => light < 90 ) );
		}
		expect( seam[ 0 ] ).toBeGreaterThan( seam[ 1 ] );
		expect(
			Math.abs( ( seam[ 0 ] + seam[ 1 ] ) / 2 - ( handle.x + 22 - x ) )
		).toBeLessThan( 4 );
	} );
}

for ( const width of [ 194, 279, 311 ] ) {
	test( `before-after: Case with Hero has whole words in a picture of ${ width } px`, async ( {
		page,
	} ) => {
		await open( page, CASE_HERO );
		await page.addStyleTag( {
			content: `main .gslider-before-after-wrapper { width: ${ width }px; }`,
		} );
		for ( const index of [ AT_START, AT_END ] ) {
			const root = page
				.locator( '.gslider-before-after-wrapper' )
				.nth( index );
			await root.scrollIntoViewIfNeeded();
			const box = ( name ) => root.locator( name ).first().boundingBox();
			const frame = await box( '.gslider-before-after-frame' );
			expect( frame.width ).toBeCloseTo( width, 0 );
			const link = await box( '.gslider-before-after-button' );
			// One line.
			expect( link.height ).toBe( 46 );
			const inset = width < 280 ? 16 : 36;
			expect( link.x - frame.x ).toBeCloseTo( inset, 0 );
			await expect(
				root.locator( '.gslider-before-after-title' )
			).toHaveCSS( 'font-size', width < 280 ? '22px' : '40px' );

			const pause = await box( '.gslider-play-pause' );
			if ( width < 280 ) {
				expect( pause.y - frame.y ).toBeCloseTo( 12, 0 );
			} else {
				expect( pause.x ).toBeGreaterThan( link.x + link.width );
				expect( pause.y + 22 ).toBeCloseTo( link.y + 23, 0 );
			}
			// In view, no label is under a button.
			const controls = [ pause ];
			if ( index === AT_END ) {
				controls.push( await box( '.gslider-before-after-expand' ) );
			}
			for ( const name of [ 'before', 'after' ] ) {
				const label = await box(
					`.gslider-before-after-label.is-${ name }`
				);
				controls.forEach( ( one ) =>
					expect(
						label.x + label.width <= one.x ||
							label.x >= one.x + one.width ||
							label.y + label.height <= one.y ||
							label.y >= one.y + one.height
					).toBe( true )
				);
			}
		}
	} );
}

test( 'before-after: Case with Hero has room for its text in the column of a post', async ( {
	page,
} ) => {
	const { root } = await open( page, CASE_HERO );
	await page.addStyleTag( {
		content: 'main .gslider-before-after-wrapper { width: 645px; }',
	} );
	const box = root.locator( '.gslider-before-after-content' );
	// 40 % would be 258 px.
	await expect( box ).toHaveCSS( 'width', '400px' );

	// With a divider that goes up and down, a narrow picture keeps its ratio,
	// and the text is below it.
	await page.setViewportSize( { width: 390, height: 844 } );
	await root.evaluate( ( { classList, style } ) => {
		classList.add( 'is-vertical-mobile' );
		style.setProperty( 'width', '330px', 'important' );
	} );
	const frame = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	expect( frame.width / frame.height ).toBeCloseTo( 4 / 3, 1 );
	expect( ( await box.boundingBox() ).y ).toBeGreaterThanOrEqual(
		frame.y + frame.height - 1
	);
} );

test( 'before-after: Case with Hero moves beside its text, waits after a drag, and stops for good with the button', async ( {
	page,
} ) => {
	const comparison = await open( page, CASE_HERO );
	const { root } = comparison;
	const place = async () => ( await comparison.look() ).before;
	const watch = async ( time ) => {
		const seen = [];
		for ( const end = Date.now() + time; Date.now() < end;  ) {
			seen.push( await place() );
			await page.waitForTimeout( 100 );
		}
		return [ Math.min( ...seen ), Math.max( ...seen ) ];
	};
	// Six seconds from one end to the other.
	const [ least, most ] = await watch( 13000 );
	expect( least ).toBeGreaterThanOrEqual( 56 );
	expect( least ).toBeLessThan( 60 );
	expect( most ).toBeLessThanOrEqual( 90 );
	expect( most ).toBeGreaterThan( 86 );

	const { mouse } = page;
	const handle = await comparison.handle.boundingBox();
	await mouse.move( handle.x + 22, handle.y + 22 );
	await mouse.down();
	await mouse.move( ...( await comparison.point( 30 ) ), { steps: 5 } );
	await mouse.up();
	await mouse.move( 1, 1 );
	await comparison.expectAt( 30 );
	expect( await watch( 2000 ) ).toEqual( [ 30, 30 ] );
	await expect.poll( place, { timeout: 8000 } ).toBeGreaterThan( 32 );

	await root.locator( '.gslider-play-pause' ).click();
	await mouse.move( 1, 1 );
	const [ from, to ] = await watch( 5000 );
	expect( from ).toBe( to );
} );

test( 'before-after: Case with Hero turns its text and its layer around, and rests with reduced motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await whiten( page );
	const sides = async () => {
		const { frame, root } = new Comparison( page, AT_START );
		await frame.scrollIntoViewIfNeeded();
		const { x, y, width, height } = await frame.boundingBox();
		// Between the labels and the text, one px high.
		const [ row ] = await brightnessOf( page, {
			x,
			y: y + height / 3,
			width,
			height: 1,
		} );
		const text = await root
			.locator( '.gslider-before-after-title' )
			.boundingBox();
		return {
			isLeftDark: row[ 10 ] < 90,
			isRightDark: row[ row.length - 10 ] < 90,
			isTextLeft: text.x + text.width / 2 < x + width / 2,
			arrow: await root
				.locator( '.gslider-before-after-button' )
				.evaluate(
					( link ) =>
						window.getComputedStyle( link, '::before' ).scale
				),
		};
	};
	const comparison = await open( page, CASE_HERO );
	await comparison.expectAt( 73 );
	await expect(
		comparison.root.locator( '.gslider-play-pause' )
	).toBeHidden();
	expect( await sides() ).toEqual( {
		isLeftDark: true,
		isRightDark: false,
		isTextLeft: true,
		arrow: 'none',
	} );
	await openRightToLeft( page, CASE_HERO );
	expect( await sides() ).toEqual( {
		isLeftDark: false,
		isRightDark: true,
		isTextLeft: false,
		arrow: '-1 1',
	} );
} );

for ( const [ slug, from, name ] of [
	[ SWITCH, 4, '.gslider-before-after-switch' ],
	[ SPOTLIGHT, 3, REVEAL ],
] ) {
	test( `before-after: a button on the picture stands under a small one: ${ slug }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		await page.goto( `/${ slug }/` );
		await page.addStyleTag( { content: STRICT_THEME } );
		const blocks = page.locator( '.gslider-before-after-wrapper' );
		for ( const index of [ from, from + 1 ] ) {
			const root = blocks.nth( index );
			await root.scrollIntoViewIfNeeded();
			const figure = root.locator( '.gslider-before-after' ).first();
			const place = await insideOf( figure, name );
			const caption = await figure
				.locator( '.gslider-before-after-caption' )
				.boundingBox();
			expect( place.frame.width ).toBeGreaterThan( 100 );
			expect( place.frame.width ).toBeLessThan( 200 );
			expect( place.left ).toBeCloseTo( 0, 0 );
			expect( place.right ).toBeCloseTo( 0, 0 );
			// 8px below, and then the caption.
			expect( place.bottom + place.height ).toBeCloseTo( -8, 0 );
			expect( caption.y ).toBeGreaterThanOrEqual(
				place.frame.y + place.frame.height + 8 + place.height
			);
		}
		// In a Row it fills the place, with the button on the picture.
		const wide = await insideOf( blocks.nth( from + 2 ), name );
		expect( wide.frame.width ).toBeGreaterThan( 300 );
		expect( wide.bottom ).toBeCloseTo( 12, 0 );
	} );
}

/**
 * Answers with no picture. A failed request would be an error in the console.
 *
 * @param {Object} route Playwright route.
 */
const noPicture = ( route ) =>
	route.fulfill( { contentType: 'text/html', body: 'Gone' } );

/**
 * Opens a page on which one side of every comparison has no file.
 *
 * @param {Object} page Playwright page.
 * @param {string} slug The page.
 * @param {string} side The side: `before` or `after`.
 * @return {Object} Locators of the first comparison.
 */
const openWithout = async ( page, slug, side ) => {
	await page.route( `**/before-after-1-${ side }.svg`, noPicture );
	await page.goto( `/${ slug }/` );
	const figure = page.locator( '.gslider-before-after' ).first();
	await figure.scrollIntoViewIfNeeded();
	return {
		figure,
		image: figure.locator( '.gslider-before-after-image:visible' ),
	};
};

for ( const [ slug, side ] of [
	[ 'before-after', 'before' ],
	[ 'before-after', 'after' ],
	[ 'before-after-switch', 'before' ],
	[ 'before-after-spotlight', 'after' ],
	[ 'before-after-side-by-side', 'before' ],
	[ 'before-after-carousel', 'before' ],
	[ 'before-after-preset-collection-gallery', 'after' ],
] ) {
	test( `${ slug } without its ${ side } image shows the other one as a plain picture`, async ( {
		page,
	} ) => {
		const { figure, image } = await openWithout( page, slug, side );
		await expect( image ).toHaveCount( 1 );
		const other = side === 'before' ? 'after' : 'before';
		await expect( image ).toHaveAttribute(
			'src',
			new RegExp( `before-after-1-${ other }` )
		);
		await expect( image ).toHaveCSS( 'clip-path', 'none' );
		await expect( image ).toHaveCSS( 'opacity', '1' );
		const controls = figure.locator(
			':is(input, button, .gslider-before-after-label, .gslider-before-after-divider):visible'
		);
		await expect( controls ).toHaveCount( 0 );

		// It fills the frame.
		const frame = figure.locator( '.gslider-before-after-frame' );
		const { width, height } = await frame.boundingBox();
		const box = await image.boundingBox();
		expect( Math.abs( box.width - width ) ).toBeLessThanOrEqual( 1 );
		expect( Math.abs( box.height - height ) ).toBeLessThanOrEqual( 1 );

		// A script loads the missing one after all.
		await page.unrouteAll( { behavior: 'ignoreErrors' } );
		await figure
			.locator( '.is-missing' )
			.evaluate( ( element ) => ( element.src += '?again' ) );
		await expect( image ).toHaveCount( 2 );
		await expect( controls ).not.toHaveCount( 0 );
	} );
}

test( 'an image that failed before the script ran is missing, and one that has loaded is not', async ( {
	page,
} ) => {
	let start;
	const isHeld = new Promise( ( resolve ) => ( start = resolve ) );
	await page.route( '**/before-after/view.js*', async ( route ) => {
		await isHeld;
		await route.continue();
	} );
	await page.route( '**/before-after-1-before.svg', noPicture );
	await page.goto( '/before-after-expand/', { waitUntil: 'commit' } );
	const [ before, after ] = [ 0, 1 ].map( ( index ) =>
		page.locator( '.gslider-before-after-image' ).nth( index )
	);
	// Safari asks for a lazy one only after the scripts.
	await before.evaluate( ( element ) => {
		element.loading = 'eager';
	} );
	await expect
		.poll( () => before.evaluate( ( { complete } ) => complete ) )
		.toBe( true );
	start();
	await expect( before ).toBeHidden();

	// The larger file of the large view is not there.
	await page.unrouteAll( { behavior: 'ignoreErrors' } );
	await page.reload();
	await page.locator( '.gslider-before-after-expand' ).first().click();
	const dialog = page.locator( 'dialog[open]' );
	await expect( dialog ).toHaveCount( 1 );
	// Only a picture that has loaded stays.
	await before.evaluate( ( element ) => element.decode() );
	await before.evaluate(
		( element ) =>
			new Promise( ( resolve ) => {
				element.addEventListener( 'error', resolve );
				element.src = 'data:image/png,gone';
			} )
	);
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toHaveCount( 0 );
	await expect( before ).toBeVisible();
	await expect( after ).toBeVisible();
	await expect(
		page.locator( '.gslider-before-after-expand' ).first()
	).toBeFocused();
} );

/** The page of the preset Collection with Gallery, and what is on it. */
const GALLERY = 'before-after-preset-collection-gallery';
const [
	GALLERY_OF_SEVEN,
	MIRRORED_GALLERY,
	GALLERY_OF_THREE,
	GALLERY_WITHOUT_RATIO,
] = [ 0, 1, 2, 5 ];

/**
 * A gallery on its page.
 *
 * @param {Object} page  Playwright page.
 * @param {number} index Which one.
 * @return {Object} Locators, and a function that measures the pictures.
 */
const galleryOn = ( page, index ) => {
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	return {
		root,
		filter: root.locator( '.gslider-before-after-filter' ),
		cases: root.locator( '.gslider-before-after-case' ),
		expand: root.locator( '.gslider-before-after-expand' ),
		pictures: () =>
			root
				.locator( '.gslider-before-after-frame:visible' )
				.evaluateAll( ( frames ) =>
					frames.map( ( frame ) => {
						const box = frame.getBoundingClientRect();
						return {
							left: Math.round( box.left ),
							top: Math.round( box.top ),
							width: Math.round( box.width ),
							ratio: box.width / box.height,
						};
					} )
				),
	};
};

for ( const [ width, columns, gap ] of [
	[ 1280, 3, 24 ],
	[ 820, 2, 20 ],
	[ 390, 1, 24 ],
] ) {
	test( `before-after: Collection with Gallery has ${ columns } columns at ${ width } px, with every number of cases`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/${ GALLERY }/` );
		for ( const [ index, count ] of [ 7, 4, 3, 2 ].entries() ) {
			const pictures = await galleryOn( page, index ).pictures();
			expect( pictures ).toHaveLength( count );
			// The last row keeps the width of a column.
			expect( new Set( pictures.map( ( one ) => one.width ) ).size ).toBe(
				1
			);
			expect( pictures[ 0 ].ratio ).toBeCloseTo( 4 / 3, 1 );
			// The last two have no room for three columns.
			const most = index < 2 ? columns : Math.min( columns, 2 );
			expect(
				pictures.filter( ( { top } ) => top === pictures[ 0 ].top )
			).toHaveLength( Math.min( count, most ) );
		}
		const { root, filter, pictures } = galleryOn( page, GALLERY_OF_SEVEN );
		const [ first, second ] = await pictures();
		if ( columns > 1 ) {
			expect(
				Math.abs( second.left - first.left - first.width - gap )
			).toBeLessThanOrEqual( 1 );
		}

		// A narrow place in a wide window has one, with and without a ratio.
		if ( columns === 3 ) {
			for ( const index of [ GALLERY_OF_THREE, GALLERY_WITHOUT_RATIO ] ) {
				const narrow = galleryOn( page, index );
				await narrow.root.evaluate( ( element ) => {
					element.style.width = '500px';
				} );
				expect(
					( await narrow.pictures() ).map( ( one ) => one.width )
				).toEqual( [ 500, 500, 500 ] );
			}
		}

		// The buttons take a press on 44px, in one row on a phone.
		const button = filter.getByRole( 'button' );
		for ( const box of await button.evaluateAll( ( all ) =>
			all.map( ( one ) => one.getBoundingClientRect().toJSON() )
		) ) {
			expect( box.height ).toBeGreaterThanOrEqual( 44 );
		}
		const { scrollable, isRow } = await filter.evaluate( ( row ) => ( {
			scrollable: row.scrollWidth > row.clientWidth,
			isRow: row.clientHeight < 60,
		} ) );
		expect( [ scrollable, isRow ] ).toEqual( [
			width === 390,
			width !== 820,
		] );
		expect( await isPageAsWide( page ) ).toBe( true );

		// The last one comes into view by keyboard.
		await button.last().focus();
		await expect( button.last() ).toBeInViewport( { ratio: 0.99 } );

		// No category, no row and no space for one.
		const plain = galleryOn( page, GALLERY_OF_THREE );
		await expect( plain.filter ).toHaveCount( 0 );
		expect( ( await plain.pictures() )[ 0 ].top ).toBe(
			Math.round( ( await plain.root.boundingBox() ).y )
		);
		const label = root.locator( '.gslider-before-after-label' ).first();
		expect( ( await label.boundingBox() ).height ).toBeCloseTo( 20, 0 );
	} );
}

test( 'before-after: Collection with Gallery closes up for a category, and the large view stays in it', async ( {
	page,
} ) => {
	await page.goto( `/${ GALLERY }/` );
	const { root, filter, cases, expand, pictures } = galleryOn(
		page,
		GALLERY_OF_SEVEN
	);
	await expect( filter ).toBeVisible();
	const columns = async () =>
		( await pictures() ).map( ( { left, width } ) => [ left, width ] );
	const all = await columns();
	await filter.getByRole( 'button', { name: /^Outside/ } ).click();
	expect( await columns() ).toEqual( all.slice( 0, 2 ) );

	await cases.nth( 1 ).hover();
	await expect( expand.nth( 1 ) ).toHaveCSS( 'opacity', '1' );
	await expand.nth( 1 ).click();
	const dialog = page.locator( 'dialog[open]' );
	await expect( dialog.getByRole( 'slider' ) ).toBeFocused();
	const title = dialog.getByRole( 'heading' );
	const next = dialog.getByRole( 'button', { name: 'Next case' } );
	await expect( title ).toHaveText( 'Garden' );
	await next.click();
	await expect( title ).toHaveText( 'Terrace' );
	await next.click();
	await expect( title ).toHaveText( 'Garden' );
	await page.keyboard.press( 'Escape' );
	await expect( expand.nth( 1 ) ).toBeFocused();

	// A category with one case has nowhere to go.
	await filter.getByRole( 'button', { name: /^Facades/ } ).click();
	expect( await columns() ).toEqual( all.slice( 0, 1 ) );
	await cases.nth( 5 ).hover();
	await expand.nth( 5 ).click();
	await expect( title ).toHaveText( 'Roof' );
	await expect( next ).toBeHidden();
	await page.keyboard.press( 'Escape' );
	await expect( root.locator( 'dialog[open]' ) ).toHaveCount( 0 );
} );

test( 'before-after: Collection with Gallery shows the button of the large view on hover and focus, and always with a touch screen', async ( {
	page,
	browser,
} ) => {
	await page.goto( `/${ GALLERY }/` );
	const { cases, expand } = galleryOn( page, GALLERY_OF_SEVEN );
	const opacity = ( place, value ) =>
		expect( expand.nth( place ) ).toHaveCSS( 'opacity', value );
	await opacity( 0, '0' );
	await cases.first().hover();
	await opacity( 0, '1' );
	await opacity( 1, '0' );
	await expand.nth( 1 ).focus();
	await opacity( 1, '1' );
	const area = await expand.first().evaluate( ( button ) => {
		const { width, height } = window.getComputedStyle( button, '::after' );
		return [ button.offsetWidth, width, height ];
	} );
	expect( area ).toEqual( [ 28, '44px', '44px' ] );

	// As wide as a laptop, and with a finger.
	const context = await browser.newContext( {
		viewport: { width: 1280, height: 800 },
		hasTouch: true,
	} );
	const laptop = await context.newPage();
	await laptop.goto( `/${ GALLERY }/` );
	const touched = galleryOn( laptop, GALLERY_OF_SEVEN ).expand.last();
	await expect( touched ).toHaveCSS( 'opacity', '1' );
	await touched.tap();
	await expect( laptop.locator( 'dialog[open]' ) ).toBeVisible();
	await context.close();
} );

test( 'before-after: Collection with Gallery is mirrored, and scrolls its categories the other way', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	await page.goto( `/${ GALLERY }/` );
	const { filter, expand, pictures } = galleryOn( page, MIRRORED_GALLERY );
	const [ first, second ] = await pictures();
	expect( first.left ).toBeGreaterThan( second.left );
	const left = async ( locator ) => ( await locator.boundingBox() ).x;
	const buttons = filter.getByRole( 'button' );
	expect( await left( buttons.first() ) ).toBeGreaterThan(
		await left( buttons.nth( 1 ) )
	);
	expect(
		Math.abs( ( await left( expand.first() ) ) - first.left - 12 )
	).toBeLessThan( 1 );

	await page.setViewportSize( { width: 280, height: 700 } );
	await buttons.last().focus();
	expect(
		await filter.evaluate( ( { scrollLeft } ) => scrollLeft )
	).toBeLessThan( 0 );
} );

test( 'before-after: Collection with Gallery keeps its look on a dark page and in a strict theme', async ( {
	page,
} ) => {
	await page.goto( `/${ GALLERY }/` );
	await page.addStyleTag( {
		content: `${ STRICT_THEME } body { background: #111; color: #eee; }`,
	} );
	const { filter, expand } = galleryOn( page, GALLERY_OF_SEVEN );
	const [ all, other ] = [ 0, 1 ].map( ( place ) =>
		filter.getByRole( 'button' ).nth( place )
	);
	await expect( all ).toHaveCSS( 'background-color', 'rgb(14, 18, 22)' );
	await expect( all ).toHaveCSS( 'text-decoration-line', 'underline' );
	await expect( other ).toHaveCSS( 'background-color', 'rgb(255, 255, 255)' );
	await expect( other ).toHaveCSS( 'color', 'rgb(48, 54, 61)' );
	expect( ( await other.boundingBox() ).height ).toBe( 44 );
	expect( ( await expand.first().boundingBox() ).height ).toBe( 28 );
} );

/** The page of the preset Collection with Cards, and what is on it. */
const CARDS = 'before-after-preset-collection-cards';
const [ WIDE_CARDS, CARDS_IN_TEXT, CARDS_WITH_GAPS, SINGLE_CARD ] = [
	0, 1, 2, 3,
];

/**
 * Where the parts of each card are.
 *
 * @param {Object} block Locator of the block.
 * @return {Promise<Object[]>} One for each card, `null` for a part it has not.
 */
const cardsOf = ( block ) =>
	block.locator( '.gslider-before-after-case' ).evaluateAll( ( cards ) =>
		cards.map( ( card ) => {
			const place = ( element ) => {
				const box = element?.getBoundingClientRect();
				return box
					? {
							left: Math.round( box.left ),
							right: Math.round( box.right ),
							top: Math.round( box.top ),
							bottom: Math.round( box.bottom ),
					  }
					: null;
			};
			const find = ( name ) =>
				place(
					card.querySelector( `.gslider-before-after-${ name }` )
				);
			return {
				card: place( card ),
				frame: find( 'frame' ),
				title: find( 'title' ),
				content: find( 'content' ),
				button: find( 'button' ),
				rows: [ ...card.querySelectorAll( 'dl > div' ) ].map( place ),
				label: place( card.querySelector( 'dt' ) ),
				value: place( card.querySelector( 'dd' ) ),
			};
		} )
	);

for ( const [ width, index, columns ] of [
	[ 1280, WIDE_CARDS, 3 ],
	[ 1280, CARDS_IN_TEXT, 2 ],
	[ 820, WIDE_CARDS, 2 ],
] ) {
	test( `before-after: Collection with Cards has ${ columns } columns and one line of facts at ${ width } px, block ${ index }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/${ CARDS }/` );
		const block = page
			.locator( '.gslider-before-after-wrapper' )
			.nth( index );
		const cards = await cardsOf( block );
		const line = cards.filter(
			( { card } ) => card.top === cards[ 0 ].card.top
		);
		expect( line ).toHaveLength( columns );
		expect( line[ 1 ].card.left - line[ 0 ].card.right ).toBe( 20 );
		for ( const { card, frame, rows, button, label, value } of line ) {
			expect( card.bottom ).toBe( line[ 0 ].card.bottom );
			// From edge to edge, inside of the thin border.
			expect( [
				frame.left - card.left,
				card.right - frame.right,
				frame.top - card.top,
			] ).toEqual( [ 1, 1, 1 ] );
			expect(
				( frame.right - frame.left ) / ( frame.bottom - frame.top )
			).toBeCloseTo( 3 / 2, 1 );
			expect( rows ).toHaveLength( 2 );
			expect( rows.map( ( { top } ) => top ) ).toEqual(
				line[ 0 ].rows.map( ( { top } ) => top )
			);
			expect( label.left - card.left ).toBe( 25 );
			expect( card.right - value.right ).toBe( 25 );
			expect( button.bottom - button.top ).toBe( 44 );
		}
	} );
}

test( 'before-after: Collection with Cards leaves no gap for a missing part, and one case is one card', async ( {
	page,
} ) => {
	await page.goto( `/${ CARDS }/` );
	const blocks = page.locator( '.gslider-before-after-wrapper' );
	const [ noFacts, noLink, noText, caption ] = await cardsOf(
		blocks.nth( CARDS_WITH_GAPS )
	);
	// The link is where it is in the card beside it.
	const end = ( { card, button } ) => card.bottom - button.bottom;
	expect( end( noFacts ) ).toBe( end( noText ) );
	expect( noLink.card.bottom - noLink.rows[ 1 ].bottom ).toBe( 25 );
	expect( noText.rows[ 0 ].top ).toBeGreaterThanOrEqual(
		noText.frame.bottom + 22
	);
	expect( caption.content ).toBe( null );
	const text = blocks
		.nth( CARDS_WITH_GAPS )
		.locator( '.gslider-before-after-caption' );
	expect( ( await text.boundingBox() ).x ).toBeGreaterThanOrEqual(
		caption.card.left
	);
	await expect( text ).toHaveCSS( 'padding-left', '24px' );

	// As the buttons of the categories do it.
	const last = blocks
		.nth( CARDS_WITH_GAPS )
		.locator( '.gslider-before-after-case' )
		.last();
	await last.evaluate( ( card ) => card.toggleAttribute( 'hidden', true ) );
	await expect( last ).toBeHidden();

	const single = blocks.nth( SINGLE_CARD );
	const [ one, ...others ] = await cardsOf( single );
	expect( others ).toEqual( [] );
	const { width } = await single.boundingBox();
	expect( one.card.right - one.card.left ).toBe( Math.round( width ) );
	expect( one.rows[ 0 ].top - one.title.bottom ).toBeLessThan( 60 );
} );

test( 'before-after: Collection with Cards keeps its look on a dark page and in a strict theme, with whole focus rings', async ( {
	page,
} ) => {
	await page.goto( `/${ CARDS }/` );
	await page.addStyleTag( {
		content: `${ STRICT_THEME }
			body { background: #111; color: #eee; }
			main p, main h3, main dl, main dd, main figure { margin: 20px; color: #fafafa; }
			main a { width: 100%; color: #ffd54a; transform: translateY(-4px); }`,
	} );
	const card = page.locator( '.gslider-before-after-case' ).first();
	const colorOf = ( name ) => expect( card.locator( name ).first() );
	const [ ink, gray ] = [ 'rgb(14, 18, 22)', 'rgb(92, 101, 112)' ];
	await expect( card ).toHaveCSS( 'background-color', 'rgb(255, 255, 255)' );
	await colorOf( '.gslider-before-after-title' ).toHaveCSS( 'color', ink );
	await colorOf( 'dt' ).toHaveCSS( 'color', ink );
	await colorOf( 'dd' ).toHaveCSS( 'color', ink );
	await colorOf( '.gslider-before-after-button' ).toHaveCSS( 'color', ink );
	await colorOf( '.gslider-before-after-eyebrow' ).toHaveCSS( 'color', gray );
	await colorOf( '.gslider-before-after-text' ).toHaveCSS( 'color', gray );

	// The ring takes 6px around, and the card cuts what is outside of it.
	const isInside = ( name, outer ) =>
		card.evaluate(
			( element, [ inner, around ] ) => {
				const box = element
					.querySelector( inner )
					.getBoundingClientRect();
				const limit = (
					around ? element.querySelector( around ) : element
				).getBoundingClientRect();
				return (
					box.left - 6 >= limit.left &&
					box.right + 6 <= limit.right &&
					box.top - 6 >= limit.top &&
					box.bottom + 6 <= limit.bottom
				);
			},
			[ name, outer ]
		);
	const input = card.locator( '.gslider-before-after-range' );
	for ( const value of [ '0', '100' ] ) {
		await input.fill( value );
		expect(
			await isInside(
				'.gslider-before-after-handle',
				'.gslider-before-after-frame'
			)
		).toBe( true );
	}
	expect( await isInside( '.gslider-before-after-button' ) ).toBe( true );

	// Its label is small, and a press beside the handle takes it.
	const label = card.locator( '.gslider-before-after-label' ).first();
	expect( ( await label.boundingBox() ).height ).toBeCloseTo( 20, 0 );
	await input.fill( '50' );
	const area = await card
		.locator( '.gslider-before-after-divider' )
		.evaluate( ( divider ) => {
			const { width, height } = window.getComputedStyle(
				divider,
				'::after'
			);
			return [ width, height ];
		} );
	expect( area ).toEqual( [ '44px', '44px' ] );
} );

for ( const direction of [ 'ltr', 'rtl' ] ) {
	test( `before-after: Collection with Cards goes the way of the text: ${ direction }`, async ( {
		page,
	} ) => {
		await page.goto( `/${ CARDS }/` );
		const block = page
			.locator( '.gslider-before-after-wrapper' )
			.nth( WIDE_CARDS );
		await block.evaluate( ( root, dir ) => {
			root.parentElement.dir = dir;
		}, direction );
		const isMirrored = direction === 'rtl';
		const [ first, second ] = await cardsOf( block );
		expect( first.card.left > second.card.left ).toBe( isMirrored );
		expect( first.label.left > first.value.left ).toBe( isMirrored );
		const turned = await block
			.locator( '.gslider-before-after-button' )
			.first()
			.evaluate(
				( link ) => window.getComputedStyle( link, '::after' ).scale
			);
		expect( turned ).toBe( isMirrored ? '-1 1' : 'none' );
	} );
}

test.describe( 'before-after: Collection with Cards on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'is a row: a swipe on a picture moves it, the handle drags', async ( {
		page,
		browserName,
	} ) => {
		await page.goto( `/${ CARDS }/` );
		const block = page
			.locator( '.gslider-before-after-wrapper' )
			.nth( WIDE_CARDS );
		const list = block.locator( '.gslider-before-after-cases' );
		const row = await list.boundingBox();
		const [ one, two ] = await cardsOf( block );
		// The edge of the next card shows, less the gap.
		expect( Math.round( row.x + row.width ) - two.card.left ).toBe( 24 );
		expect( two.card.left - one.card.right ).toBe( 12 );
		expect( await isPageAsWide( page ) ).toBe( true );
		// The shadow has room, and the ring of the link goes around it.
		expect( row.y + row.height - one.card.bottom ).toBeGreaterThan( 16 );
		const link = block.locator( '.gslider-before-after-button' ).first();
		await block.getByRole( 'slider' ).first().focus();
		await page.keyboard.press(
			browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
		);
		await expect( link ).toBeFocused();
		await expect( link ).toHaveCSS( 'outline-offset', '2px' );

		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = new Comparison(
			page,
			0,
			false,
			'.gslider-before-after-case'
		);
		await comparison.ready();
		const across = () => list.evaluate( ( { scrollLeft } ) => scrollLeft );
		await comparison.swipe(
			await comparison.point( 50, 50 ),
			await comparison.point( 25, 50 )
		);
		await expect( comparison.input ).toHaveValue( '25' );
		expect( await across() ).toBe( 0 );
		await comparison.swipe(
			await comparison.point( 85, 20 ),
			await comparison.point( 15, 20 )
		);
		await expect.poll( across ).toBeGreaterThan( 200 );
		await expect( comparison.input ).toHaveValue( '25' );
	} );
} );
