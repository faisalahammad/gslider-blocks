/**
 * Three images with two dividers. Each image has one color, so a point of the
 * picture tells which one shows there.
 */
const { test, expect, Slider } = require( '../slider' );

const URL = '/before-after-three/';

/** Both start places, and the 5 points that stay between the dividers. */
const STARTS = [ 33, 67 ];
const GAP = 5;

const handOutColors = ( page ) =>
	page.route( '**/e2e-color/*.svg*', ( route ) => {
		const url = route.request().url();
		const [ color ] = url.match( /[0-9a-f]{6}/ );
		const width = url.endsWith( '?narrow' ) ? 450 : 900;
		return route.fulfill( {
			contentType: 'image/svg+xml',
			body: `<svg xmlns="http://www.w3.org/2000/svg" width="${ width }" height="600"><rect width="100%" height="100%" fill="#${ color }"/></svg>`,
		} );
	} );

const open = async ( page, { dir = '', index = 0 } = {} ) => {
	await handOutColors( page );
	if ( dir ) {
		await page.route( `**${ URL }`, async ( route ) => {
			const response = await route.fetch();
			const body = ( await response.text() )
				.replace( '<html ', '<html dir="rtl" ' )
				.replace(
					'before-after/style-index.css',
					'before-after/style-index-rtl.css'
				);
			await route.fulfill( { response, body } );
		} );
	}
	await page.goto( URL );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	const frame = root.locator( '.gslider-before-after-frame' );
	const show = () =>
		frame.evaluate( ( element ) =>
			element.scrollIntoView( { block: 'center', behavior: 'instant' } )
		);
	await show();
	await expect
		.poll( () =>
			root
				.locator( 'img' )
				.evaluateAll( ( images ) =>
					images.every(
						( image ) => image.complete && image.naturalWidth
					)
				)
		)
		.toBe( true );
	const inputs = root.locator( '.gslider-before-after-range' );
	return {
		page,
		root,
		frame,
		inputs,
		handles: root.locator( '.gslider-before-after-handle' ),
		values: () =>
			inputs.evaluateAll( ( all ) => all.map( ( { value } ) => +value ) ),
		limits: () =>
			inputs.evaluateAll( ( all ) =>
				all.map( ( { min, max } ) => [ +min, +max ] )
			),
		/**
		 * A point on the picture, in the window.
		 *
		 * @param {number} across Percent from the left.
		 * @param {number} down   Percent from the top.
		 */
		point: async ( across, down = 25 ) => {
			const box = await frame.boundingBox();
			return [
				box.x + ( box.width * across ) / 100,
				box.y + ( box.height * down ) / 100,
			];
		},
	};
};

/**
 * The colors on a line over the picture, without the dividers and the labels.
 *
 * @param {Object}  comparison What open() gives.
 * @param {boolean} isUpright  From top to bottom, not from left to right.
 * @return {Promise<number[][]>} Red, green and blue of each pixel.
 */
const lineOf = async ( comparison, isUpright = false ) => {
	const { page, root, frame } = comparison;
	const style = await root.evaluateHandle( ( element ) => {
		const hidden = element.ownerDocument.createElement( 'style' );
		hidden.textContent =
			'.gslider-before-after-divider, .gslider-before-after-label { visibility: hidden !important }';
		element.append( hidden );
		return hidden;
	} );
	const picture = ( await frame.screenshot() ).toString( 'base64' );
	await style.evaluate( ( element ) => element.remove() );
	return page.evaluate(
		async ( { data, upright } ) => {
			const file = await fetch( `data:image/png;base64,${ data }` );
			const image = await window.createImageBitmap( await file.blob() );
			const { width, height } = image;
			const context = new window.OffscreenCanvas(
				width,
				height
			).getContext( '2d' );
			context.drawImage( image, 0, 0 );
			const { data: line } = upright
				? context.getImageData( Math.round( width / 4 ), 0, 1, height )
				: context.getImageData( 0, Math.round( height / 2 ), width, 1 );
			return Array.from( { length: line.length / 4 }, ( _, at ) => [
				...line.slice( at * 4, at * 4 + 3 ),
			] );
		},
		{ data: picture, upright: isUpright }
	);
};

