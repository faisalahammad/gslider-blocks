/**
 * A Before/After comparison of two video files: one button plays and pauses
 * both, and the divider works all the time. On Linux, WebKit plays no video
 * files.
 */
const { test, expect } = require( '../slider' );

test.skip(
	( { browserName } ) =>
		browserName === 'webkit' && process.platform === 'linux',
	'It plays no video files.'
);

const [ WIPE, FADE, MIRRORED, UPRIGHT, DIAGONAL, CURVE ] = [ 0, 1, 2, 3, 4, 5 ];
const CASES = 6;
/** With the content over the picture: at the bottom, and at the top. */
const [ HERO, HERO_TOP, HERO_UPRIGHT, HERO_TOP_UPRIGHT ] = [ 7, 8, 9, 10 ];

const at = async ( page, index ) => {
	await page.goto( '/before-after-video/' );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	const parts = {
		root,
		frame: root.locator( '.gslider-before-after-frame' ),
		videos: root.locator( 'video' ),
		range: root.getByRole( 'slider' ),
		button: root.locator( '.gslider-before-after-play' ),
	};
	await expect( parts.button.first() ).toBeVisible();
	await parts.frame
		.first()
		.evaluate( ( element ) =>
			element.scrollIntoView( { block: 'center', behavior: 'instant' } )
		);
	return parts;
};

const statesOf = ( videos ) =>
	videos.evaluateAll( ( all ) =>
		all.map( ( { paused, currentTime } ) => ( { paused, currentTime } ) )
	);

const expectPlaying = ( videos ) =>
	expect
		.poll( async () =>
			( await statesOf( videos ) ).every(
				( { paused, currentTime } ) => ! paused && currentTime > 0.2
			)
		)
		.toBe( true );

const expectPaused = async ( videos ) => {
	const paused = ( await statesOf( videos ) ).map(
		( state ) => state.paused
	);
	expect( paused ).toEqual( [ true, true ] );
};

test( 'nothing plays by itself, and one button plays and pauses both', async ( {
	page,
} ) => {
	const { frame, videos, button } = await at( page, FADE );
	const shape = await frame.boundingBox();
	await page.waitForTimeout( 10000 );
	expect( await statesOf( videos ) ).toEqual( [
		{ paused: true, currentTime: 0 },
		{ paused: true, currentTime: 0 },
	] );

	await expect( button ).toHaveAccessibleName( 'Play videos' );
	await button.click();
	await expect( button ).toHaveAccessibleName( 'Pause videos' );
	await expectPlaying( videos );
	// The clip has another shape than its poster.
	expect( await frame.boundingBox() ).toEqual( shape );
	await button.click();
	await expect( button ).toHaveAccessibleName( 'Play videos' );
	await expectPaused( videos );
} );

for ( const [ name, index ] of Object.entries( {
	wipe: MIRRORED,
	diagonal: DIAGONAL,
	curve: CURVE,
} ) ) {
	test( `the divider of a ${ name } moves while they play, and the button does not move it`, async ( {
		page,
	} ) => {
		const { frame, videos, range, button } = await at( page, index );
		await button.click();
		await expect( range ).toHaveValue( '50' );
		await expectPlaying( videos );
		const { x, y, width, height } = await frame.boundingBox();
		await page.mouse.click( x + width * 0.7, y + height / 2 );
		await expect( range ).toHaveValue( index === MIRRORED ? '30' : '70' );
		await page.keyboard.press( 'ArrowLeft' );
		await expect( range ).toHaveValue( index === MIRRORED ? '31' : '69' );
		await expectPlaying( videos );
		await button.click();
		await expectPaused( videos );
	} );
}

test( 'of two cases each one plays alone', async ( { page } ) => {
	const { root } = await at( page, CASES );
	const [ first, second ] = await root
		.locator( '.gslider-before-after-case' )
		.all();
	const buttonOf = ( one ) => one.locator( '.gslider-before-after-play' );
	const videosOf = ( one ) => one.locator( 'video' );
	await buttonOf( second ).click();
	await expectPlaying( videosOf( second ) );
	await expectPaused( videosOf( first ) );
	await expect( buttonOf( second ) ).toHaveAccessibleName(
		'Pause videos, case 2 of 2'
	);
	await expect( buttonOf( first ) ).toHaveAccessibleName(
		'Play videos, Kitchen'
	);

	await buttonOf( first ).click();
	await expectPlaying( videosOf( first ) );
	await buttonOf( second ).click();
	await expectPaused( videosOf( second ) );
	await expectPlaying( videosOf( first ) );
} );

