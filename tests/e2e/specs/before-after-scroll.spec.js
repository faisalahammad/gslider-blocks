/**
 * The Before/After block with "Move With Scroll": the page scroll moves the
 * divider, until the visitor does.
 */
const { test, expect } = require( '../slider' );
const { Comparison } = require( '../comparison' );

const SLUG = 'before-after-scroll';

const open = async ( page, { index = 0, dir, isOld } = {} ) => {
	if ( isOld ) {
		// The script then does the work of the stylesheet, and turns that off.
		await page.addInitScript( () => {
			window.CSS.supports = () => false;
		} );
	}
	if ( dir ) {
		await page.route( `**/${ SLUG }/`, async ( route ) => {
			const response = await route.fetch();
			const html = await response.text();
			await route.fulfill( {
				response,
				body: html.replace( '<html ', `<html dir="${ dir }" ` ),
			} );
		} );
	}
	await page.goto( `/${ SLUG }/` );
	const comparison = new Comparison( page, index );
	comparison.isMirrored = dir === 'rtl';
	return comparison;
};

/**
 * Scrolls until the figure stands at a part of its way: 0 when it has just come
 * into view, 1 when it is about to leave at the top.
 *
 * @param {Comparison} comparison The comparison.
 * @param {number}     part       Part of the way.
 */
const scrollTo = async ( comparison, part ) => {
	await comparison.root.evaluate( ( root, share ) => {
		const { top, height } = root
			.querySelector( 'figure' )
			.getBoundingClientRect();
		const room = document.documentElement.clientHeight - height;
		window.scrollBy( {
			top: top - room * ( 1 - share ),
			behavior: 'instant',
		} );
	}, part );
	// Two frames, so that all is drawn.
	await comparison.page.evaluate(
		() =>
			new Promise( ( resolve ) =>
				window.requestAnimationFrame( () =>
					window.requestAnimationFrame( resolve )
				)
			)
	);
};

/**
 * How much of the before image shows, from its side of the frame.
 *
 * @param {Comparison} comparison The comparison.
 * @return {Promise<number>} Percent.
 */
const placeOf = async ( comparison ) => ( await comparison.look() ).before;

const PARTS = [ 0.1, 0.25, 0.5, 0.75, 0.9 ];

const placesOf = async ( comparison ) => {
	const places = [];
	for ( const part of PARTS ) {
		await scrollTo( comparison, part );
		places.push( await placeOf( comparison ) );
	}
	return places;
};

const expectClose = ( places, expected ) =>
	places.forEach( ( place, at ) =>
		expect(
			Math.abs( place - expected[ at ] ),
			`${ places } is ${ expected }`
		).toBeLessThanOrEqual( 1 )
	);

const WAYS = [
	{ name: 'by the stylesheet' },
	{ name: 'by the script', isOld: true },
	{ name: 'in a box that cuts off the rest', index: 1 },
	{ name: 'in a box that hardly scrolls', index: 2 },
	{ name: 'from right to left', dir: 'rtl' },
];

for ( const { name, ...options } of WAYS ) {
	test( `before-after scroll: the before part shrinks on the way down, ${ name }`, async ( {
		page,
	} ) => {
		const comparison = await open( page, options );
		const expected = PARTS.map( ( part ) => 100 - part * 100 );
		expectClose( await placesOf( comparison ), expected );
		// And back on the way up.
		await scrollTo( comparison, 0.25 );
		expectClose( [ await placeOf( comparison ) ], [ 75 ] );
		// The control hears of it once the page stands still.
		await expect
			.poll( async () => ( await comparison.look() ).text )
			.toMatch( /^7[456]% before$/ );
	} );
}

test( 'before-after scroll: a key goes on from there, and the divider stays until it has left the screen', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await scrollTo( comparison, 0.4 );
	const place = await placeOf( comparison );
	await comparison.input.focus();
	await page.keyboard.press( 'ArrowRight' );
	await expect
		.poll( async () => await placeOf( comparison ) )
		.toBe( place + 1 );
	await scrollTo( comparison, 0.6 );
	await comparison.expectAt( place + 1 );

	await page.evaluate( () => window.scrollTo( 0, 0 ) );
	await expect( comparison.frame ).not.toHaveAttribute(
		'style',
		/--gslider-ba-position/
	);
	await scrollTo( comparison, 0.75 );
	expectClose( [ await placeOf( comparison ) ], [ 25 ] );
} );

test( 'before-after scroll: a click glides there, and a drag does not jump', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await scrollTo( comparison, 0.5 );
	await comparison.record( 'is-dragging' );
	await page.mouse.click( ...( await comparison.point( 80 ) ) );
	await comparison.expectAt( 80 );
	const { places } = await comparison.recorded();
	expect( places.length ).toBeGreaterThan( 5 );
	await page.mouse.move( ...( await comparison.point( 80, 50 ) ) );
	await page.mouse.down();
	await page.mouse.move( ...( await comparison.point( 60, 50 ) ), {
		steps: 4,
	} );
	await page.mouse.up();
	await comparison.expectAt( 60 );
} );