const nameOf = ( color ) => {
	const strong = color.map( ( part ) => part > 250 );
	const isPure = color.every( ( part ) => part > 250 || part < 5 );
	const [ red, green, blue ] = strong;
	if ( ! isPure ) {
		return 'blend';
	}
	if ( red && green && blue ) {
		return 'page';
	}
	return ( red && 'before' ) || ( green && 'middle' ) || 'after';
};

/**
 * Which images show on that line, and where each begins in percent. A border
 * between two pixels of the screen is one blended pixel, which is left out.
 *
 * @param {Object}  comparison What open() gives.
 * @param {boolean} isUpright  From top to bottom, not from left to right.
 * @return {Promise<Array>} Name and place of each.
 */
const seen = async ( comparison, isUpright = false ) => {
	const names = ( await lineOf( comparison, isUpright ) ).map( nameOf );
	const parts = [];
	names.forEach( ( name, at ) => {
		if (
			name !== 'blend' &&
			name === names[ at + 1 ] &&
			name !== parts.at( -1 )?.[ 0 ]
		) {
			parts.push( [ name, Math.round( ( at / names.length ) * 100 ) ] );
		}
	} );
	// WebKit adds the row above or below a frame that ends between two pixels.
	if ( parts[ 0 ]?.join() === 'page,0' && parts[ 1 ]?.[ 1 ] === 0 ) {
		parts.shift();
	}
	if ( parts.at( -1 )?.join() === 'page,100' ) {
		parts.pop();
	}
	return parts;
};

const drag = async ( { page }, from, to ) => {
	await page.mouse.move( ...from );
	await page.mouse.down();
	await page.mouse.move( ...to, { steps: 8 } );
	await page.mouse.up();
};

const centerOf = async ( handle ) => {
	const box = await handle.boundingBox();
	return [ box.x + box.width / 2, box.y + box.height / 2 ];
};

for ( const [ name, options, isUpright, order ] of [
	[ 'as written', { index: 0 }, false, 'before middle after' ],
	[ 'right-to-left', { index: 0, dir: 'rtl' }, false, 'after middle before' ],
	[ 'swapped', { index: 1 }, false, 'after middle before' ],
	[
		'swapped, right-to-left',
		{ index: 1, dir: 'rtl' },
		false,
		'before middle after',
	],
	[ 'up and down', { index: 2 }, true, 'before middle after' ],
	[
		'up and down, right-to-left',
		{ index: 2, dir: 'rtl' },
		true,
		'before middle after',
	],
	[ 'up and down, swapped', { index: 3 }, true, 'after middle before' ],
] ) {
	test( `before-after three: the images in their order, ${ name }`, async ( {
		page,
	} ) => {
		const comparison = await open( page, options );
		const expected = order.split( ' ' );
		await expect
			.poll( () => seen( comparison, isUpright ) )
			.toEqual( [
				[ expected[ 0 ], 0 ],
				[ expected[ 1 ], 33 ],
				[ expected[ 2 ], 67 ],
			] );
		// A handle stands where one image ends and the next begins.
		const box = await comparison.frame.boundingBox();
		const places = [];
		for ( const index of [ 0, 1 ] ) {
			const [ x, y ] = await centerOf( comparison.handles.nth( index ) );
			places.push(
				Math.round(
					isUpright
						? ( ( y - box.y ) / box.height ) * 100
						: ( ( x - box.x ) / box.width ) * 100
				)
			);
		}
		expect( places ).toEqual(
			expected[ 0 ] === 'before' ? [ 33, 67 ] : [ 67, 33 ]
		);
	} );
}

