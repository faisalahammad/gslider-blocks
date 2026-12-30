/**
 * A Before/After comparison of two video files: one button plays and pauses
 * both, they stay in step, and the divider works all the time. On Linux, WebKit plays no video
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
/** It starts by itself and loops, and so do two cases that are far apart, and two in a carousel. */
const [ LOOP, FAR_APART, CAROUSEL ] = [ 11, 12, 13 ];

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

const differenceOf = async ( videos ) => {
	const [ first, second ] = await statesOf( videos );
	return Math.abs( first.currentTime - second.currentTime );
};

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
	// Each one stops at a time of its own.
	await expect.poll( () => differenceOf( videos ) ).toBeLessThan( 0.005 );
	await expect
		.poll( () =>
			videos.evaluateAll( ( all ) => {
				const [ first, second ] = all.map( ( video ) => {
					const canvas = document.createElement( 'canvas' );
					const context = canvas.getContext( '2d' );
					context.drawImage( video, 0, 0, 160, 90 );
					return context.getImageData( 0, 0, 160, 90 ).data;
				} );
				return first.every(
					( value, index ) => value === second[ index ]
				);
			} )
		)
		.toBe( true );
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
	await videos.evaluateAll( ( all ) => {
		window.jumps = 0;
		all.forEach( ( video ) =>
			video.addEventListener( 'seeking', () => window.jumps++ )
		);
	} );
	await button.click();
	await expect( button ).toHaveAccessibleName( 'Play videos' );
	await expectPaused( videos );
	await page.waitForTimeout( 1000 );
	await expectPaused( videos );
	expect( await page.evaluate( () => window.jumps ) ).toBe( 2 );

	// Some themes have such a rule for every button.
	await page.addStyleTag( {
		content:
			'button:not(:hover):not(:active):not(.has-background) { background-color: #28303d; color: #d1e4dd; }',
	} );
	await page.mouse.move( 1, 1 );
	await expect( button ).toHaveCSS(
		'background-color',
		'rgb(255, 255, 255)'
	);
	await expect( button ).toHaveCSS( 'color', 'rgb(14, 18, 22)' );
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
	// Both in view: one that is scrolled away pauses.
	await page.setViewportSize( { width: 1280, height: 1200 } );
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

// Out of view. Gives back the way to it.
const lookAway = async ( page, frame ) => {
	await page.evaluate( () => window.scrollTo( 0, 0 ) );
	await expect( frame ).not.toBeInViewport();
	await page.waitForTimeout( 500 );
	return () => frame.scrollIntoViewIfNeeded();
};

test( 'with both options they start in view and stay in step over two loops, and the button stops them', async ( {
	page,
} ) => {
	const { frame, videos, button } = await at( page, LOOP );
	await expectPlaying( videos );
	await expect( button ).toHaveAccessibleName( 'Pause videos' );
	await videos.first().evaluate(
		( video ) =>
			new Promise( ( resolve ) => {
				let loops = 0;
				video.addEventListener( 'ended', () => {
					if ( ++loops === 2 ) {
						resolve();
					}
				} );
			} )
	);
	await expectPlaying( videos );
	expect( await differenceOf( videos ) ).toBeLessThan( 0.1 );

	const back = await lookAway( page, frame );
	await expectPaused( videos );
	await back();
	await expectPlaying( videos );

	await button.click();
	await expectPaused( videos );
	await (
		await lookAway( page, frame )
	)();
	await page.waitForTimeout( 1000 );
	await expectPaused( videos );
	await expect( button ).toHaveAccessibleName( 'Play videos' );
} );

