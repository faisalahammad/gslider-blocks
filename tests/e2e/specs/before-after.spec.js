/**
 * The Before/After block on a page, used with a mouse, a finger and keys. The
 * pages come from tests/e2e/site/pages.mjs and seed.php.
 */
const { test, expect, Slider } = require( '../slider' );

/** The center of the handle keeps this distance in px from the edges. */
const EDGE = 28;

class Comparison {
	/**
	 * @param {Object}  page       Playwright page.
	 * @param {number}  index      Which one on the page.
	 * @param {boolean} isVertical Whether the divider goes up and down.
	 */
	constructor( page, index = 0, isVertical = false ) {
		this.page = page;
		this.isVertical = isVertical;
		this.root = page
			.locator( '.gslider-before-after-wrapper' )
			.nth( index );
		this.frame = this.root.locator( '.gslider-before-after-frame' );
		this.images = this.root.locator( '.gslider-before-after-image' );
		this.handle = this.root.locator( '.gslider-before-after-handle' );
		this.input = this.root.locator( '.gslider-before-after-range' );
		/** Whether the before image is expected on the right. */
		this.isMirrored = false;
	}

	/**
	 * Scrolls to it. Its images load only then.
	 */
	async show() {
		await this.frame.evaluate( ( frame ) =>
			frame.scrollIntoView( { block: 'center', behavior: 'instant' } )
		);
	}

	/**
	 * Scrolls to it and waits for its images.
	 */
	async ready() {
		await this.show();
		await expect
			.poll( () =>
				this.images.evaluateAll( ( images ) =>
					images.map(
						( image ) => image.complete && image.naturalWidth > 0
					)
				)
			)
			.toEqual( [ true, true ] );
		return this;
	}

	/**
	 * What a visitor sees: how much of the before image shows from its side of
	 * the frame, in percent, and whether the handle stands where it ends.
	 *
	 * @return {Promise<Object>} That, and what the range input says.
	 */
	look() {
		return this.root.evaluate(
			( root, [ edge, isVertical, isMirrored ] ) => {
				const find = ( name ) =>
					root.querySelector( `.gslider-before-after-${ name }` );
				const outer = find( 'frame' );
				const { left, top } = outer.getBoundingClientRect();
				// Without the border.
				const box = {
					left: left + outer.clientLeft,
					top: top + outer.clientTop,
					width: outer.clientWidth,
					height: outer.clientHeight,
				};
				const length = isVertical ? box.height : box.width;
				// Counts from the side of the before image.
				const turn = ( place ) =>
					isMirrored ? length - place : place;
				// An image is not hit where it is cut off.
				const imageAt = ( place ) => {
					const image = document
						.elementsFromPoint(
							box.left + ( isVertical ? 10 : turn( place ) ),
							box.top + ( isVertical ? turn( place ) : 10 )
						)
						.find( ( element ) =>
							element.matches( '.gslider-before-after-image' )
						);
					if ( ! image ) {
						return 'none';
					}
					return image.classList.contains( 'is-before' )
						? 'before'
						: 'after';
				};
				let shown = 0;
				while (
					shown < length &&
					imageAt( shown + 0.5 ) === 'before'
				) {
					shown++;
				}
				const handle = find( 'handle' ).getBoundingClientRect();
				const center = turn(
					isVertical
						? handle.top + handle.height / 2 - box.top
						: handle.left + handle.width / 2 - box.left
				);
				const line = Math.min( Math.max( shown, edge ), length - edge );
				const input = find( 'range' );
				return {
					before: Math.round( ( shown / length ) * 100 ),
					isAfterThere:
						shown >= length || imageAt( length - 0.5 ) === 'after',
					isHandleThere: Math.abs( center - line ) <= 1.5,
					value: input.value,
					text: input.getAttribute( 'aria-valuetext' ),
				};
			},
			[ EDGE, this.isVertical, this.isMirrored ]
		);
	}

	/**
	 * Expects the divider at a place, once it stands still.
	 *
	 * @param {number} value Share of the before image, in percent.
	 */
	async expectAt( value ) {
		await expect
			.poll( () => this.look() )
			.toEqual( {
				before: value,
				isAfterThere: true,
				isHandleThere: true,
				value: String( value ),
				text: `${ value }% before`,
			} );
	}

	/**
	 * A point on the picture.
	 *
	 * @param {number} across Percent from the left.
	 * @param {number} down   Percent from the top.
	 * @return {Promise<number[]>} Place in the window.
	 */
	async point( across, down = 25 ) {
		const box = await this.frame.evaluate( ( frame ) => {
			const { left, top } = frame.getBoundingClientRect();
			return {
				x: left + frame.clientLeft,
				y: top + frame.clientTop,
				width: frame.clientWidth,
				height: frame.clientHeight,
			};
		} );
		return [
			box.x + ( box.width * across ) / 100,
			box.y + ( box.height * down ) / 100,
		];
	}

	/**
	 * A picture of the handle and what is around it.
	 *
	 * @return {Promise<string>} PNG file in base64.
	 */
	async picture() {
		await this.show();
		const box = await this.handle.boundingBox();
		const image = await this.page.screenshot( {
			clip: {
				x: box.x + box.width / 2 - 40,
				y: box.y + box.height / 2 - 40,
				width: 80,
				height: 80,
			},
		} );
		return image.toString( 'base64' );
	}

	/**
	 * Drags the handle with the mouse. It follows at once, not only after the
	 * release.
	 *
	 * @param {number[]} stops Percent from the left or the top, one after the other.
	 */
	async drag( ...stops ) {
		const { mouse } = this.page;
		const box = await this.handle.boundingBox();
		await mouse.move( box.x + box.width / 2, box.y + box.height / 2 );
		await mouse.down();
		for ( const stop of stops ) {
			const spot = this.isVertical ? [ 50, stop ] : [ stop, 50 ];
			await mouse.move( ...( await this.point( ...spot ) ), {
				steps: 6,
			} );
			const place = Math.min( Math.max( stop, 0 ), 100 );
			await this.expectAt( this.isMirrored ? 100 - place : place );
		}
		await mouse.up();
	}

	/**
	 * Moves a finger over the picture. Works in Chromium only.
	 *
	 * @param {number[]} from Start in the window.
	 * @param {number[]} to   End.
	 */
	async swipe( from, to ) {
		await new Slider( this.page ).dragFinger(
			Array.from( { length: 13 }, ( _, step ) =>
				from.map(
					( start, axis ) =>
						start + ( ( to[ axis ] - start ) * step ) / 12
				)
			)
		);
	}
}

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

for ( const colorScheme of [ 'light', 'dark' ] ) {
	test( `before-after: shows its control in forced colors: ${ colorScheme }`, async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'webkit', 'It has no forced colors.' );
		await page.emulateMedia( { forcedColors: 'active', colorScheme } );
		const comparison = await open( page );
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

		// The inner corners have a radius of 14px.
		const corners = await comparison.frame.evaluate( ( element ) => {
			const box = element.getBoundingClientRect();
			const isImageAt = ( inset ) =>
				[ box.left + inset, box.right - inset ].flatMap( ( x ) =>
					[ box.top + inset, box.bottom - inset ].map( ( y ) =>
						document
							.elementsFromPoint( x, y )
							.some( ( { classList } ) =>
								classList.contains(
									'gslider-before-after-image'
								)
							)
					)
				);
			return [ isImageAt( 12 ), isImageAt( 18 ) ];
		} );
		expect( corners ).toEqual( [
			[ false, false, false, false ],
			[ true, true, true, true ],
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