test( 'before-after three: a whole picture shows nothing of the others beside it', async ( {
	page,
} ) => {
	const comparison = await open( page, { index: 4 } );
	// The frame is twice as wide as the images: a quarter is empty at each side.
	expect( await seen( comparison ) ).toEqual( [
		[ 'page', 0 ],
		[ 'before', 25 ],
		[ 'middle', 33 ],
		[ 'after', 67 ],
		[ 'page', 75 ],
	] );
	await comparison.inputs.nth( 0 ).focus();
	await page.keyboard.press( 'Home' );
	await expect
		.poll( () => seen( comparison ) )
		.toEqual( [
			[ 'page', 0 ],
			[ 'middle', 25 ],
			[ 'after', 67 ],
			[ 'page', 75 ],
		] );
} );

test( 'before-after three: without a line no third color shows between two images', async ( {
	page,
} ) => {
	const comparison = await open( page, { index: 5 } );
	await comparison.inputs.nth( 0 ).focus();
	const first = comparison.inputs.nth( 0 );
	for ( let value = 34; value < 42; value++ ) {
		await page.keyboard.press( 'ArrowRight' );
		await expect( first ).toHaveValue( String( value ) );
		await expect
			.poll( async () => ( await seen( comparison ) )[ 1 ] )
			.toEqual( [ 'middle', value ] );
		// Blue is the after image, which lies under the two.
		const line = await lineOf( comparison );
		const blue = line
			.slice( 2, Math.round( line.length / 2 ) )
			.map( ( color ) => color[ 2 ] );
		expect( Math.max( ...blue ) ).toBeLessThan( 5 );
	}
} );

test( 'before-after three: End and a drag to the end stop before the other divider', async ( {
	page,
} ) => {
	const comparison = await open( page );
	const { inputs, handles, values, limits } = comparison;
	expect( await values() ).toEqual( STARTS );
	await expect(
		comparison.root.getByRole( 'slider', {
			name: 'Divider between before and middle',
		} )
	).toHaveValue( '33' );
	await inputs.nth( 0 ).focus();
	await page.keyboard.press( 'End' );
	expect( await values() ).toEqual( [ 67 - GAP, 67 ] );
	await page.keyboard.press( 'Home' );
	expect( await values() ).toEqual( [ 0, 67 ] );
	await expect
		.poll( () => seen( comparison ) )
		.toEqual( [
			[ 'middle', 0 ],
			[ 'after', 67 ],
		] );

	await drag(
		comparison,
		await centerOf( handles.nth( 0 ) ),
		await comparison.point( 99, 50 )
	);
	expect( await values() ).toEqual( [ 67 - GAP, 67 ] );
	expect( await limits() ).toEqual( [
		[ 0, 67 - GAP ],
		[ 67, 100 ],
	] );
	await expect( inputs.nth( 0 ) ).toBeFocused();
} );

test( 'before-after three: a tap moves the nearer divider only', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await page.mouse.click( ...( await comparison.point( 80 ) ) );
	await expect
		.poll( () => seen( comparison ) )
		.toEqual( [
			[ 'before', 0 ],
			[ 'middle', 33 ],
			[ 'after', 80 ],
		] );
	expect( await comparison.values() ).toEqual( [ 33, 80 ] );
	await page.mouse.click( ...( await comparison.point( 10 ) ) );
	expect( await comparison.values() ).toEqual( [ 10, 80 ] );
} );

test( 'before-after three: two dividers at one end come apart again', async ( {
	page,
} ) => {
	const comparison = await open( page );
	const { inputs, handles, values } = comparison;
	await inputs.nth( 1 ).focus();
	await page.keyboard.press( 'End' );
	await inputs.nth( 0 ).focus();
	await page.keyboard.press( 'End' );
	expect( await values() ).toEqual( [ 95, 100 ] );
	// The glide is over.
	await expect
		.poll( async () => ( await seen( comparison ) ).at( -1 ) )
		.toEqual( [ 'middle', 95 ] );
	await drag(
		comparison,
		await centerOf( handles.nth( 0 ) ),
		await comparison.point( 40, 50 )
	);
	const [ first, second ] = await values();
	expect( first ).toBeLessThan( 50 );
	expect( second ).toBe( 100 );
} );

