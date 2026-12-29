/**
 * The sweep of the Before/After block: the divider travels by itself, and a
 * button pauses it.
 */
const { test, expect, Slider } = require( '../slider' );
const { Comparison } = require( '../comparison' );

const SLUG = 'before-after-sweep';

/** Which comparison on the page is a fade. */
const FADE = 14;

const open = async ( page, { index = 0, dir } = {} ) => {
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
	comparison.button = comparison.root.locator( '.gslider-play-pause' );
	// A fade has no handle to follow.
	if ( index !== FADE ) {
		await comparison.record( 'is-sweeping' );
	}
	await comparison.show();
	return comparison;
};

const placeOf = async ( comparison ) => ( await comparison.look() ).before;

const expectMoving = async ( comparison ) => {
	const place = await placeOf( comparison );
	await expect
		.poll( async () => Math.abs( ( await placeOf( comparison ) ) - place ) )
		.toBeGreaterThan( 8 );
};

const expectStill = async ( comparison, time = 1000 ) => {
	const place = await placeOf( comparison );
	await comparison.page.waitForTimeout( time );
	expect( await placeOf( comparison ) ).toBe( place );
	return place;
};

test( 'before-after sweep: the divider travels between its two ends, and the control stays silent', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await page.waitForTimeout( 6000 );
	const { places, says } = await comparison.recorded();
	// The page need not draw the very moment at which the divider turns.
	expect( [ 79, 80 ] ).toContain( Math.max( ...places ) );
	expect( [ 20, 21 ] ).toContain( Math.min( ...places ) );
	expect( says ).toEqual( [ '50|50% before' ] );
} );

test( 'before-after sweep: the button pauses it by click and by key', async ( {
	page,
} ) => {
	const comparison = await open( page );
	const { button, root } = comparison;
	await expectMoving( comparison );
	await expect( button ).toHaveAccessibleName( 'Pause movement' );
	await button.click();
	await expect( button ).toHaveAccessibleName( 'Play movement' );
	await expect( root ).toHaveClass( /is-paused/ );
	// Also when the mouse has left the frame.
	await page.mouse.move( 1, 1 );
	const place = await expectStill( comparison );
	await comparison.expectAt( place );

	await button.focus();
	await page.keyboard.press( 'Enter' );
	await expect( button ).toHaveAccessibleName( 'Pause movement' );
	await expectMoving( comparison );
	await page.keyboard.press( 'Space' );
	await expect( button ).toHaveAccessibleName( 'Play movement' );
	await expectStill( comparison );
} );

test( 'before-after sweep: it waits for a mouse, and after a drag for four seconds', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await expectMoving( comparison );
	await page.mouse.move( ...( await comparison.point( 50 ) ) );
	await expectStill( comparison );
	await page.mouse.move( 1, 1 );
	await expectMoving( comparison );

	await page.mouse.move( ...( await comparison.point( 40 ) ) );
	await page.mouse.down();
	await page.mouse.move( ...( await comparison.point( 65 ) ), { steps: 5 } );
	await page.mouse.up();
	await page.mouse.move( 1, 1 );
	await comparison.expectAt( 65 );
	await expectStill( comparison, 2500 );
	await expectMoving( comparison );
} );

test( 'before-after sweep: after play it waits again for a mouse that goes on to the picture', async ( {
	page,
} ) => {
	const comparison = await open( page );
	await expectMoving( comparison );
	await comparison.button.click();
	await comparison.button.click();
	await expectMoving( comparison );
	await page.mouse.move( ...( await comparison.point( 50 ) ) );
	await expectStill( comparison );
	await page.mouse.move( 1, 1 );
	await expectMoving( comparison );
} );

test( 'before-after sweep: it waits for the keyboard', async ( { page } ) => {
	const comparison = await open( page );
	await expectMoving( comparison );
	await comparison.button.focus();
	await page.keyboard.press( 'Shift+Tab' );
	await expect( comparison.input ).toBeFocused();
	const place = await expectStill( comparison );
	await page.keyboard.press( 'ArrowRight' );
	await comparison.expectAt( place + 1 );
	await expectStill( comparison, 5000 );
	await comparison.input.blur();
	await expectMoving( comparison );
} );

