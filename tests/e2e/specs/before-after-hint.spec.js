/**
 * The hint of the Before/After block: the divider makes one short movement when
 * the comparison comes into view.
 */
const { test, expect, Slider } = require( '../slider' );
const { Comparison } = require( '../comparison' );

const HINTING = 'is-hinting';

/**
 * Opens the page. The comparison is below the screen.
 *
 * @param {Object} page Playwright page.
 * @return {Promise<Comparison>} The comparison, which notes its places.
 */
const openBelow = async ( page ) => {
	await page.goto( '/before-after-hint/' );
	const comparison = new Comparison( page );
	await comparison.record( HINTING );
	return comparison;
};

/**
 * Expects one whole hint, back where it started and not told to the control.
 *
 * @param {Comparison} comparison The comparison.
 */
const expectWholeHint = async ( comparison ) => {
	await expect
		.poll( async () => ( await comparison.recorded() ).time )
		.toBeGreaterThan( 0 );
	const { places, says, time } = await comparison.recorded();
	expect( Math.max( ...places ) ).toBeGreaterThanOrEqual( 57 );
	expect( Math.max( ...places ) ).toBeLessThanOrEqual( 60 );
	expect( Math.min( ...places ) ).toBeGreaterThanOrEqual( 40 );
	expect( Math.min( ...places ) ).toBeLessThanOrEqual( 43 );
	expect( says ).toEqual( [ '50|50% before' ] );
	expect( time ).toBeGreaterThan( 1000 );
	expect( time ).toBeLessThan( 2000 );
	// A scroll with a finger can leave the top of the picture out of view.
	await comparison.show();
	await comparison.expectAt( 50 );
};

test( 'before-after hint: the divider moves once when it comes into view, and the control stays silent', async ( {
	page,
} ) => {
	const comparison = await openBelow( page );
	await page.waitForTimeout( 1000 );
	expect( ( await comparison.recorded() ).places ).toEqual( [ 50 ] );

	await comparison.show();
	await expectWholeHint( comparison );

	// Not a second time.
	const { places } = await comparison.recorded();
	await page.evaluate( () => window.scrollTo( 0, 0 ) );
	await comparison.show();
	await page.waitForTimeout( 1000 );
	expect( ( await comparison.recorded() ).places ).toEqual( places );
} );

test( 'before-after hint: nothing moves with reduced motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const comparison = await openBelow( page );
	await comparison.show();
	await page.waitForTimeout( 2000 );
	expect( ( await comparison.recorded() ).places ).toEqual( [ 50 ] );
} );

test( 'before-after hint: a key stops it, and moves the divider on from there', async ( {
	page,
} ) => {
	const comparison = await openBelow( page );
	await comparison.show();
	// The focus comes from the page itself, in the middle of the movement.
	const stopped = await comparison.root.evaluate(
		( root ) =>
			new Promise( ( resolve ) => {
				const frame = root.querySelector(
					'.gslider-before-after-frame'
				);
				const read = () =>
					parseFloat(
						window
							.getComputedStyle( frame )
							.getPropertyValue( '--gslider-ba-position' )
					);
				const wait = () => {
					if ( read() < 55 ) {
						window.requestAnimationFrame( wait );
						return;
					}
					root.querySelector( '.gslider-before-after-range' ).focus();
					resolve( read() );
				};
				wait();
			} )
	);
	await page.waitForTimeout( 1000 );
	await comparison.expectAt( Math.round( stopped ) );
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( Math.round( stopped ) + 1 );
} );

test( 'before-after hint: a press stops it where it is, and is a click like any other', async ( {
	page,
} ) => {
	const comparison = await openBelow( page );
	await comparison.show();
	await page.mouse.move( ...( await comparison.point( 25 ) ) );
	await expect( comparison.root ).toHaveClass( /is-hinting/ );
	await page.mouse.down();
	await expect( comparison.root ).not.toHaveClass( /is-hinting/ );
	const { value } = await comparison.look();
	await page.waitForTimeout( 1000 );
	await comparison.expectAt( Number( value ) );
	// The release of a click brings the divider to the mouse.
	await page.mouse.up();
	await comparison.expectAt( 25 );
} );

test( 'before-after hint: a slide that Fade hides keeps it until it is shown', async ( {
	page,
} ) => {
	// Nothing in the saved slides has the hint: the page gets its class here.
	await page.route( '**/before-after-in-fade/', async ( route ) => {
		const response = await route.fetch();
		const html = await response.text();
		await route.fulfill( {
			response,
			body: html.replaceAll(
				'class="gslider-before-after-wrapper ',
				'class="gslider-before-after-wrapper has-hint '
			),
		} );
	} );
	await page.goto( '/before-after-in-fade/' );
	const slider = await new Slider( page, 'flexi-content' ).ready();
	const [ first, second ] = [ 0, 1 ].map( ( index ) => {
		const comparison = new Comparison( page );
		comparison.root = slider.track
			.locator( '.gslider-before-after-wrapper' )
			.nth( index );
		return comparison;
	} );
	await second.record( HINTING );
	await slider.track.evaluate( ( track ) =>
		track.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
	await expect( first.root ).not.toHaveClass( /has-hint/ );
	await page.waitForTimeout( 2000 );
	expect( ( await second.recorded() ).places ).toEqual( [ 50 ] );
	await expect( second.root ).toHaveClass( /has-hint/ );

	await page.locator( '.swiper-button-next' ).first().click();
	await expect
		.poll( async () => ( await second.recorded() ).time )
		.toBeGreaterThan( 1000 );
	const { places } = await second.recorded();
	expect( Math.max( ...places ) ).toBeGreaterThanOrEqual( 57 );
	expect( Math.min( ...places ) ).toBeLessThanOrEqual( 43 );
} );

test.describe( 'before-after hint on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a page scroll on the picture does not stop it', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = await openBelow( page );
		await comparison.show();
		await expect( comparison.root ).toHaveClass( /is-hinting/ );
		await comparison.scrollWithFinger( 80, 100 );
		await expectWholeHint( comparison );
	} );

	test( 'a page scroll on the picture before it does not use it up', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'No finger can be sent.' );
		const comparison = await openBelow( page );
		// A quarter of the picture is in view.
		await comparison.frame.evaluate( ( frame ) => {
			const { top, height } = frame.getBoundingClientRect();
			window.scrollBy( {
				top: top + height / 4 - window.innerHeight,
				behavior: 'instant',
			} );
		} );
		await page.waitForTimeout( 1000 );
		expect( ( await comparison.recorded() ).places ).toEqual( [ 50 ] );
		await comparison.scrollWithFinger( 10, 300 );
		await expectWholeHint( comparison );
	} );
} );