test( 'both stop at the end of the first, and the next press starts them again', async ( {
	page,
} ) => {
	const { videos, button } = await at( page, FADE );
	await button.click();
	await expectPlaying( videos );
	await videos.first().evaluate( ( video ) => {
		video.currentTime = video.duration - 0.3;
	} );
	await expect( button ).toHaveAccessibleName( 'Play videos' );
	await expectPaused( videos );
	await button.click();
	await expectPlaying( videos );
	const [ first ] = await statesOf( videos );
	expect( first.currentTime ).toBeLessThan( 4 );
} );

test( 'they play on in the large view and back on the page', async ( {
	page,
} ) => {
	const { root, videos, button } = await at( page, FADE );
	await button.click();
	await expectPlaying( videos );
	const timeOf = async () => ( await statesOf( videos ) )[ 0 ].currentTime;
	let time = await timeOf();
	for ( const step of [
		() => root.locator( '.gslider-before-after-expand' ).click(),
		() => page.keyboard.press( 'Escape' ),
	] ) {
		await step();
		await expect.poll( timeOf ).toBeGreaterThan( time + 0.2 );
		time = await timeOf();
		await expect( button ).toHaveAccessibleName( 'Pause videos' );
		await expect( button ).toBeVisible();
	}
	await expectPlaying( videos );
} );

test( 'the button works in the large view, also by key', async ( { page } ) => {
	const { root, videos, button } = await at( page, FADE );
	await root.locator( '.gslider-before-after-expand' ).click();
	await button.focus();
	await page.keyboard.press( ' ' );
	await expectPlaying( videos );
	await page.keyboard.press( 'Enter' );
	await expectPaused( videos );
} );

for ( const width of [ 1280, 820, 390 ] ) {
	test( `at ${ width }px the button is in its corner at the start and meets nothing`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 800 } );
		for ( const index of [
			WIPE,
			FADE,
			MIRRORED,
			UPRIGHT,
			DIAGONAL,
			HERO,
			HERO_TOP,
			HERO_UPRIGHT,
			HERO_TOP_UPRIGHT,
		] ) {
			const { root, frame, button } = await at( page, index );
			const own = await button.boundingBox();
			const box = await frame.boundingBox();
			const side =
				index === MIRRORED
					? box.x + box.width - own.x - own.width
					: own.x - box.x;
			expect( side ).toBeCloseTo( 12, 0 );
			// Content at the bottom of the picture has the lower corners.
			const edge = [ HERO, HERO_UPRIGHT ].includes( index )
				? own.y - box.y
				: box.y + box.height - own.y - own.height;
			expect( edge ).toBeCloseTo( 12, 0 );

			// A label without room for its text leaves the picture.
			for ( const label of await root
				.locator( '.gslider-before-after-label' )
				.all() ) {
				const { x, width: length } = await label.boundingBox();
				expect( x ).toBeGreaterThan( box.x );
				expect( x + length ).toBeLessThan( box.x + box.width );
			}

			const met = await root.evaluate( ( wrapper ) => {
				const rectOf = ( element ) => {
					const range = document.createRange();
					range.selectNodeContents( element );
					// The box of a watermark is the whole picture.
					return element.matches( '.gslider-before-after-watermark' )
						? range.getBoundingClientRect()
						: element.getBoundingClientRect();
				};
				const play = rectOf(
					wrapper.querySelector( '.gslider-before-after-play' )
				);
				return [
					...wrapper.querySelectorAll(
						'.gslider-before-after-label, .gslider-before-after-expand, .gslider-play-pause, .gslider-before-after-watermark, .gslider-before-after-content'
					),
				]
					.filter( ( element ) => {
						const other = rectOf( element );
						return (
							other.left < play.right &&
							other.right > play.left &&
							other.top < play.bottom &&
							other.bottom > play.top
						);
					} )
					.map( ( { className } ) => className );
			} );
			expect( met ).toEqual( [] );
		}
	} );
}

test( 'without scripts the divider compares the posters', async ( {
	browser,
} ) => {
	const context = await browser.newContext( { javaScriptEnabled: false } );
	const page = await context.newPage();
	await page.goto( '/before-after-video/' );
	const root = page.locator( '.gslider-before-after-wrapper' ).first();
	await expect( root.locator( 'video[poster]' ) ).toHaveCount( 2 );
	await expect( root.locator( '.gslider-before-after-play' ) ).toBeHidden();
	await context.close();
} );