for ( const isOld of [ false, true ] ) {
	test( `before-after scroll: a fade blends with the page, and its thumb goes along, by the ${
		isOld ? 'script' : 'stylesheet'
	}`, async ( { page } ) => {
		const comparison = await open( page, { index: 3, isOld } );
		const look = () =>
			comparison.root.evaluate( ( root ) => {
				const find = ( name ) =>
					root.querySelector( `.gslider-before-after-${ name }` );
				const { opacity } = window.getComputedStyle(
					find( 'image.is-before' )
				);
				return [
					opacity * 100,
					Number( find( 'range' ).value ),
					parseFloat( find( 'readout' ).textContent ),
				];
			} );
		for ( const part of [ 0.25, 0.5, 0.75 ] ) {
			await scrollTo( comparison, part );
			await expect
				.poll( async () =>
					( await look() ).every(
						( value ) => Math.abs( value - 100 + part * 100 ) <= 1
					)
				)
				.toBe( true );
		}
		await expect( comparison.input ).toHaveAttribute(
			'aria-valuetext',
			/^2[456]% before$/
		);

		await comparison.input.focus();
		const [ , value ] = await look();
		await page.keyboard.press( 'Home' );
		await expect.poll( look ).not.toEqual( [ value, value, value ] );
		const moved = await comparison.input.inputValue();
		await scrollTo( comparison, 0.5 );
		await expect( comparison.input ).toHaveValue( moved );
	} );
}

test( 'before-after scroll: a label fades as the divider comes near', async ( {
	page,
} ) => {
	const comparison = await open( page );
	const seen = () =>
		comparison.root
			.locator( '.gslider-before-after-label' )
			.evaluateAll( ( labels ) =>
				labels.map( ( label ) =>
					Number( window.getComputedStyle( label ).opacity )
				)
			);
	await scrollTo( comparison, 0.5 );
	await expect.poll( seen ).toEqual( [ 1, 1 ] );
	await scrollTo( comparison, 0.97 );
	await expect.poll( seen ).toEqual( [ 0, 1 ] );
	await scrollTo( comparison, 0.03 );
	await expect.poll( seen ).toEqual( [ 1, 0 ] );
} );

for ( const isOld of [ false, true ] ) {
	test( `before-after scroll: with reduced motion the divider stays at the start${
		isOld ? ', without the stylesheet too' : ''
	}`, async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, { isOld } );
		expect( await placesOf( comparison ) ).toEqual( PARTS.map( () => 50 ) );
		await comparison.expectAt( 50 );
		await page.emulateMedia( { reducedMotion: 'no-preference' } );
		await scrollTo( comparison, 0.25 );
		expectClose( [ await placeOf( comparison ) ], [ 75 ] );
	} );
}

for ( const isOld of [ false, true ] ) {
	const by = isOld ? 'script' : 'stylesheet';

	test( `before-after scroll: a press on the handle holds it, by the ${ by }`, async ( {
		page,
	} ) => {
		const comparison = await open( page, { isOld } );
		await scrollTo( comparison, 0.5 );
		await page.mouse.move( ...( await comparison.point( 50, 50 ) ) );
		await page.mouse.down();
		await scrollTo( comparison, 0.7 );
		expectClose( [ await placeOf( comparison ) ], [ 50 ] );
		// Without a move the page has it again.
		await page.mouse.up();
		await expect
			.poll( async () =>
				Math.abs( ( await placeOf( comparison ) ) - 30 )
			)
			.toBeLessThanOrEqual( 1 );

		await page.mouse.move( ...( await comparison.point( 30, 50 ) ) );
		await page.mouse.down();
		await scrollTo( comparison, 0.5 );
		// The first move goes on from the place of the press.
		await page.mouse.move( ...( await comparison.point( 32, 50 ) ) );
		expectClose( [ await placeOf( comparison ) ], [ 32 ] );
		await page.mouse.up();
		await scrollTo( comparison, 0.6 );
		expectClose( [ await placeOf( comparison ) ], [ 32 ] );
	} );

	test( `before-after scroll: a drag that ends out of view is over when it comes back, by the ${ by }`, async ( {
		page,
	} ) => {
		const comparison = await open( page, { isOld } );
		await scrollTo( comparison, 0.5 );
		await page.mouse.move( ...( await comparison.point( 50, 50 ) ) );
		await page.mouse.down();
		await page.mouse.move( ...( await comparison.point( 80, 50 ) ) );
		expectClose( [ await placeOf( comparison ) ], [ 80 ] );
		await page.evaluate( () => window.scrollTo( 0, 0 ) );
		await expect( comparison.frame ).not.toBeInViewport();
		// The observer of the page tells the script in the same time.
		await page.waitForTimeout( 200 );
		await page.mouse.up();
		await scrollTo( comparison, 0.25 );
		expectClose( [ await placeOf( comparison ) ], [ 75 ] );
	} );

	test( `before-after scroll: the start position is on paper, by the ${ by }`, async ( {
		page,
	} ) => {
		const comparison = await open( page, { isOld } );
		const print = async ( isOn ) => {
			await page.emulateMedia( { media: isOn ? 'print' : 'screen' } );
			await comparison.show();
			return placeOf( comparison );
		};
		await scrollTo( comparison, 0.97 );
		expectClose( [ await placeOf( comparison ) ], [ 3 ] );
		expect( await print( true ) ).toBe( 50 );
		await print( false );

		// The labels hear of it from the event, as with the print dialog.
		const labels = comparison.root.locator( '.gslider-before-after-label' );
		await scrollTo( comparison, 0.97 );
		await expect( labels.first() ).toHaveCSS( 'opacity', '0' );
		await page.evaluate( () =>
			window.dispatchEvent( new window.Event( 'beforeprint' ) )
		);
		await expect( labels.first() ).toHaveCSS( 'opacity', '1' );
		await page.evaluate( () =>
			window.dispatchEvent( new window.Event( 'afterprint' ) )
		);
		await expect( labels.first() ).toHaveCSS( 'opacity', '0' );

		// A visitor's own place stays.
		await page.mouse.click( ...( await comparison.point( 80, 50 ) ) );
		await comparison.expectAt( 80 );
		expect( await print( true ) ).toBe( 80 );
	} );
}