test( 'of two cases only the one in view plays, and a pause is for one alone', async ( {
	page,
} ) => {
	const { root } = await at( page, FAR_APART );
	const [ first, second ] = await root
		.locator( '.gslider-before-after-case' )
		.all();
	const show = ( one ) =>
		one.locator( '.gslider-before-after-frame' ).evaluate( ( element ) =>
			element.scrollIntoView( {
				block: 'center',
				behavior: 'instant',
			} )
		);
	const expectOnly = async ( one, other ) => {
		await expectPlaying( one.locator( 'video' ) );
		await expectPaused( other.locator( 'video' ) );
	};
	await expectOnly( first, second );
	await show( second );
	await expectOnly( second, first );
	await second.locator( '.gslider-before-after-play' ).click();
	await show( first );
	await expectOnly( first, second );
	await show( second );
	await page.waitForTimeout( 1000 );
	await expectPaused( second.locator( 'video' ) );
	await expectPaused( first.locator( 'video' ) );
} );

test( 'in a carousel the videos of a hidden slide pause, and the button is for its case alone', async ( {
	page,
} ) => {
	const { root } = await at( page, CAROUSEL );
	const [ first, second ] = await root.locator( '.swiper-slide' ).all();
	const next = root.locator( '.swiper-button-next' );
	const previous = root.locator( '.swiper-button-prev' );
	const pauseOf = ( one ) => one.locator( '.gslider-before-after-play' );
	await expectPlaying( first.locator( 'video' ) );
	await expectPaused( second.locator( 'video' ) );

	await next.click();
	await expectPlaying( second.locator( 'video' ) );
	await expectPaused( first.locator( 'video' ) );

	await pauseOf( second ).click();
	await expectPaused( second.locator( 'video' ) );
	await expect( second ).toBeInViewport( { ratio: 0.5 } );
	// Neither the slider nor the divider of the case is paused with them.
	await expect( root ).not.toHaveClass( /is-paused/ );
	await expect( second ).not.toHaveClass( /is-paused/ );
	await expect( second.locator( '.gslider-play-pause' ) ).toBeVisible();

	await previous.click();
	await expectPlaying( first.locator( 'video' ) );
	await next.click();
	await expect( second ).toBeInViewport( { ratio: 0.5 } );
	await page.waitForTimeout( 1000 );
	await expectPaused( second.locator( 'video' ) );
	await expect( pauseOf( second ) ).toHaveAccessibleName(
		'Play videos, case 2 of 2'
	);
} );

test( 'nothing starts by itself for less motion, but the button plays', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const { videos, button } = await at( page, LOOP );
	await page.waitForTimeout( 1500 );
	await expectPaused( videos );
	await button.click();
	await expectPlaying( videos );
} );

for ( const [ late, side ] of [ 'first', 'second' ].entries() ) {
	// That one is not paused: Safari on iOS would load nothing more for it.
	test( `the other one waits while the ${ side } has nothing to show`, async ( {
		page,
	} ) => {
		const { videos, button } = await at( page, FADE );
		await button.click();
		await expectPlaying( videos );
		// A browser tells this of a file that arrives too slowly.
		const setLoaded = ( isLoaded ) =>
			videos.nth( late ).evaluate( ( video, isOn ) => {
				if ( isOn ) {
					delete video.readyState;
				} else {
					Object.defineProperty( video, 'readyState', {
						value: 2,
						configurable: true,
					} );
				}
			}, isLoaded );
		await setLoaded( false );
		await expect
			.poll( async () =>
				( await statesOf( videos ) ).map( ( { paused } ) => paused )
			)
			.toEqual( [ late !== 0, late !== 1 ] );
		await expect( button ).toHaveAccessibleName( 'Pause videos' );
		await setLoaded( true );
		await expectPlaying( videos );
		expect( await differenceOf( videos ) ).toBeLessThan( 0.1 );
	} );
}

test( 'the button leaves with a file that does not load', async ( {
	page,
} ) => {
	const { videos, button } = await at( page, FADE );
	await videos.nth( 1 ).evaluate( ( video ) => {
		// An image.
		video.src = video.poster;
	} );
	await expect( button ).toBeHidden();
	expect( ( await statesOf( videos ) )[ 0 ].paused ).toBe( true );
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