test( 'before-after sweep: it stands still out of view', async ( { page } ) => {
	const comparison = await open( page );
	await expectMoving( comparison );
	await page.evaluate( () =>
		window.scrollTo( 0, document.body.scrollHeight )
	);
	await expect( comparison.root ).not.toHaveClass( /is-sweeping/ );
	await comparison.show();
	await expect( comparison.root ).toHaveClass( /is-sweeping/ );
} );

test( 'before-after sweep: with reduced motion there is no movement and no button', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const comparison = await open( page );
	await expect( comparison.button ).toBeHidden();
	await expectStill( comparison );
	await comparison.expectAt( 50 );
	// The setting can change while the page is open.
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await expect( comparison.button ).toBeVisible();
	await expectMoving( comparison );
} );

test( 'before-after sweep: no button on paper, or under reduced motion before the script runs', async ( {
	page,
} ) => {
	const { button } = await open( page );
	await expect( button ).toBeVisible();
	await page.emulateMedia( { media: 'print' } );
	await expect( button ).toBeHidden();
	await page.emulateMedia( { media: 'screen', reducedMotion: 'reduce' } );
	await page.route( /before-after\/view\.js/, ( route ) =>
		route.fulfill( { contentType: 'text/javascript', body: '' } )
	);
	const waiting = await open( page );
	await expect( waiting.frame ).toBeVisible();
	await expect( waiting.button ).toHaveCSS( 'display', 'none' );
	await expect( waiting.button ).not.toHaveAttribute( 'hidden', /.*/ );
} );

test( 'before-after sweep: without a button it is over after five seconds', async ( {
	page,
} ) => {
	const comparison = await open( page, { index: 1 } );
	await expect( comparison.button ).toHaveCount( 0 );
	await expect
		.poll( async () => ( await comparison.recorded() ).time, {
			timeout: 9000,
		} )
		.toBeGreaterThan( 3000 );
	expect( ( await comparison.recorded() ).time ).toBeLessThan( 5700 );
	await comparison.expectAt( 50 );
	await expectStill( comparison );
} );

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `before-after sweep: the button is in the upper corner at the end of the line, clear of the labels ${ dir }`, async ( {
		page,
	} ) => {
		await open( page, { dir } );
		const found = await page
			.locator( '.gslider-before-after-frame:has(.gslider-play-pause)' )
			.evaluateAll( ( frames ) =>
				frames.map( ( frame ) => {
					const box = frame.getBoundingClientRect();
					const button = frame
						.querySelector( '.gslider-play-pause' )
						.getBoundingClientRect();
					return {
						top: Math.round( button.top - box.top ),
						left: Math.round( button.left - box.left ),
						right: Math.round( box.right - button.right ),
						covered: [
							...frame.querySelectorAll(
								'.gslider-before-after-label, .gslider-before-after-readout'
							),
						]
							.map( ( label ) => label.getBoundingClientRect() )
							.filter(
								( label ) =>
									label.top < button.bottom &&
									label.bottom > button.top &&
									label.left < button.right + 4 &&
									label.right > button.left - 4
							).length,
					};
				} )
			);
		expect( found ).toHaveLength( 14 );
		for ( const { top, covered, ...sides } of found ) {
			expect( [ top, covered ] ).toEqual( [ 12, 0 ] );
			expect( sides[ dir === 'rtl' ? 'left' : 'right' ] ).toBe( 12 );
		}
	} );
}