test( 'before-after three: the focus ring is on the handle of the control', async ( {
	page,
} ) => {
	const { inputs, handles } = await open( page );
	const outlines = () =>
		handles.evaluateAll( ( all ) =>
			all.map(
				( handle ) =>
					window.getComputedStyle( handle ).outlineStyle !== 'none'
			)
		);
	await inputs.nth( 0 ).focus();
	await page.keyboard.press( 'ArrowRight' );
	expect( await outlines() ).toEqual( [ true, false ] );
	await page.keyboard.press( 'Tab' );
	expect( await outlines() ).toEqual( [ false, true ] );
} );

test( 'before-after three: without a middle image it is a wipe', async ( {
	page,
} ) => {
	const comparison = await open( page, { index: 6 } );
	await expect( comparison.root ).toHaveClass( /is-type-wipe/ );
	await expect( comparison.inputs ).toHaveCount( 1 );
	expect( await seen( comparison ) ).toEqual( [
		[ 'before', 0 ],
		[ 'after', 50 ],
	] );
} );

test( 'before-after three: a watermark is above all three images', async ( {
	page,
} ) => {
	const comparison = await open( page, { index: 7 } );
	await page.addStyleTag( {
		content:
			'.gslider-before-after-watermark { background: #fff; color: transparent !important; text-shadow: none !important; opacity: 1 !important; }',
	} );
	// Where the mark covers a picture, the line has its white only.
	expect( await seen( comparison ) ).toEqual( [ [ 'page', 0 ] ] );
} );

test.describe( 'without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'before-after three: the page shows all three images', async ( {
		page,
	} ) => {
		await handOutColors( page );
		await page.goto( URL );
		const root = page.locator( '.gslider-before-after-wrapper' ).first();
		await expect( root.locator( 'img' ) ).toHaveCount( 3 );
		await expect( root.locator( 'input' ).nth( 1 ) ).toHaveValue( '67' );
		await expect( root.getByText( 'During' ) ).toBeVisible();
	} );
} );

test.describe( 'on a phone', () => {
	test.use( { viewport: { width: 390, height: 760 }, hasTouch: true } );

	test( 'before-after three: the labels fit, and a finger drags or scrolls', async ( {
		browserName,
		page,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = await open( page );
		const labels = comparison.root.locator( '.gslider-before-after-label' );
		await expect
			.poll( () =>
				labels.evaluateAll( ( all ) =>
					all.map( ( label ) =>
						Number( window.getComputedStyle( label ).opacity )
					)
				)
			)
			.toEqual( [ 1, 1, 1 ] );
		const frame = await comparison.frame.boundingBox();
		const boxes = await labels.evaluateAll( ( all ) =>
			all.map( ( label ) => {
				const { left, right } = label.getBoundingClientRect();
				return [ left, right ];
			} )
		);
		boxes.forEach( ( [ left, right ], index ) => {
			const ends = [ 0, 33, 67, 100 ].map(
				( share ) => frame.x + ( frame.width * share ) / 100
			);
			expect( left ).toBeGreaterThan( ends[ index ] );
			expect( right ).toBeLessThan( ends[ index + 1 ] );
		} );

		const finger = async ( from, to ) =>
			new Slider( page ).dragFinger(
				Array.from( { length: 13 }, ( _, step ) =>
					from.map(
						( start, axis ) =>
							start + ( ( to[ axis ] - start ) * step ) / 12
					)
				)
			);
		await finger(
			await comparison.point( 70 ),
			await comparison.point( 85 )
		);
		await expect
			.poll( async () => ( await comparison.values() )[ 1 ] )
			.toBeGreaterThan( 75 );
		const moved = await comparison.values();
		expect( moved[ 0 ] ).toBe( 33 );

		const top = await page.evaluate( () => window.scrollY );
		const [ x, y ] = await comparison.point( 50, 60 );
		await finger( [ x, y ], [ x, y - 150 ] );
		await expect
			.poll( () => page.evaluate( () => window.scrollY ) )
			.toBeGreaterThan( top + 75 );
		expect( await comparison.values() ).toEqual( moved );
	} );
} );