test( 'before-after sweep: a fade blends by itself, and its thumb goes along', async ( {
	page,
} ) => {
	const comparison = await open( page, { index: FADE } );
	const { root, button, input } = comparison;
	const look = () =>
		root.evaluate( ( wrapper ) => {
			const find = ( name ) =>
				wrapper.querySelector( `.gslider-before-after-${ name }` );
			const { opacity } = window.getComputedStyle(
				find( 'image.is-before' )
			);
			const { value } = find( 'range' );
			return {
				value: Number( value ),
				isInStep:
					Math.abs( opacity * 100 - value ) <= 1 &&
					find( 'readout' ).textContent.startsWith( `${ value }%` ),
				says: find( 'range' ).getAttribute( 'aria-valuetext' ),
			};
		} );
	const expectBlending = async () => {
		const { value } = await look();
		await expect
			.poll( async () => Math.abs( ( await look() ).value - value ) )
			.toBeGreaterThan( 8 );
	};
	const expectHeld = async () => {
		await expect( root ).not.toHaveClass( /is-sweeping/ );
		const held = await look();
		expect( held.isInStep ).toBe( true );
		expect( held.says ).toBe(
			`${ held.value }% Before the long renovation`
		);
		await page.waitForTimeout( 1000 );
		expect( await look() ).toEqual( held );
	};

	await expect( root ).toHaveClass( /is-sweeping/ );
	await expectBlending();
	const { isInStep, says } = await look();
	expect( isInStep ).toBe( true );
	expect( says ).toBe( '50% Before the long renovation' );

	// The track is under the picture.
	await input.hover();
	await expectHeld();
	await page.mouse.move( 1, 1 );
	await expectBlending();

	await button.click();
	await page.mouse.move( 1, 1 );
	await expectHeld();
	await button.click();
	await page.mouse.move( 1, 1 );
	await expectBlending();

	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await expect( button ).toBeHidden();
	await expectHeld();
	await page.emulateMedia( { media: 'print', reducedMotion: null } );
	await expect( button ).toBeHidden();
} );

test( 'before-after sweep: only the slide that Fade shows moves', async ( {
	page,
} ) => {
	// Nothing in the saved slides sweeps: the page gets the markup here.
	await page.route( '**/before-after-in-fade/', async ( route ) => {
		const response = await route.fetch();
		const html = await response.text();
		await route.fulfill( {
			response,
			body: html.replaceAll(
				'class="gslider-before-after-wrapper ',
				'data-sweep-from="20" data-sweep-to="80" class="gslider-before-after-wrapper has-auto-sweep '
			),
		} );
	} );
	await page.goto( '/before-after-in-fade/' );
	const slider = await new Slider( page, 'flexi-content' ).ready();
	const wrappers = slider.track.locator( '.gslider-before-after-wrapper' );
	const second = new Comparison( page );
	second.root = wrappers.nth( 1 );
	await second.record( 'is-sweeping' );
	await slider.track.evaluate( ( track ) =>
		track.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
	await expect( wrappers.first() ).toHaveClass( /is-sweeping/ );
	await page.waitForTimeout( 1500 );
	expect( ( await second.recorded() ).places ).toEqual( [ 50 ] );

	await page.locator( '.swiper-button-next' ).first().click();
	await expect( second.root ).toHaveClass( /is-sweeping/ );
	await expect( wrappers.first() ).not.toHaveClass( /is-sweeping/ );
} );

test.describe( 'before-after sweep on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'a finger pauses it, also beside the button', async ( { page } ) => {
		const comparison = await open( page );
		await expectMoving( comparison );
		const { x, y } = await comparison.button.boundingBox();
		await page.touchscreen.tap( x - 3, y - 3 );
		await expect( comparison.button ).toHaveAccessibleName(
			'Play movement'
		);
		await expectStill( comparison );
		await page.touchscreen.tap( x + 18, y + 18 );
		await expectMoving( comparison );
	} );

	test( 'a tap on the picture moves the divider, and it goes on later', async ( {
		page,
	} ) => {
		const comparison = await open( page );
		await expectMoving( comparison );
		await page.touchscreen.tap( ...( await comparison.point( 30 ) ) );
		await comparison.expectAt( 30 );
		await expectStill( comparison, 2500 );
		await expectMoving( comparison );
	} );
} );
