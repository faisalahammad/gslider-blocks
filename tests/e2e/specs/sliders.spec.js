/**
 * Every slider, used in a browser on the front end. The pages come from
 * tests/e2e/site/pages.mjs.
 */
const { readFileSync } = require( 'fs' );
const path = require( 'path' );
const { test, expect, Slider } = require( '../slider' );

/** A saved slider with its styles and an icon in each custom arrow. */
const ICON_ARROWS = path.join(
	__dirname,
	'../../../src/blocks/image-slider/test/fixtures/content/1.2.3-icon-arrows.html'
);

/** Page slug: its block and how many slides it shows at 1280px. */
const SLIDERS = {
	base: { block: 'base', shown: 1 },
	'image-slider': { block: 'image-slider', shown: 1 },
	'image-row': { block: 'image-slider', shown: 1 },
	'image-grid': { block: 'image-slider', shown: 1 },
	'image-fade': { block: 'image-slider', shown: 1 },
	'image-flip': { block: 'image-slider', shown: 1 },
	'image-cube': { block: 'image-slider', shown: 1 },
	'image-cards': { block: 'image-slider', shown: 1 },
	'image-creative': { block: 'image-slider', shown: 1 },
	'image-step': { block: 'image-slider', shown: 2 },
	'image-vertical': { block: 'image-slider', isVertical: true, shown: 1 },
	'image-rows': { block: 'image-slider', shown: 6 },
	'image-thumbnails': { block: 'image-slider', shown: 1 },
	'logo-carousel': { block: 'logo-carousel', shown: 2 },
	testimonial: { block: 'testimonial', shown: 1 },
	'testimonial-columns': { block: 'testimonial', shown: 3 },
	'testimonial-vertical': { block: 'testimonial', isVertical: true },
	'flexi-content': { block: 'flexi-content', shown: 1 },
	'post-carousel': { block: 'post-carousel', shown: 2 },
	'product-carousel': { block: 'product-carousel', shown: 3 },
	'post-full-page-step': { block: 'post-carousel', shown: 2 },
	'product-full-page-step': { block: 'product-carousel', shown: 2 },
	'post-vertical': { block: 'post-carousel', isVertical: true },
	'product-vertical': { block: 'product-carousel', isVertical: true },
	'post-thumbnails': { block: 'post-carousel', shown: 1 },
	'post-fade': { block: 'post-carousel', shown: 1 },
	'post-cube': { block: 'post-carousel', shown: 1 },
	'post-flip': { block: 'post-carousel', shown: 1 },
	'post-coverflow': { block: 'post-carousel', shown: 1 },
	'post-cards': { block: 'post-carousel', shown: 1 },
};

const open = async ( page, slug, block ) => {
	await page.goto( `/${ slug }/` );
	return new Slider( page, block ).ready();
};

for ( const [ slug, { block, shown, isVertical } ] of Object.entries(
	SLIDERS
) ) {
	test.describe( slug, () => {
		test( 'arrows go through every slide and back', async ( { page } ) => {
			const slider = await open( page, slug, block );
			const total = await slider.count();
			const pages = await slider.goAround( () =>
				slider.press( slider.next )
			);

			expect( new Set( pages.flat() ).size ).toBe( total );
			for ( const view of pages ) {
				expect( view, 'no empty slot' ).not.toContain( '' );
				if ( shown ) {
					expect( view ).toHaveLength( shown );
				}
			}

			// Back at the first page: previous goes to the last one.
			expect( await slider.press( slider.prev ) ).toEqual(
				pages[ pages.length - 1 ]
			);
		} );

		test( 'pagination dots and a swipe move it', async ( { page } ) => {
			const slider = await open( page, slug, block );
			const first = await slider.view();

			const last = await slider.press( slider.dots.last() );
			expect( last ).not.toEqual( first );
			expect( last ).not.toContain( '' );
			expect( await slider.press( slider.dots.first() ) ).toEqual(
				first
			);

			const swiped = await slider.swipe( isVertical );
			expect( swiped ).not.toEqual( first );
			expect( swiped ).not.toContain( '' );
		} );
	} );
}

test( 'image-rows: two rows page together and keep one height', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-rows', 'image-slider' );
	const heightOf = async () => ( await slider.track.boundingBox() ).height;
	const boxOf = ( n ) =>
		slider.track.locator( '.swiper-slide' ).nth( n ).boundingBox();

	// The first column holds the first two images.
	const [ first, below, beside ] = [
		await boxOf( 0 ),
		await boxOf( 1 ),
		await boxOf( 2 ),
	];
	expect( below.x ).toBeCloseTo( first.x, 0 );
	expect( below.y - first.y - first.height ).toBeCloseTo( 20, 0 );
	expect( beside.y ).toBeCloseTo( first.y, 0 );
	expect( beside.x - first.x - first.width ).toBeCloseTo( 20, 0 );

	const height = await heightOf();
	expect( height ).toBeCloseTo( 2 * first.height + 20, 0 );
	await slider.goAround( async () => {
		const view = await slider.press( slider.next );
		expect( await heightOf() ).toBe( height );
		return view;
	} );

	await page.setViewportSize( { width: 390, height: 900 } );
	await slider.settle();
	expect( await slider.inView() ).toHaveLength( 1 );
	expect( await heightOf() ).toBeLessThan( height );
} );

test( 'image-vertical-not-mobile: the direction follows the window', async ( {
	page,
} ) => {
	const slider = await open(
		page,
		'image-vertical-not-mobile',
		'image-slider'
	);
	// Whether the slides stand one above the other, and the page can be
	// scrolled from the slider.
	const layout = () =>
		slider.track.evaluate( ( track ) => {
			const [ first, second ] = [
				...track.querySelectorAll( '.swiper-slide' ),
			].map( ( slide ) => slide.getBoundingClientRect() );
			const swiper = track.closest( '.swiper' );
			return [
				Math.round( Math.abs( second.top - first.top ) ) > 0,
				Math.round( Math.abs( second.left - first.left ) ) > 0,
				swiper.classList.contains( 'swiper-vertical' ),
				window.getComputedStyle( swiper ).touchAction,
			];
		} );
	const vertical = [ true, false, true, 'auto' ];
	const horizontal = [ false, true, false, 'pan-y' ];
	const resize = async ( width ) => {
		await page.setViewportSize( { width, height: 900 } );
		await slider.settle();
	};

	await resize( 1280 );
	expect( await layout() ).toEqual( vertical );
	const second = await slider.press( slider.next );

	await resize( 390 );
	await expect.poll( layout ).toEqual( horizontal );
	expect( await slider.view(), 'the same slide' ).toEqual( second );
	const third = await slider.press( slider.next );
	expect( third ).not.toEqual( second );
	expect( await slider.press( slider.prev ) ).toEqual( second );
	expect( await slider.swipe() ).toEqual( third );

	await resize( 820 );
	await expect.poll( layout ).toEqual( vertical );
	expect( await slider.view(), 'the same slide' ).toEqual( third );
	expect( await slider.press( slider.prev ) ).toEqual( second );
} );

test( 'image-vertical-scroll: the page goes on at the last slide', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-vertical-scroll', 'image-slider' );
	const scrolled = () => page.evaluate( () => window.scrollY );
	const box = await slider.track.boundingBox();
	const move = async () => {
		if ( await slider.hasFinger() ) {
			await slider.swipe( true );
		} else {
			await page.mouse.move( box.x + box.width / 4, box.y + 100 );
			await page.mouse.wheel( 0, 120 );
			await slider.settle();
		}
	};

	const first = await slider.view();
	const start = await scrolled();
	await move();
	expect( await slider.view() ).not.toEqual( first );
	expect( await scrolled(), 'the page stands still' ).toBe( start );

	const last = await slider.press( slider.dots.last() );
	await move();
	await expect.poll( scrolled ).toBeGreaterThan( start );
	expect( await slider.view() ).toEqual( last );
} );

for ( const block of [ 'post', 'product' ] ) {
	const slug = `${ block }-full-page-step`;

	test( `${ slug }: swiping skips no page`, async ( { page } ) => {
		const slider = await open( page, slug, `${ block }-carousel` );
		const pages = await slider.goAround( () => slider.swipe() );

		expect( new Set( pages.flat() ).size ).toBe( await slider.count() );
		expect( pages.flat() ).not.toContain( '' );
	} );

	test( `${ slug }: a swipe leaves both arrows enabled`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, `${ block }-carousel` );
		const expectArrows = async () => {
			for ( const arrow of [ slider.next, slider.prev ] ) {
				await expect( arrow ).toBeEnabled();
				await expect( arrow ).toHaveAttribute( 'tabindex', '0' );
				await expect( arrow ).toHaveCSS( 'opacity', '1' );
			}
		};

		// To the last page, around to the first, and back to the first again.
		await slider.press( slider.dots.nth( -2 ) );
		await slider.swipe();
		await expectArrows();
		await slider.press( slider.next );
		await expectArrows();
		await slider.press( slider.dots.nth( 1 ) );
		await slider.swipe( false, true );
		await expectArrows();
		await slider.press( slider.next );
		await expectArrows();
	} );

	test( `${ slug }: a resize keeps the order of the slides`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, `${ block }-carousel` );
		const before = await slider.goAround( () => slider.swipe() );

		// One swipe more each time, so the loop is left at different slides.
		for ( const swipes of [ 1, 2, 3, 4 ] ) {
			await page.setViewportSize( { width: 390, height: 900 } );
			await slider.settle();
			for ( let i = 0; i < swipes; i++ ) {
				await slider.swipe();
			}
			await page.setViewportSize( { width: 1280, height: 900 } );
			await slider.settle();
			await slider.press( slider.dots.first() );
			expect( await slider.inView() ).toEqual( before[ 0 ] );
		}

		expect( await slider.goAround( () => slider.swipe() ) ).toEqual(
			before
		);
	} );
}

test( 'an arrow moves only its own slider', async ( { page } ) => {
	const posts = await open( page, 'two-sliders', 'post-carousel' );
	const products = await new Slider( page, 'product-carousel' ).ready();
	const firstPosts = await posts.view();
	const firstProducts = await products.view();

	const movedPosts = await posts.press( posts.next );
	expect( movedPosts ).not.toEqual( firstPosts );
	expect( await products.inView() ).toEqual( firstProducts );

	expect( await products.press( products.next ) ).not.toEqual(
		firstProducts
	);
	expect( await posts.inView() ).toEqual( movedPosts );
} );

test( 'a thumbnail shows its slide', async ( { page } ) => {
	const slider = await open( page, 'post-thumbnails', 'post-carousel' );
	const thumbnail = slider.root
		.locator( '.swiper' )
		.nth( 1 )
		.locator( '.swiper-slide' )
		.nth( 3 );

	expect( ( await slider.press( thumbnail ) )[ 0 ] ).toContain( 'Post 4' );
} );

for ( const key of [ null, 'Enter', 'Space' ] ) {
	test( `image-video-file: the file plays after ${
		key || 'a click'
	} and pauses on the next slide`, async ( { page } ) => {
		const files = [];
		page.on( 'request', ( request ) => {
			if ( request.url().endsWith( '.webm' ) ) {
				files.push( request.url() );
			}
		} );
		const slider = await open( page, 'image-video-file', 'image-slider' );
		await slider.press( slider.next );
		const box = slider.track.locator( '.gslider-embed-video' );
		const button = box.getByRole( 'button', { name: 'Play video' } );
		expect( files ).toEqual( [] );

		if ( key ) {
			await button.focus();
			await page.keyboard.press( key );
		} else {
			await button.click();
		}
		const video = box.locator( 'video' );
		await expect( video ).toHaveJSProperty( 'controls', true );
		await expect( video ).toBeFocused();
		await expect
			.poll( () => video.evaluate( ( { currentTime } ) => currentTime ) )
			.toBeGreaterThan( 0 );
		const [ player, frame ] = await Promise.all( [
			video.boundingBox(),
			box.boundingBox(),
		] );
		expect( player ).toEqual( frame );

		await slider.press( slider.next );
		await expect( video ).toHaveJSProperty( 'paused', true );
	} );
}

test( 'image-video-files: one video plays at a time', async ( { page } ) => {
	const files = [];
	page.on( 'request', ( request ) => {
		if ( request.url().includes( '.webm' ) ) {
			files.push( request.url() );
		}
	} );
	const slider = await open( page, 'image-video-files', 'image-slider' );
	const boxes = slider.track.locator( '.gslider-embed-video' );
	const captions = slider.track.locator( '.gslider-image-slider-caption' );
	const videos = slider.track.locator( 'video' );
	const isPaused = ( n, paused ) =>
		expect( videos.nth( n ) ).toHaveJSProperty( 'paused', paused );
	const play = async ( n ) => {
		await boxes.nth( n ).getByRole( 'button' ).click();
		// The clip is short.
		await videos.nth( n ).evaluate( ( video ) => {
			video.loop = true;
		} );
		await isPaused( n, false );
	};
	expect( files ).toEqual( [] );
	await expect( captions.first() ).toBeVisible();

	await play( 0 );
	await expect( videos.first() ).toHaveAccessibleName( 'Image 1' );
	await expect( captions.first() ).toBeHidden();
	await expect( captions.nth( 1 ) ).toBeVisible();

	await play( 1 );
	await isPaused( 0, true );
	const view = await slider.view();
	await expect( videos.nth( 1 ) ).toBeFocused();
	await page.keyboard.press( 'ArrowRight' );
	await page.waitForTimeout( 800 );
	expect( await slider.view() ).toEqual( view );

	// The second video is still in view, next to an image.
	await slider.press( slider.next );
	await isPaused( 1, false );
	await slider.track.locator( 'a[data-fslightbox]' ).first().click();
	await expect( page.getByRole( 'dialog' ) ).toBeVisible();
	await isPaused( 1, true );
} );

test.describe( 'image-video-autoplay: when a video file ends, the slider', () => {
	// Longer than two autoplay delays of the page.
	const WAIT = 2500;

	const start = async ( page, key ) => {
		const slider = await open(
			page,
			'image-video-autoplay',
			'image-slider'
		);
		const slide = slider.track.locator( '.swiper-slide-active' );
		await expect( slide ).toHaveCount( 1 );
		if ( key ) {
			// The focus keeps the slider still.
			await slider.next.focus();
			await page.keyboard.press( key );
			await slider.settle();
			await slide.getByRole( 'button', { name: 'Play video' } ).focus();
			await page.keyboard.press( key );
		} else {
			await slide.getByRole( 'button', { name: 'Play video' } ).click();
			await page.mouse.move( 0, 0 );
		}
		const video = slider.track.locator( 'video' );
		await expect( video ).toHaveCount( 1 );
		await video.evaluate( ( player ) => {
			player.playbackRate = 4;
		} );
		const at = async () => ( await slider.inView() ).join();
		await slider.settle();
		return {
			slider,
			video,
			at,
			ends: () => expect( video ).toHaveJSProperty( 'ended', true ),
			staysAt: async ( place ) => {
				await page.waitForTimeout( WAIT );
				expect( await at() ).toBe( place );
			},
			// One whole slide is in view, and it is another one.
			movesFrom: async ( place ) => {
				expect( place ).toBeTruthy();
				await expect
					.poll( async () => {
						const names = await slider.inView();
						return (
							names.length === 1 &&
							!! names[ 0 ] &&
							names[ 0 ] !== place
						);
					} )
					.toBe( true );
			},
		};
	};

	test( 'moves on, and waits while it is played again', async ( {
		page,
	} ) => {
		const { video, at, ends, staysAt, movesFrom } = await start( page );
		const place = await at();
		await ends();
		// As the player's own play button does, before the slider moves on.
		await video.evaluate( ( player ) => {
			player.loop = true;
			return player.play();
		} );
		await staysAt( place );
		await expect( video ).toHaveJSProperty( 'paused', false );

		await video.evaluate( ( player ) => {
			player.loop = false;
		} );
		await ends();
		await movesFrom( place );
		// The space bar belongs to the page again.
		await page.keyboard.press( 'Space' );
		await expect( video ).toHaveJSProperty( 'paused', true );
	} );

	test( 'stays paused after a press on pause', async ( { page } ) => {
		const { slider, at, ends, staysAt, movesFrom } = await start( page );
		const place = await at();
		const button = slider.root.locator( '.gslider-play-pause' );
		await button.click();
		await page.mouse.move( 0, 0 );
		await ends();
		await staysAt( place );
		await button.click();
		await movesFrom( place );
	} );

	test( 'waits for the keyboard focus', async ( { page } ) => {
		const { video, at, ends, staysAt, movesFrom } = await start(
			page,
			'Enter'
		);
		const place = await at();
		await expect( video ).toBeFocused();
		await ends();
		await staysAt( place );
		await video.blur();
		await movesFrom( place );
	} );

	test( 'waits until it is on the screen again', async ( { page } ) => {
		const { slider, at, ends, staysAt, movesFrom } = await start( page );
		const place = await at();
		await page.evaluate( () =>
			window.scrollTo( 0, document.body.scrollHeight )
		);
		await expect( slider.track ).not.toBeInViewport();
		await ends();
		await staysAt( place );
		await slider.track.scrollIntoViewIfNeeded();
		await movesFrom( place );
	} );
} );

test( 'image-video-captions: a clicked video offers them, a loop shows them', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-video-captions', 'image-slider' );
	/**
	 * The captions of a video.
	 *
	 * @param {Object} video Locator of the video.
	 * @return {Promise<Array>} Mode, language, name and the text on screen.
	 */
	const captionsOf = ( video ) =>
		video.evaluate( ( { textTracks } ) =>
			[ ...textTracks ].map( ( track ) => [
				track.mode,
				track.language,
				track.label,
				track.activeCues?.[ 0 ]?.text ?? '',
			] )
		);
	const box = slider.track.locator( '.gslider-embed-video' );
	await box.getByRole( 'button', { name: 'Play video' } ).click();
	const video = box.locator( 'video' );
	await expect
		.poll( () => captionsOf( video ) )
		.toEqual( [ [ 'disabled', 'en', 'English', '' ] ] );
	// What the menu of the browser does.
	await video.evaluate( ( { textTracks } ) => {
		textTracks[ 0 ].mode = 'showing';
	} );
	const shown = [ [ 'showing', 'en', 'English', 'The caption of the clip' ] ];
	await expect.poll( () => captionsOf( video ) ).toEqual( shown );

	await slider.press( slider.next );
	const loop = slider.track.locator( '.gslider-autoplay-video' );
	await expect.poll( () => captionsOf( loop ) ).toEqual( shown );
	// They stand at the lower end of the video, which no slide cuts off.
	expect(
		await loop.evaluate(
			( element ) =>
				element.closest( '.swiper-slide' ).getBoundingClientRect()
					.bottom - element.getBoundingClientRect().bottom
		)
	).toBeGreaterThan( -1 );
} );

for ( const { width, queries } of [
	{ width: 1280, queries: [ '', '', '' ] },
	{ width: 820, queries: [ '?tablet', '', '' ] },
	{ width: 390, queries: [ '?phone', '?phone', '' ] },
] ) {
	test( `image-device-images: each slide shows its image at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/image-device-images/' );
		const links = page.locator( 'a.gslider-image-link' );
		await expect( links ).toHaveCount( 3 );
		await expect
			.poll( () =>
				links
					.locator( 'img' )
					.evaluateAll( ( images ) =>
						images.map(
							( { currentSrc } ) =>
								currentSrc && new URL( currentSrc ).search
						)
					)
			)
			.toEqual( queries );
		// The lightbox opens the main image on every device.
		for ( const link of await links.all() ) {
			await expect( link ).toHaveAttribute( 'href', /^[^?]+$/ );
		}
	} );
}

test.describe( 'image-video-background', () => {
	const openLoops = async ( page, name = 'image-video-background' ) => {
		const files = [];
		page.on( 'request', ( request ) => {
			if ( request.url().includes( '.webm' ) ) {
				files.push( request.url().split( '?' )[ 1 ] );
			}
		} );
		const slider = await open( page, name, 'image-slider' );
		const loops = slider.track.locator( '.gslider-autoplay-video' );
		return {
			slider,
			files,
			button: slider.root.locator( '.gslider-play-pause' ),
			plays: ( ...expected ) =>
				expect
					.poll( () =>
						loops.evaluateAll( ( videos ) =>
							videos.map( ( { paused } ) => ! paused )
						)
					)
					.toEqual( expected ),
		};
	};

	test( 'the video in view plays, and the button stops it', async ( {
		page,
		browserName,
	} ) => {
		const { slider, files, button, plays } = await openLoops( page );
		await plays( true, false );
		expect( new Set( files ) ).toEqual( new Set( [ '1' ] ) );
		await slider.press( slider.next );
		await plays( false, true );

		const view = await slider.view();
		// The button is the first stop of the Tab key in the slider.
		await slider.root.evaluate( ( root ) => {
			root.tabIndex = -1;
			root.focus();
		} );
		await page.keyboard.press(
			browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
		);
		await expect( button ).toBeFocused();
		for ( const key of [ 'Enter', 'Space' ] ) {
			await button.press( key );
			await plays( false, false );
			await button.press( key );
			await plays( false, true );
		}
		await page.waitForTimeout( 1500 );
		// The button does not start the slides.
		expect( await slider.view() ).toEqual( view );
	} );

	test( 'it stands still behind the lightbox', async ( { page } ) => {
		const { slider, plays } = await openLoops( page );
		await plays( true, false );
		// By script, because the image is not in view.
		await slider.track
			.locator( 'a[data-fslightbox]' )
			.first()
			.evaluate( ( link ) => link.click() );
		const dialog = page.getByRole( 'dialog' );
		await expect( dialog ).toBeVisible();
		await plays( false, false );
		await page.keyboard.press( 'Escape' );
		await expect( dialog ).toBeHidden();
		await plays( true, false );
	} );

	test( 'it is not loaded on a device where it is off', async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		const { slider, files, button, plays } = await openLoops(
			page,
			'image-video-background-devices'
		);
		await expect( button ).toBeHidden();
		await slider.press( slider.next );
		await page.waitForTimeout( 500 );
		await plays( false, false );
		expect( files ).toEqual( [] );

		// The menu of the theme takes another height, which moves the slider.
		const resize = async ( width ) => {
			await page.setViewportSize( { width, height: 844 } );
			await slider.root.scrollIntoViewIfNeeded();
		};
		await resize( 820 );
		await plays( false, true );
		await expect( button ).toBeVisible();

		await resize( 390 );
		await plays( false, false );
		await expect(
			slider.track.locator( '.gslider-autoplay-video' ).nth( 1 )
		).toHaveCSS( 'opacity', '0' );
		await expect( button ).toBeHidden();
	} );

	test( 'it is not loaded for visitors who save data', async ( { page } ) => {
		await page.addInitScript( () =>
			Object.defineProperty( window.navigator, 'connection', {
				value: { saveData: true },
			} )
		);
		const { slider, files, button, plays } = await openLoops( page );
		await expect( button ).toBeHidden();
		await slider.press( slider.next );
		await page.waitForTimeout( 500 );
		await plays( false, false );
		expect( files ).toEqual( [] );
	} );

	test( 'only the image shows with reduced motion', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const { slider, files, button, plays } = await openLoops( page );
		await expect( button ).toBeHidden();
		await slider.press( slider.next );
		await plays( false, false );
		expect( files ).toEqual( [] );
	} );
} );

for ( const width of [ 1280, 820, 390 ] ) {
	test( `a color lies over the images, not over a player, at ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 844 } );
		const slider = await open( page, 'image-overlay', 'image-slider' );
		const colors = await slider.track
			.locator( '.gslider-image-item' )
			.evaluateAll( ( items ) =>
				items.map( ( item ) => {
					const { content, backgroundColor } =
						window.getComputedStyle( item, '::after' );
					return content === 'none' ? 'none' : backgroundColor;
				} )
			);
		const color =
			width === 820 ? 'rgba(0, 0, 0, 0)' : 'rgba(255, 0, 0, 0.5)';
		expect( colors ).toEqual( [ color, 'none', color ] );

		// The button of the slide is on top, and the link below gets the press.
		await slider.track
			.getByRole( 'link', { name: 'Button 1' } )
			.click( { trial: true } );
		await slider.track
			.locator( '.gslider-image-slider-content-wrapper' )
			.first()
			.click();
		await expect( page ).toHaveURL( /\/ready\/\?image=1$/ );
	} );
}

test.describe( 'the button of a slide', () => {
	const openButtons = async ( page, name = 'image-slide-button' ) => {
		const slider = await open( page, name, 'image-slider' );
		return {
			slider,
			button: ( n ) =>
				slider.track.getByRole( 'link', {
					name: `Button ${ n }`,
					exact: true,
					includeHidden: true,
				} ),
		};
	};

	for ( const width of [ 1280, 820, 390 ] ) {
		test( `is a named link in its slide at ${ width }px`, async ( {
			page,
			browserName,
		} ) => {
			await page.setViewportSize( { width, height: 844 } );
			const { slider, button } = await openButtons( page );
			await expect( button( 1 ) ).toBeVisible();
			// The text follows Show Caption, which is on for desktops only.
			await expect( slider.track.getByText( 'Caption 1' ) ).toBeVisible( {
				visible: width === 1280,
			} );
			const { height } = await button( 1 ).boundingBox();
			expect( height ).toBeGreaterThanOrEqual( 24 );

			// Only the button in view is a stop of the Tab key.
			await slider.root.evaluate( ( root ) => {
				root.tabIndex = -1;
				root.focus();
			} );
			const stops = [];
			for ( let i = 0; i < 12; i++ ) {
				await page.keyboard.press(
					browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
				);
				stops.push(
					await page
						.locator( ':focus' )
						.evaluateAll( ( [ element ] ) => element?.textContent )
				);
			}
			expect(
				stops.filter( ( text ) => /^Button \d$/.test( text ) )
			).toEqual( [ 'Button 1' ] );

			await button( 1 ).click();
			await expect( page ).toHaveURL( /\/ready\/\?button=1$/ );
		} );
	}

	test( 'is gone while the video of its slide plays', async ( { page } ) => {
		const { slider, button } = await openButtons( page );
		await slider.press( slider.next );
		await expect( button( 2 ) ).toBeVisible();
		await slider.track.locator( '.gslider-embed-video-play' ).click();
		await expect( button( 2 ) ).toBeHidden();
		await button( 2 ).evaluate( ( link ) => link.focus() );
		await expect( button( 2 ) ).not.toBeFocused();
	} );

	test( 'takes no press in a slide behind the active one', async ( {
		page,
	} ) => {
		await open( page, 'image-slide-button-effects', 'image-slider' );
		const sliders = page.locator( '.gslider-image-slider-wrapper' );
		await expect( sliders ).toHaveCount( 5 );
		for ( const slider of await sliders.all() ) {
			const buttons = slider.locator( '.gslider-image-slider-button' );
			const pressable = () =>
				buttons.evaluateAll( ( links ) =>
					links
						.filter(
							( link ) =>
								window.getComputedStyle( link )
									.pointerEvents !== 'none' ||
								link.tabIndex >= 0
						)
						.map( ( link ) => link.textContent )
				);
			await slider.scrollIntoViewIfNeeded();
			await expect.poll( pressable ).toEqual( [ 'Button 1' ] );
			await slider.locator( '.swiper-button-next' ).click();
			await expect.poll( pressable ).toEqual( [ 'Button 2' ] );
			// Playwright presses only where the button itself is on top.
			await buttons
				.filter( { hasText: 'Button 2' } )
				.click( { trial: true } );
		}
	} );

	test( 'takes a press on every turned slide, as its image link does', async ( {
		page,
	} ) => {
		const { slider, button } = await openButtons(
			page,
			'image-coverflow-links'
		);
		// Playwright presses only what is on top in the middle.
		for ( const n of [ 1, 2, 3 ] ) {
			await button( n ).click( { trial: true } );
			await slider.track
				.locator( '.gslider-image-link' )
				.nth( n - 1 )
				.click( { trial: true } );
		}
		await button( 1 ).click();
		await expect( page ).toHaveURL( /\/ready\/\?button=1$/ );
	} );

	test( 'has its own look, also under the pointer and with the focus', async ( {
		page,
		browserName,
	} ) => {
		const { slider, button } = await openButtons(
			page,
			'image-slide-button-styled'
		);
		const first = button( 1 ).first();
		const normal = [ 'rgb(255, 255, 255)', 'rgb(10, 75, 120)' ];
		const active = [ 'rgb(0, 0, 0)', 'rgb(255, 215, 0)' ];
		const expectColors = async ( [ color, background ] ) => {
			await expect( first ).toHaveCSS( 'color', color );
			await expect( first ).toHaveCSS( 'background-color', background );
		};
		await page.mouse.move( 0, 0 );
		await expect( first ).toHaveCSS( 'font-weight', '700' );
		await expectColors( normal );
		await first.hover();
		await expectColors( active );
		await page.mouse.move( 0, 0 );
		await expectColors( normal );

		await slider.root.evaluate( ( root ) => {
			root.tabIndex = -1;
			root.focus();
		} );
		await expect( async () => {
			await page.keyboard.press(
				browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
			);
			await expect( first ).toBeFocused( { timeout: 100 } );
		} ).toPass();
		await expectColors( active );

		for ( const [ width, size, padding, radius ] of [
			[ 1280, '22px', '20px 48px', '999px' ],
			[ 820, '18px', '20px 48px', '999px' ],
			[ 390, '18px', '0px', '0px' ],
		] ) {
			await page.setViewportSize( { width, height: 844 } );
			await expect( first ).toHaveCSS( 'font-size', size );
			await expect( first ).toHaveCSS( 'padding', padding );
			await expect( first ).toHaveCSS( 'border-radius', radius );
		}
		const { height } = await first.boundingBox();
		expect( height ).toBeGreaterThanOrEqual( 24 );
	} );

	test( 'keeps its colors with the focus in a theme that fills links', async ( {
		page,
		browserName,
	} ) => {
		const { slider, button } = await openButtons(
			page,
			'image-slide-button-styled'
		);
		const first = button( 1 ).first();
		await page.addStyleTag( {
			content: `
				main a:focus:not(.one):not(.two):not(.three):not(.four) {
					outline: 2px solid transparent;
					background: rgba(255, 255, 255, 0.9);
					color: rgb(255, 255, 255);
				}
				* { transition: none !important; }
			`,
		} );
		await slider.root.evaluate( ( root ) => {
			root.tabIndex = -1;
			root.focus();
		} );
		await expect( async () => {
			await page.keyboard.press(
				browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
			);
			await expect( first ).toBeFocused( { timeout: 100 } );
		} ).toPass();
		await expect( first ).toHaveCSS( 'color', 'rgb(0, 0, 0)' );
		await expect( first ).toHaveCSS(
			'background-color',
			'rgb(255, 215, 0)'
		);
		await expect( first ).toHaveCSS(
			'outline-color',
			'rgb(255, 255, 255)'
		);
	} );

	test( 'is reached in every slide without arrows and dots', async ( {
		page,
		browserName,
	} ) => {
		const { slider, button } = await openButtons(
			page,
			'image-slide-button-no-controls'
		);
		await slider.root.evaluate( ( root ) => {
			root.tabIndex = -1;
			root.focus();
		} );
		for ( let n = 1; n <= 6; n++ ) {
			await page.keyboard.press(
				browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
			);
			await expect( button( n ) ).toBeFocused();
			await expect
				.poll( async () => ( await slider.view() ).join() )
				.toContain( `Button ${ n }` );
		}
	} );

	test( 'holds the marquee while it has the keyboard focus', async ( {
		page,
		browserName,
	} ) => {
		await page.goto( '/image-slide-button-marquee/' );
		const slider = new Slider( page, 'image-slider' );
		await expect( slider.track ).toHaveClass( /swiper-initialized/ );
		await slider.track.scrollIntoViewIfNeeded();
		await slider.root.evaluate( ( root ) => {
			root.tabIndex = -1;
			root.focus();
		} );
		const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
		const focused = slider.track.locator(
			'.gslider-image-slider-button:focus'
		);
		// The play/pause button comes before the slides.
		for ( let i = 0; i < 4 && ! ( await focused.count() ); i++ ) {
			await page.keyboard.press( tab );
		}
		await expect( focused ).toBeInViewport();
		const left = async () => ( await focused.boundingBox() ).x;
		const before = await left();
		await page.waitForTimeout( 800 );
		expect( Math.abs( ( await left() ) - before ) ).toBeLessThan( 1 );
	} );
} );

test( 'image-slider: arrows outside are gone where they are off, with their room', async ( {
	page,
} ) => {
	const slug = 'image-arrows-not-mobile';
	// Whether the arrow shows, and the room beside the slider.
	const look = async () => {
		const slider = await open( page, slug, 'image-slider' );
		return [
			await slider.next.isVisible(),
			await slider.track.evaluate( ( track ) => {
				const swiper = track.closest( '.swiper' );
				return swiper.parentElement.offsetWidth - swiper.offsetWidth;
			} ),
		];
	};

	expect( await look() ).toEqual( [ true, 120 ] );
	await page.setViewportSize( { width: 390, height: 900 } );
	expect( await look() ).toEqual( [ false, 0 ] );

	// A slider saved before has no rules for that, and keeps the room.
	await page.route( `**/${ slug }/`, async ( route ) => {
		const response = await route.fetch();
		const body = await response.text();
		expect( body ).toContain( 'max-width:767.98px' );
		await route.fulfill( {
			response,
			body: body.replaceAll( 'max-width:767.98px', 'max-width:1px' ),
		} );
	} );
	expect( await look() ).toEqual( [ false, 90 ] );
} );

test( 'image-slider: arrows in a corner point outward from right to left', async ( {
	page,
} ) => {
	await page.route( '**/image-corner-arrows/', async ( route ) => {
		const response = await route.fetch();
		await route.fulfill( {
			response,
			body: ( await response.text() ).replace(
				'<html ',
				'<html dir="rtl" '
			),
		} );
	} );
	await page.goto( '/image-corner-arrows/' );
	await expect( page.locator( '.swiper-initialized' ) ).toHaveCount( 3 );
	const [ plain, icons, vertical ] = await page
		.locator( '.gslider-image-slider-wrapper' )
		.evaluateAll( ( wrappers ) =>
			wrappers.map( ( wrapper ) =>
				[ 'prev', 'next' ].map( ( name ) => {
					const arrow = wrapper.querySelector(
						`.swiper-button-${ name }`
					);
					const icon = arrow.querySelector( 'svg' );
					return {
						x: arrow.getBoundingClientRect().x,
						sign: window.getComputedStyle( arrow, '::after' )
							.content,
						turn: icon && window.getComputedStyle( icon ).transform,
					};
				} )
			)
		);
	// The row starts at the right, and so do the arrows.
	expect( plain[ 0 ].x ).toBeGreaterThan( plain[ 1 ].x );
	expect( plain.map( ( { sign } ) => sign ) ).toEqual( [
		'"next"',
		'"prev"',
	] );
	expect( icons[ 0 ].x ).toBeGreaterThan( icons[ 1 ].x );
	expect( icons.map( ( { turn } ) => turn ) ).toEqual( [
		'matrix(-1, 0, 0, 1, 0, 0)',
		'matrix(-1, 0, 0, 1, 0, 0)',
	] );
	// Up and down are the same in every language.
	expect( vertical.map( ( { sign } ) => sign ) ).toEqual( [
		'"prev"',
		'"next"',
	] );
} );

test.describe( 'the thumbnails of an image slider', () => {
	const stripOf = ( slider ) => slider.root.locator( '.gslider-post-thumbs' );
	const imageOf = ( n ) => [ expect.stringContaining( `Image ${ n }` ) ];

	test( 'show their slide with the pointer and the keyboard', async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-thumbnails', 'image-slider' );
		const thumbnails = stripOf( slider ).getByRole( 'button' );
		const current = stripOf( slider ).locator( '[aria-current="true"]' );
		await expect( thumbnails ).toHaveCount( 6 );
		await expect( current ).toHaveAccessibleName( 'Image 1' );

		expect( await slider.press( thumbnails.nth( 3 ) ) ).toEqual(
			imageOf( 4 )
		);
		await expect( current ).toHaveAccessibleName( 'Image 4' );
		for ( const [ key, n ] of [
			[ 'Enter', 6 ],
			[ 'Space', 2 ],
		] ) {
			await thumbnails.nth( n - 1 ).focus();
			await page.keyboard.press( key );
			await expect( current ).toHaveAccessibleName( `Image ${ n }` );
			expect( await slider.view() ).toEqual( imageOf( n ) );
		}
		await slider.press( slider.next );
		await expect( current ).toHaveCount( 1 );
		await expect( current ).toHaveAccessibleName( 'Image 3' );
	} );

	test( 'are wide enough on a phone, and the page is not too wide', async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 800 } );
		const slider = await open( page, 'image-thumbnails', 'image-slider' );
		const thumbnails = stripOf( slider ).getByRole( 'button' );
		await expect( thumbnails ).toHaveCount( 6 );
		for ( const thumbnail of await thumbnails.all() ) {
			const { width, height } = await thumbnail.boundingBox();
			expect( Math.min( width, height ) ).toBeGreaterThanOrEqual( 24 );
		}
		expect(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth -
					document.documentElement.clientWidth
			)
		).toBe( 0 );
	} );

	const boxOf = ( locator ) => locator.boundingBox();

	for ( const rtl of [ false, true ] ) {
		test( `stand left of the slider${
			rtl ? ' on a right-to-left page' : ''
		}`, async ( { page } ) => {
			if ( rtl ) {
				// As WordPress sends it, with the stylesheet for that direction.
				await page.route(
					'**/image-thumbnails-side/',
					async ( route ) => {
						const response = await route.fetch();
						const html = await response.text();
						await route.fulfill( {
							response,
							body: html
								.replace( '<html ', '<html dir="rtl" ' )
								.replace(
									/\/image-slider\/(style-index|features)\.css/g,
									'/image-slider/$1-rtl.css'
								),
						} );
					}
				);
			}
			const slider = await open(
				page,
				'image-thumbnails-side',
				'image-slider'
			);
			const strip = stripOf( slider );
			await expect( strip ).toHaveCSS( 'direction', rtl ? 'rtl' : 'ltr' );
			await expect(
				page.locator( 'link[href*="/image-slider/features-rtl.css"]' )
			).toHaveCount( rtl ? 1 : 0 );
			const thumbnails = strip.getByRole( 'button' );
			for ( const width of [ 1280, 820 ] ) {
				await page.setViewportSize( { width, height: 800 } );
				await slider.track.scrollIntoViewIfNeeded();
				await expect
					.poll( async () => {
						const main = await boxOf( slider.track );
						const side = await boxOf( strip );
						return (
							side.x + side.width <= main.x &&
							Math.abs( side.height - main.height ) <= 1 &&
							Math.abs( side.y - main.y ) <= 1
						);
					} )
					.toBe( true );
			}
			expect( await slider.press( thumbnails.nth( 3 ) ) ).toEqual(
				imageOf( 4 )
			);
			// The last one is outside the column until the slider gets there.
			const isInside = async ( n ) => {
				const side = await boxOf( strip );
				const { y, height } = await boxOf( thumbnails.nth( n - 1 ) );
				return (
					y >= side.y - 1 && y + height <= side.y + side.height + 1
				);
			};
			await slider.press( slider.next );
			await slider.press( slider.next );
			await expect.poll( () => isInside( 6 ) ).toBe( true );
			expect( await isInside( 1 ) ).toBe( false );
		} );
	}

	test( 'move below the slider on a phone', async ( { page } ) => {
		await page.setViewportSize( { width: 390, height: 800 } );
		const slider = await open(
			page,
			'image-thumbnails-side',
			'image-slider'
		);
		const main = await boxOf( slider.track );
		const strip = await boxOf( stripOf( slider ) );
		expect( strip.y ).toBeGreaterThanOrEqual( main.y + main.height );
		const [ first, second ] = await Promise.all(
			[ 0, 1 ].map( ( n ) =>
				boxOf( stripOf( slider ).getByRole( 'button' ).nth( n ) )
			)
		);
		expect( second.x ).toBeGreaterThan( first.x );
		expect( second.y ).toBe( first.y );
	} );

	test( 'follow the random order of the slides', async ( { page } ) => {
		await page.addInitScript( () => {
			window.Math.random = () => 0;
		} );
		const slider = await open(
			page,
			'image-thumbnails-random',
			'image-slider'
		);
		const thumbnails = stripOf( slider ).getByRole( 'button' );
		for ( const [ index, n ] of [ 2, 3, 4, 5, 6, 1 ].entries() ) {
			await expect( thumbnails.nth( index ) ).toHaveAccessibleName(
				`Image ${ n }`
			);
			await slider.press( thumbnails.nth( index ) );
			expect( await slider.view() ).toEqual( imageOf( n ) );
		}
	} );
} );

test( 'the progress line of an image slider fills and starts again', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-progress', 'image-slider' );
	const line = slider.root.locator( '.gslider-autoplay-progress' );
	const part = () =>
		line.evaluate(
			( element ) =>
				element.firstElementChild.getBoundingClientRect().width /
				element.getBoundingClientRect().width
		);
	await page.mouse.move( 0, 0 );
	await expect( line ).toBeVisible();
	expect( ( await line.boundingBox() ).height ).toBe( 3 );
	await expect.poll( part ).toBeGreaterThan( 0.7 );
	await expect.poll( part ).toBeLessThan( 0.3 );

	// It stands still with the slider.
	await expect.poll( part ).toBeGreaterThan( 0.4 );
	await slider.root.locator( '.gslider-play-pause' ).click();
	await page.waitForTimeout( 300 );
	const paused = await part();
	await page.waitForTimeout( 1000 );
	expect( await part() ).toBeCloseTo( paused, 2 );

	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await expect( line ).toBeHidden();
} );

test( 'autoplay moves on its own', async ( { page } ) => {
	const slider = await open( page, 'post-autoplay', 'post-carousel' );
	const seen = new Set();

	await expect
		.poll( async () => {
			( await slider.inView() ).forEach( ( name ) => seen.add( name ) );
			return seen.size;
		} )
		.toBeGreaterThanOrEqual( 4 );
} );

test( 'autoplay rests for visitors who ask for less motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const slider = await open( page, 'post-autoplay', 'post-carousel' );
	const first = await slider.view();

	// Three times the autoplay delay of the page.
	await page.waitForTimeout( 3000 );
	expect( await slider.inView() ).toEqual( first );
	expect( await slider.press( slider.next ) ).not.toEqual( first );
} );

test( 'image-autoplay-in-view: no pause button where nothing can move', async ( {
	page,
} ) => {
	await page.goto( '/image-autoplay-in-view/' );
	await expect( page.locator( '.swiper-initialized' ) ).toHaveCount( 2 );
	const [ one, three ] = await page.locator( '.gslider-play-pause' ).all();
	await expect( one ).toBeHidden();
	await expect( three ).toBeHidden();
	await page.setViewportSize( { width: 390, height: 900 } );
	await expect( three ).toBeVisible();
	await expect( one ).toBeHidden();
	await page.setViewportSize( { width: 1280, height: 900 } );
	await expect( three ).toBeHidden();
} );

test( 'an image slider loads the styles of features only where it uses one', async ( {
	page,
} ) => {
	const features = page.locator(
		'#gslider-blocks-image-slider-features-style-css'
	);
	await open( page, 'image-autoplay', 'image-slider' );
	await expect( features ).toHaveCount( 0 );
	await open( page, 'image-thumbnails-side', 'image-slider' );
	await expect( features ).toHaveCount( 1 );
} );

test( 'an image slider follows the reduced motion setting', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const slider = await open( page, 'image-autoplay', 'image-slider' );
	const first = await slider.view();

	// Three times the autoplay delay of the page.
	await page.waitForTimeout( 3000 );
	expect( await slider.inView() ).toEqual( first );

	// The next slide is there at once, not on its way.
	await slider.next.click();
	const second = await slider.inView();
	expect( second[ 0 ] ).toContain( 'Image 2' );

	const moves = async () => {
		const start = ( await slider.inView() ).join();
		await expect
			.poll( async () => ( await slider.inView() ).join() )
			.not.toBe( start );
	};
	await page.mouse.move( 0, 0 );
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await moves();

	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const held = await slider.view();
	await page.waitForTimeout( 3000 );
	expect( await slider.inView() ).toEqual( held );
	expect( await slider.press( slider.next ) ).not.toEqual( held );
	expect( await slider.press( slider.dots.first() ) ).toEqual( first );
} );

test( 'the captions of an image slider are no live regions', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-captions', 'image-slider' );
	const caption = slider.root.locator( '.gslider-image-slider-caption' );
	await expect( caption.first() ).toBeVisible();

	// The two Swiper has for the slider as a whole.
	const live = await slider.root
		.locator( '[aria-live]' )
		.evaluateAll( ( elements ) =>
			elements.map( ( { classList } ) => classList[ 0 ] ).sort()
		);
	expect( live ).toEqual( [ 'swiper-notification', 'swiper-wrapper' ] );
} );

test( 'the controls of an image slider have names', async ( { page } ) => {
	const slider = await open( page, 'image-slider', 'image-slider' );
	await expect( slider.root ).toHaveAttribute( 'data-gslider-labels', /./ );
	const labels = JSON.parse(
		await slider.root.getAttribute( 'data-gslider-labels' )
	);
	await expect( slider.prev ).toHaveAccessibleName( labels.prev );
	await expect( slider.next ).toHaveAccessibleName( labels.next );

	const slides = slider.track.locator( '.swiper-slide' );
	const count = await slides.count();
	await expect( slider.dots ).toHaveCount( count );
	for ( let index = 0; index < count; index++ ) {
		const name = ( text ) =>
			text
				.replace( '{{index}}', index + 1 )
				.replace( '{{slidesLength}}', count );
		await expect( slider.dots.nth( index ) ).toHaveAccessibleName(
			name( labels.bullet )
		);
		await expect(
			slider.track.locator( `[data-swiper-slide-index="${ index }"]` )
		).toHaveAttribute( 'aria-label', name( labels.slide ) );
	}
} );

test( 'an image slider with a ratio has its height before Swiper starts', async ( {
	page,
} ) => {
	const box = page.locator( '.gslider-image-slider-content-wrapper' ).first();
	const track = page
		.locator( '.gslider-image-slider-wrapper .swiper' )
		.first();

	for ( const width of [ 1280, 820, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );

		await page.route( /swiper-bundle\.min\.js/, ( route ) =>
			route.abort()
		);
		await page.goto( '/image-ratio/' );
		await expect( track ).not.toHaveClass( /swiper-initialized/ );
		const before = await track.boundingBox();

		await page.unroute( /swiper-bundle\.min\.js/ );
		await open( page, 'image-ratio', 'image-slider' );
		const after = await track.boundingBox();
		expect( Math.abs( after.height - before.height ) ).toBeLessThan( 1 );

		const slide = await box.boundingBox();
		expect( slide.width ).toBeCloseTo( ( after.width - 40 ) / 3, 0 );
		expect( slide.width / slide.height ).toBeCloseTo( 16 / 9, 1 );
	}
} );

for ( const slug of [ 'testimonial-columns', 'testimonial-vertical' ] ) {
	test( `${ slug }: the slides have their size before Swiper starts`, async ( {
		page,
	} ) => {
		const track = page
			.locator( '.gslider-testimonial-wrapper .swiper' )
			.first();
		// The slides in view, placed from the corner of the slider.
		const layout = () =>
			track.evaluate( ( swiper ) => {
				const box = swiper.getBoundingClientRect();
				return [
					Math.round( box.height ),
					...[ ...swiper.querySelectorAll( '.swiper-slide' ) ]
						.map( ( slide ) => slide.getBoundingClientRect() )
						.filter(
							( slide ) =>
								slide.right > box.left + 1 &&
								slide.left < box.right - 1 &&
								slide.bottom > box.top + 1 &&
								slide.top < box.bottom - 1
						)
						.map( ( slide ) =>
							[
								slide.left - box.left,
								slide.top - box.top,
								slide.width,
								slide.height,
							]
								.map( Math.round )
								.join( ' ' )
						)
						.sort(),
				];
			} );

		for ( const [ width, shown ] of [
			[ 1280, slug === 'testimonial-columns' ? 3 : 2 ],
			[ 820, 2 ],
			[ 390, 1 ],
		] ) {
			await page.setViewportSize( { width, height: 900 } );

			await page.route( /swiper-bundle\.min\.js/, ( route ) =>
				route.abort()
			);
			await page.goto( `/${ slug }/` );
			await expect( track ).not.toHaveClass( /swiper-initialized/ );
			const before = await layout();
			expect( before ).toHaveLength( shown + 1 );

			await page.unroute( /swiper-bundle\.min\.js/ );
			await open( page, slug, 'testimonial' );
			expect( await layout() ).toEqual( before );
		}
	} );
}

test( 'an image slider fits its images as saved', async ( { page } ) => {
	for ( const width of [ 1280, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		await open( page, 'image-ratio', 'image-slider' );
		const item = page
			.locator( '.gslider-image-slider-wrapper' )
			.nth( 1 )
			.locator( '.swiper-slide-active .gslider-image-item' );
		const image = item.locator( 'img' );
		await expect( image ).toHaveCSS( 'object-fit', 'cover' );
		await expect( image ).toHaveCSS( 'object-position', '50% 0%' );
		await expect( image ).toHaveCSS( 'height', '300px' );
	}
} );

test( 'image-auto-width-long-caption: the whole text can be read', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 390, height: 844 } );
	const slider = await open(
		page,
		'image-auto-width-long-caption',
		'image-slider'
	);
	expect(
		await slider.track
			.locator( '.swiper-slide-active .gslider-image-slider-caption' )
			.evaluate( ( caption ) => {
				const box = caption.closest(
					'.gslider-image-slider-content-wrapper'
				);
				const isLong = caption.scrollHeight > caption.clientHeight;
				caption.scrollTop = caption.scrollHeight;
				return [
					Math.round(
						caption.getBoundingClientRect().top -
							box.getBoundingClientRect().top
					),
					isLong,
					caption.scrollTop > 0,
				];
			} )
	).toEqual( [ 0, true, true ] );
} );

test( 'image slides have the width of their image', async ( { page } ) => {
	const logs = [];
	page.on( 'console', ( message ) => logs.push( message.text() ) );
	const slider = await open( page, 'image-auto-width', 'image-slider' );
	const boxes = await slider.track
		.locator( '.gslider-image-item img' )
		.evaluateAll( ( images ) =>
			images.map( ( image ) => ( {
				ratio: image.naturalWidth / image.naturalHeight,
				image: image.getBoundingClientRect().width,
				height: image.getBoundingClientRect().height,
				slide: image.closest( '.swiper-slide' ).getBoundingClientRect()
					.width,
			} ) )
		);
	expect( boxes ).toHaveLength( 6 );
	expect( new Set( boxes.map( ( { ratio } ) => ratio ) ).size ).toBe( 3 );
	// At a height of 300 the widest image is wider than the slider, which cuts it.
	const { width } = await slider.track.boundingBox();
	expect( boxes.some( ( { ratio } ) => 300 * ratio > width ) ).toBe( true );
	for ( const { ratio, image, height, slide } of boxes ) {
		expect( height ).toBeCloseTo( 300, 0 );
		const expected = Math.min( 300 * ratio, width );
		expect( Math.abs( image - expected ) ).toBeLessThan( 1 );
		expect( Math.abs( slide - image ) ).toBeLessThan( 1 );
	}

	const row = await slider.goAround( () => slider.press( slider.next ) );
	expect( new Set( row.flat() ).size ).toBe( 6 );
	expect( await slider.view() ).toEqual( row[ 0 ] );

	// Three images are too few for a loop. The slider goes around all the same.
	slider.root = page.locator( '.gslider-image-slider-wrapper' ).nth( 1 );
	slider.track = slider.root.locator( '.swiper' );
	slider.next = slider.root.locator( '.swiper-button-next' );
	await slider.ready();
	const pages = await slider.goAround( () => slider.press( slider.next ) );
	expect( pages.length ).toBeGreaterThan( 1 );
	expect( new Set( pages.flat() ).size ).toBe( 3 );
	expect( await slider.view() ).toEqual( pages[ 0 ] );
	expect( logs.filter( ( text ) => /loop/i.test( text ) ) ).toEqual( [] );
} );

test( 'every dot of slides with their own width goes to its slide', async ( {
	page,
} ) => {
	await page.goto( '/image-auto-width/' );
	const root = page.locator( '.gslider-image-slider-wrapper' ).nth( 3 );
	const track = root.locator( '.swiper' );
	await expect( track ).toHaveClass( /swiper-initialized/ );
	await track.evaluate( ( { swiper } ) => {
		swiper.params.speed = 50;
	} );
	const dots = root.locator( '.swiper-pagination-bullet' );
	await expect( dots ).toHaveCount( 6 );
	const goTo = async ( index ) => {
		await dots.nth( index ).click();
		await expect
			.poll( () =>
				track.evaluate( ( { swiper }, slide ) => {
					const { left } = swiper.el.getBoundingClientRect();
					const target = swiper.slides.find(
						( { dataset } ) =>
							Number( dataset.swiperSlideIndex ) === slide
					);
					return Math.abs(
						target.getBoundingClientRect().left - left
					);
				}, index )
			)
			.toBeLessThan( 2 );
	};
	// From the widest slide to the last one, which is narrow.
	await goTo( 3 );
	await goTo( 5 );
	// Two and three slides on, from every slide.
	for ( const step of [ 2, 3 ] ) {
		for ( let start = 0; start < 6; start++ ) {
			await goTo( start );
			await goTo( ( start + step ) % 6 );
		}
	}
} );

test( 'a free drag stops between two slides, an arrow on one', async ( {
	page,
} ) => {
	const slider = new Slider( page, 'image-slider' );
	await page.goto( '/image-auto-width/' );
	slider.root = page.locator( '.gslider-image-slider-wrapper' ).nth( 2 );
	slider.track = slider.root.locator( '.swiper' );
	slider.next = slider.root.locator( '.swiper-button-next' );
	await slider.ready();
	// How far the row is from the nearest slide that starts with the slider.
	const offset = () =>
		slider.track.evaluate( ( track ) => {
			const { left } = track.getBoundingClientRect();
			return Math.min(
				...[ ...track.querySelectorAll( '.swiper-slide' ) ].map(
					( slide ) =>
						Math.abs( slide.getBoundingClientRect().left - left )
				)
			);
		} );
	expect( await offset() ).toBeLessThan( 2 );

	const box = await slider.track.boundingBox();
	const start = [ box.x + box.width * 0.8, box.y + 40 ];
	await page.mouse.move( ...start );
	await page.mouse.down();
	await page.mouse.move( start[ 0 ] - 120, start[ 1 ], { steps: 6 } );
	// Without a flick at the end the row stays where it is.
	await page.waitForTimeout( 400 );
	await page.mouse.up();
	await slider.settle();
	expect( await offset() ).toBeGreaterThan( 50 );

	await slider.press( slider.next );
	expect( await offset() ).toBeLessThan( 2 );
} );

test( 'the marquee keeps moving', async ( { page } ) => {
	await page.goto( '/post-marquee/' );
	const slider = new Slider( page, 'post-carousel' );
	const slide = slider.track.locator( '.swiper-slide' ).first();
	const left = async () => ( await slide.boundingBox() ).x;

	for ( let i = 0; i < 3; i++ ) {
		const before = await left();
		await expect.poll( left ).not.toBe( before );
	}
} );

test( 'the marquee stops at once under the pointer and moves on after it', async ( {
	page,
} ) => {
	await page.goto( '/post-marquee/' );
	const slider = new Slider( page, 'post-carousel' );
	const slide = slider.track.locator( '.swiper-slide' ).first();
	const left = async () => ( await slide.boundingBox() ).x;

	const start = await left();
	await expect.poll( left ).not.toBe( start );

	await slider.track.hover( { position: { x: 200, y: 60 }, force: true } );
	const held = await left();
	await page.waitForTimeout( 1000 );
	expect( await left() ).toBe( held );

	await page.mouse.move( 0, 0 );
	await expect.poll( left ).not.toBe( held );
} );

/**
 * Tells where the row of a marquee is.
 *
 * @param {Slider} slider The slider.
 * @return {Function} Gives the position of the first slide.
 */
const positionOf = ( slider ) => () =>
	slider.track
		.locator( '.swiper-slide' )
		.first()
		.evaluate( ( slide ) => slide.getBoundingClientRect().x );

test( 'the image marquee moves, stops under the pointer and with its button', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await page.goto( '/image-marquee/' );
	const slider = new Slider( page, 'image-slider' );
	// It rests out of view.
	await slider.track.scrollIntoViewIfNeeded();
	const left = positionOf( slider );
	const moves = async () => {
		const before = await left();
		await expect.poll( left ).not.toBe( before );
	};
	const standsStill = async () => {
		const held = await left();
		await page.waitForTimeout( 1000 );
		expect( await left() ).toBe( held );
	};

	await moves();
	await expect( slider.next ).toBeHidden();
	await expect( slider.dots ).toHaveCount( 0 );
	expect( await slider.inView(), 'no empty slot' ).not.toContain( '' );

	await slider.track.hover( { position: { x: 200, y: 60 }, force: true } );
	await standsStill();
	await page.mouse.move( 0, 0 );
	await moves();

	const button = slider.root.locator( '.gslider-play-pause' );
	await button.click();
	await page.mouse.move( 0, 0 );
	await standsStill();
	await button.click();
	await page.mouse.move( 0, 0 );
	await moves();
} );

for ( const when of [ 'from the start', 'later' ] ) {
	test( `reduced motion ${ when } makes the image marquee a standard slider`, async ( {
		page,
	} ) => {
		if ( when === 'later' ) {
			await page.emulateMedia( { reducedMotion: 'no-preference' } );
			await page.goto( '/image-marquee/' );
			const marquee = new Slider( page, 'image-slider' );
			await marquee.track.scrollIntoViewIfNeeded();
			const left = positionOf( marquee );
			const start = await left();
			await expect.poll( left ).not.toBe( start );
			await page.emulateMedia( { reducedMotion: 'reduce' } );
		} else {
			await page.emulateMedia( { reducedMotion: 'reduce' } );
			await page.goto( '/image-marquee/' );
		}
		const slider = await new Slider( page, 'image-slider' ).ready();
		const left = positionOf( slider );
		const still = await left();
		await page.waitForTimeout( 1000 );
		expect( await left() ).toBe( still );

		const before = await slider.view();
		expect( await slider.press( slider.next ) ).not.toEqual( before );
		await expect( slider.dots ).toHaveCount( 12 );
	} );
}

test.describe( 'an image marquee with fewer images than columns', () => {
	test.beforeEach( async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'no-preference' } );
		await page.goto( '/image-marquee-short/' );
		await page
			.locator( '.gslider-image-slider-wrapper .swiper-initialized' )
			.scrollIntoViewIfNeeded();
	} );

	test( 'moves without a hole', async ( { page } ) => {
		const seen = await page
			.locator( '.gslider-image-slider-wrapper .swiper' )
			.evaluate(
				( swiperEl ) =>
					new Promise( ( resolve ) => {
						const result = { holes: 0, first: new Set() };
						const end = window.performance.now() + 10_000;
						const look = () => {
							const frame = swiperEl.getBoundingClientRect();
							const boxes = [
								...swiperEl.querySelectorAll( '.swiper-slide' ),
							]
								.map( ( slide ) =>
									slide.getBoundingClientRect()
								)
								.sort( ( a, b ) => a.left - b.left );
							const { gap } = window.getComputedStyle(
								swiperEl.querySelector( '.swiper-wrapper' )
							);
							const space =
								swiperEl.swiper.params.spaceBetween ||
								parseFloat( gap ) ||
								0;
							if (
								boxes[ 0 ].left > frame.left + space + 1 ||
								boxes.at( -1 ).right < frame.right - space - 1
							) {
								result.holes++;
							}
							result.first.add( swiperEl.swiper.realIndex );
							if ( window.performance.now() < end ) {
								window.requestAnimationFrame( look );
							} else {
								resolve( {
									...result,
									first: result.first.size,
								} );
							}
						};
						look();
					} )
			);
		// Around the row of three images and their copies.
		expect( seen.first ).toBe( 6 );
		// WebKit can give the places before and after a step in one frame.
		expect( seen.holes ).toBeLessThan( 2 );
	} );

	test( 'has each image once for the keyboard and the lightbox', async ( {
		page,
		browserName,
	} ) => {
		const slider = new Slider( page, 'image-slider' );
		await slider.root.evaluate( ( root ) => {
			root.tabIndex = -1;
			root.focus();
		} );
		const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
		const reached = [];
		for ( let i = 0; i < 8; i++ ) {
			await page.keyboard.press( tab );
			reached.push(
				await page.evaluate( () => {
					const { activeElement } = document;
					const slide = activeElement.closest( '.swiper-slide' );
					return slide
						? activeElement.querySelector( 'img' ).alt
						: '';
				} )
			);
		}
		expect( reached.filter( Boolean ) ).toEqual( [
			'Image 1',
			'Image 2',
			'Image 3',
		] );

		const copy = slider.track
			.locator( '.is-marquee-copy a', {
				has: page.locator( 'img[alt="Image 2"]' ),
			} )
			.first();
		await copy.dispatchEvent( 'click' );
		const dialog = page.getByRole( 'dialog' );
		await expect( dialog ).toBeVisible();
		await expect( dialog ).toContainText( '2 of 3' );
	} );

	test( 'has no copies as a standard slider', async ( { page } ) => {
		const copies = page.locator( '.is-marquee-copy' );
		await expect( copies ).toHaveCount( 3 );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await expect( copies ).toHaveCount( 0 );
		await expect(
			page.locator( '.gslider-image-slider-wrapper .swiper-slide' )
		).toHaveCount( 3 );
	} );
} );

test.describe( 'an image marquee with slides of natural width', () => {
	test.beforeEach( async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'no-preference' } );
		await page.goto( '/image-marquee-auto-width/' );
		// Their shape is not known before.
		await page.waitForFunction( () =>
			[
				...document.querySelectorAll(
					'.gslider-image-slider-wrapper .swiper-initialized img'
				),
			].every( ( image ) => image.complete && image.naturalWidth )
		);
	} );

	/**
	 * How far a row moves in each second, and whether it has a hole.
	 *
	 * @param {import('@playwright/test').Locator} swiperEl The `.swiper` element.
	 * @param {number}                             seconds  How long to look.
	 * @return {Promise<{ speeds: number[], holes: number }>} What was seen.
	 */
	const watch = ( swiperEl, seconds ) =>
		swiperEl.evaluate(
			( element, count ) =>
				new Promise( ( resolve ) => {
					const slides = [
						...element.querySelectorAll( '.swiper-slide' ),
					];
					const boxes = () =>
						slides.map( ( slide ) =>
							slide.getBoundingClientRect()
						);
					const speeds = [];
					let holes = 0;
					let way = 0;
					let last = boxes();
					let start = window.performance.now();
					const look = () => {
						const now = boxes();
						// The loop takes some slides to the other end.
						const moves = now
							.map( ( { x }, index ) => last[ index ].x - x )
							.sort( ( a, b ) => a - b );
						way += moves[ Math.floor( moves.length / 2 ) ];
						last = now;
						const frame = element.getBoundingClientRect();
						const space = element.swiper.params.spaceBetween + 1;
						if (
							Math.min( ...now.map( ( { left } ) => left ) ) >
								frame.left + space ||
							Math.max( ...now.map( ( { right } ) => right ) ) <
								frame.right - space
						) {
							holes++;
						}
						const time = window.performance.now() - start;
						if ( time >= 1000 ) {
							speeds.push( ( way / time ) * 1000 );
							way = 0;
							start += time;
						}
						if ( speeds.length < count ) {
							window.requestAnimationFrame( look );
						} else {
							resolve( { speeds, holes } );
						}
					};
					window.requestAnimationFrame( look );
				} ),
			seconds
		);

	/**
	 * Expect the same speed in every second, within a tenth.
	 *
	 * @param {number[]} speeds Pixels in each second.
	 * @param {number}   speed  The speed to expect.
	 */
	const expectSpeed = ( speeds, speed ) =>
		speeds.forEach( ( seen ) => {
			expect( seen ).toBeGreaterThan( speed * 0.9 );
			expect( seen ).toBeLessThan( speed * 1.1 );
		} );

	/**
	 * The speed that belongs to the setting: an average slide in 1.5 seconds.
	 *
	 * @param {import('@playwright/test').Locator} swiperEl The `.swiper` element.
	 */
	const speedOf = ( swiperEl ) =>
		swiperEl.evaluate( ( { swiper: { slidesSizesGrid, params } } ) => {
			const row = slidesSizesGrid.reduce( ( sum, size ) => sum + size );
			return ( row / slidesSizesGrid.length + params.spaceBetween ) / 1.5;
		} );

	for ( const [ index, name ] of [ 'six images', 'one image' ].entries() ) {
		test( `moves ${ name } at one speed without a hole`, async ( {
			page,
		} ) => {
			const swiperEl = page
				.locator( '.gslider-image-slider-wrapper .swiper-initialized' )
				.nth( index );
			await swiperEl.scrollIntoViewIfNeeded();
			const { speeds, holes } = await watch( swiperEl, 10 );
			expectSpeed( speeds, await speedOf( swiperEl ) );
			expect( holes ).toBeLessThan( 2 );
		} );
	}

	test( 'moves on at the same speed after the pointer', async ( {
		page,
	} ) => {
		const swiperEl = page
			.locator( '.gslider-image-slider-wrapper .swiper-initialized' )
			.first();
		await swiperEl.scrollIntoViewIfNeeded();
		for ( let i = 0; i < 3; i++ ) {
			await swiperEl.hover( {
				position: { x: 200, y: 60 },
				force: true,
			} );
			const { speeds } = await watch( swiperEl, 1 );
			expect( Math.abs( speeds[ 0 ] ) ).toBeLessThan( 5 );
			await page.mouse.move( 0, 0 );
			expectSpeed(
				( await watch( swiperEl, 2 ) ).speeds,
				await speedOf( swiperEl )
			);
		}
	} );
} );

/**
 * Waits until the ticker has shown a number of headlines on its own.
 *
 * @param {Slider} slider The news ticker.
 * @param {number} count  Headlines to wait for.
 */
const expectHeadlines = async ( slider, count ) => {
	const seen = new Set();
	await expect
		.poll(
			async () => {
				( await slider.inView() ).forEach( ( name ) =>
					seen.add( name )
				);
				return seen.size;
			},
			{ timeout: 20_000 }
		)
		.toBeGreaterThanOrEqual( count );
	expect( [ ...seen ] ).not.toContain( '' );
};

test( 'the news ticker changes its headline', async ( { page } ) => {
	await page.goto( '/news-ticker/' );
	await expectHeadlines( new Slider( page, 'news-ticker' ), 3 );
} );

test( 'the news ticker can be paused, moved and played', async ( { page } ) => {
	await page.goto( '/news-ticker/' );
	const slider = new Slider( page, 'news-ticker' );
	const button = ( name ) =>
		slider.root.getByRole( 'button', { name, exact: true } );

	const paused = await slider.press( button( 'Pause ticker' ) );
	expect( paused ).toHaveLength( 1 );
	// Longer than the four seconds a headline stays.
	await page.waitForTimeout( 5000 );
	expect( await slider.inView() ).toEqual( paused );

	const next = await slider.press( button( 'Next headline' ) );
	expect( next ).not.toEqual( paused );
	expect( await slider.press( button( 'Previous headline' ) ) ).toEqual(
		paused
	);

	await button( 'Play ticker' ).click();
	await page.mouse.move( 0, 0 );
	await expectHeadlines( slider, 2 );
} );

for ( const [ slug, block, item ] of [
	[ 'image-hover', 'image-slider', '.gslider-image-item' ],
	[ 'logo-hover', 'logo-carousel', '.gslider-logo-item' ],
] ) {
	test( `${ slug } uses the hover values of each device`, async ( {
		page,
	} ) => {
		for ( const [ width, opacity, scale ] of [
			[ 1280, '0.3', 1.4 ],
			[ 900, '0.4', 1.3 ],
			[ 390, '0.5', 1.2 ],
		] ) {
			await page.setViewportSize( { width, height: 900 } );
			await open( page, slug, block );
			const image = page.locator( `.swiper-slide-active ${ item }` );
			await expect( image ).toHaveCSS( 'opacity', '1' );

			await image.hover();
			await expect( image ).toHaveCSS( 'opacity', opacity );
			await expect( image ).toHaveCSS(
				'transform',
				`matrix(${ scale }, 0, 0, ${ scale }, 0, 0)`
			);

			await page.mouse.move( 0, 0 );
			await expect( image ).toHaveCSS( 'opacity', '1' );
			await expect( image ).toHaveCSS( 'transform', 'none' );
		}
	} );
}

// WordPress before 7.1 stores the arrows of an Author without tabindex.
test( 'the arrows of a slider saved without unfiltered_html work with the keyboard', async ( {
	page,
} ) => {
	await page.route( 'https://example.com/**', ( route ) => route.abort() );
	await page.goto( '/filtered-image-slider-arrows-inside-default/' );
	const slider = await new Slider( page, 'image-slider' ).ready();
	const tabTo = async ( arrow ) => {
		await expect( async () => {
			await page.keyboard.press( 'Tab' );
			await expect( arrow ).toBeFocused( { timeout: 100 } );
		} ).toPass( { intervals: [ 0 ] } );
	};

	const first = await slider.view();
	await tabTo( slider.prev );
	await page.keyboard.press( 'Enter' );
	const previous = await slider.view();
	expect( previous ).not.toEqual( first );

	await tabTo( slider.next );
	await page.keyboard.press( 'Space' );
	expect( await slider.view() ).toEqual( first );
	await page.keyboard.press( 'Enter' );
	const next = await slider.view();
	expect( next ).not.toEqual( first );
	expect( next ).not.toEqual( previous );
} );

// The keyboard ring as drawn on an element, or on its `::after`.
const ringOf = ( locator, pseudo ) =>
	locator.evaluate( ( element, name ) => {
		const { outlineStyle, outlineWidth, boxShadow, opacity } =
			window.getComputedStyle( element, name );
		return {
			line: outlineStyle === 'none' ? 0 : parseFloat( outlineWidth ),
			hasEdge: boxShadow !== 'none',
			opacity,
		};
	}, pseudo );
const RING = { line: 2, hasEdge: true, opacity: '1' };

test.describe( 'image-slider: the ring of the keyboard focus', () => {
	const tabTo = async ( page, browserName, locator ) => {
		await expect( async () => {
			// Safari leaves links out of Tab.
			await page.keyboard.press(
				browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
			);
			await expect( locator ).toBeFocused( { timeout: 100 } );
		} ).toPass( { intervals: [ 0 ] } );
	};

	test( 'an arrow and a bullet show it for the keyboard only', async ( {
		page,
		browserName,
	} ) => {
		const slider = await open( page, 'image-slider', 'image-slider' );
		const bullet = slider.dots.last();

		await slider.press( slider.next );
		expect(
			await slider.next.evaluate( ( arrow ) =>
				arrow.matches( ':focus-visible' )
			)
		).toBe( false );
		expect( await ringOf( slider.next ) ).toMatchObject( {
			line: 0,
			hasEdge: false,
		} );

		await page.reload();
		await slider.ready();
		await tabTo( page, browserName, slider.next );
		await expect.poll( () => ringOf( slider.next ) ).toEqual( RING );
		await tabTo( page, browserName, bullet );
		await expect.poll( () => ringOf( bullet ) ).toEqual( RING );
	} );

	for ( const width of [ 1280, 820, 390 ] ) {
		test( `a slide link shows it inside the slide at ${ width }px`, async ( {
			page,
			browserName,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			const slider = await open( page, 'image-lightbox', 'image-slider' );
			const link = slider.root.locator( '.gslider-image-link:focus' );
			await tabTo( page, browserName, link );
			await slider.settle();

			const box = slider.root.locator(
				'.gslider-image-slider-content-wrapper:has(:focus)'
			);
			expect( await ringOf( box, '::after' ) ).toEqual( RING );

			const ring = await box.boundingBox();
			const track = await slider.track.boundingBox();
			expect( ring.x ).toBeGreaterThanOrEqual( track.x - 1 );
			expect( ring.y ).toBeGreaterThanOrEqual( track.y - 1 );
			expect( ring.x + ring.width ).toBeLessThanOrEqual(
				track.x + track.width + 1
			);
			expect( ring.y + ring.height ).toBeLessThanOrEqual(
				track.y + track.height + 1
			);
		} );
	}
} );

test.describe( 'image-slider: a focused link in a loop is in view', () => {
	const expectInView = async ( slider, index ) => {
		const link = slider.root.locator( '.gslider-image-link:focus' );
		await expect
			.poll( async () => {
				const box = await link.boundingBox();
				const track = await slider.track.boundingBox();
				return [
					await link.evaluate(
						( element ) =>
							element.closest( '.swiper-slide' ).dataset
								.swiperSlideIndex
					),
					Math.round( box.x - track.x ),
				];
			} )
			.toEqual( [ String( index ), 0 ] );
	};

	// Tab leaves out the links of hidden slides. A script can still go there.
	test( 'when a script moves the focus to another slide', async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-links-loop', 'image-slider' );
		// Swiper takes no notice of focus for 100ms after a page is shown.
		await page.waitForTimeout( 200 );
		for ( const index of [ 1, 2, 3, 0, 3, 2 ] ) {
			await slider.track
				.locator(
					`[data-swiper-slide-index="${ index }"] .gslider-image-link`
				)
				.evaluate( ( element ) => element.focus() );
			await expectInView( slider, index );
		}
	} );

	// Safari scrolls after the focus event. This does the same in any browser.
	test( 'when the browser scrolls after the focus event', async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-links-loop', 'image-slider' );
		await slider.track.evaluate( async ( element ) => {
			const nextFrame = () =>
				new Promise( ( resolve ) =>
					window.requestAnimationFrame( resolve )
				);
			// Swiper takes no notice of focus for 100ms after a page is shown.
			await new Promise( ( resolve ) => setTimeout( resolve, 200 ) );
			const slide = element.querySelector(
				'[data-swiper-slide-index="1"]'
			);
			const scroll =
				slide.getBoundingClientRect().x -
				element.getBoundingClientRect().x;
			slide
				.querySelector( '.gslider-image-link' )
				.focus( { preventScroll: true } );
			await nextFrame();
			element.scrollLeft = scroll;
			await nextFrame();
			await nextFrame();
			await nextFrame();
		} );
		await expectInView( slider, 1 );
	} );

	test( 'when focus moves as a slide change starts', async ( { page } ) => {
		const slider = await open( page, 'image-links-loop', 'image-slider' );
		await slider.track.evaluate( async ( element ) => {
			await new Promise( ( resolve ) => setTimeout( resolve, 200 ) );
			element.swiper.slideNext();
			element
				.querySelector( '.swiper-slide-active .gslider-image-link' )
				.focus();
		} );
		await slider.settle();
		await expectInView( slider, 1 );
	} );

	test( 'and a scroll without focus stays', async ( { page } ) => {
		const slider = await open( page, 'image-links-loop', 'image-slider' );
		const scrollLeft = await slider.track.evaluate( async ( element ) => {
			element.scrollLeft = 100;
			await new Promise( ( resolve ) => setTimeout( resolve, 200 ) );
			return element.scrollLeft;
		} );
		expect( scrollLeft ).toBe( 100 );
	} );
} );

for ( const width of [ 1280, 820, 390 ] ) {
	test( `image-slider: a small bullet has a large hit area at ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const slider = await open( page, 'image-slider', 'image-slider' );
		const bullet = slider.dots.nth( 2 );
		await bullet.evaluate( ( element ) =>
			element.scrollIntoView( { block: 'center' } )
		);
		expect(
			await bullet.evaluate( ( element ) => {
				const { width: areaWidth, height } = window.getComputedStyle(
					element,
					'::after'
				);
				return [ areaWidth, height ];
			} )
		).toEqual( [ '24px', '24px' ] );

		const box = await bullet.boundingBox();
		const next = await slider.dots.nth( 3 ).boundingBox();
		expect( [ box.width, box.height ] ).toEqual( [ 8, 8 ] );
		expect( next.x - box.x ).toBeGreaterThanOrEqual( 24 );

		// Beside the bullet, and above it.
		const x = box.x + 4;
		const y = box.y + 4;
		await page.mouse.click( x + 10, y );
		await expect( bullet ).toHaveClass( /bullet-active/ );
		await slider.settle();
		await page.mouse.click( next.x + 4, y - 10 );
		await expect( slider.dots.nth( 3 ) ).toHaveClass( /bullet-active/ );
	} );
}

test( 'image-slider: more than ten bullets keep the gap of Swiper, dynamic ones do not', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-slider', 'image-slider' );
	const row = slider.dots.first().locator( '..' );
	// The page has fewer images, so the row gets copies of its last bullet.
	const pitchOf = ( count, isDynamic ) =>
		row.evaluate(
			( element, [ total, dynamic ] ) => {
				while ( element.children.length < total ) {
					element.append( element.lastElementChild.cloneNode() );
				}
				element.classList.toggle(
					'swiper-pagination-bullets-dynamic',
					dynamic
				);
				const [ first, second ] = element.children;
				return (
					second.getBoundingClientRect().x -
					first.getBoundingClientRect().x
				);
			},
			[ count, isDynamic ]
		);

	expect( await pitchOf( 10, false ) ).toBeCloseTo( 24, 1 );
	expect( await pitchOf( 11, false ) ).toBeCloseTo( 16, 1 );
	// As wide as the distance to the next bullet, and still 24px high.
	expect(
		await slider.dots.nth( 2 ).evaluate( ( element ) => {
			const area = window.getComputedStyle( element, '::after' );
			return [ area.width, area.height ];
		} )
	).toEqual( [ '16px', '24px' ] );
	expect( await pitchOf( 11, true ) ).toBeGreaterThan( 20 );
} );

// WordPress stores the ">" in the styles of an Author as an entity.
for ( const width of [ 1280, 820, 390 ] ) {
	test( `the pagination of a slider saved without unfiltered_html has its place at ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.route( 'https://example.com/**', ( route ) =>
			route.abort()
		);
		const read = async ( slug ) => {
			const slider = await open( page, slug, 'image-slider' );
			return {
				bottom: await slider.root
					.locator( '.swiper-pagination' )
					.evaluate(
						( element ) => window.getComputedStyle( element ).bottom
					),
				css: await page
					.locator( 'style[id^="gslider-style-"]' )
					.first()
					.textContent(),
			};
		};

		const saved = await read( 'image-icon-arrows' );
		expect( saved.css ).toContain( '.swiper-horizontal>' );
		expect(
			await read( 'filtered-image-slider-1-2-3-icon-arrows' )
		).toEqual( saved );
	} );
}

// WordPress takes the icons out of what an Author saves. PHP puts them back.
for ( const width of [ 1280, 820, 390 ] ) {
	test( `custom arrows saved without unfiltered_html show their icon at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.route( 'https://example.com/**', ( route ) =>
			route.abort()
		);
		await page.goto( '/filtered-image-slider-1-2-3-icon-arrows/' );
		const slider = await new Slider( page, 'image-slider' ).ready();
		await expect( slider.prev.locator( 'svg' ) ).toBeVisible();
		await expect( slider.next.locator( 'svg' ) ).toBeVisible();

		// The place and size of both arrows, and of the drawing in each.
		const boxes = () =>
			page
				.locator( '.gslider-navigation-custom-icon-wrapper' )
				.evaluate( ( wrapper ) =>
					[ ...wrapper.querySelectorAll( 'div, svg, path' ) ].map(
						( element ) => {
							const box = element.getBoundingClientRect();
							return {
								x: box.x,
								y: box.y,
								w: box.width,
								h: box.height,
							};
						}
					)
				);
		const filled = await boxes();
		expect( filled ).toHaveLength( 6 );
		filled.forEach( ( { w, h } ) => {
			expect( w ).toBeGreaterThan( 0 );
			expect( h ).toBeGreaterThan( 0 );
		} );

		// The same slider with the icons an administrator saves.
		const icons = readFileSync( ICON_ARROWS, 'utf8' ).match(
			/<svg.*?<\/svg>/gs
		);
		expect( icons ).toHaveLength( 2 );
		for ( const [ index, arrow ] of [
			slider.prev,
			slider.next,
		].entries() ) {
			await arrow.evaluate( ( element, icon ) => {
				element.innerHTML = icon;
			}, icons[ index ] );
		}
		expect( await boxes() ).toEqual( filled );
	} );
}

for ( const slug of [ 'image-row', 'image-grid' ] ) {
	test( `${ slug } gives the slider half of its width`, async ( {
		page,
	} ) => {
		for ( const width of [ 1280, 820, 390 ] ) {
			await page.setViewportSize( { width, height: 900 } );
			const slider = await open( page, slug, 'image-slider' );
			const [ place, own, slide, overflow ] = await slider.root.evaluate(
				( root ) => {
					const widthOf = ( element ) =>
						element.getBoundingClientRect().width;
					const { scrollWidth, clientWidth } =
						document.documentElement;
					return [
						widthOf( root.closest( '.is-layout-flex, .e2e-grid' ) ),
						widthOf( root ),
						widthOf( root.querySelector( '.swiper-slide' ) ),
						scrollWidth - clientWidth,
					];
				}
			);

			expect( own, `at ${ width }px` ).toBeCloseTo( place / 2, 0 );
			expect( Math.abs( slide - own ) ).toBeLessThanOrEqual( 1 );
			expect( overflow, 'wider than the screen' ).toBe( 0 );
		}
	} );
}

for ( const count of [ 1, 3 ] ) {
	test( `a slider that shows all its images (${ count }) stays inside the flex row of a theme`, async ( {
		page,
	} ) => {
		for ( const width of [ 1280, 820, 390 ] ) {
			await page.setViewportSize( { width, height: 900 } );
			const slider = await open(
				page,
				`image-flex-${ count }`,
				'image-slider'
			);
			const [ row, own, overflow ] = await slider.root.evaluate(
				( root ) => {
					const { scrollWidth, clientWidth } =
						document.documentElement;
					return [
						root.closest( '.e2e-flex' ).getBoundingClientRect()
							.width,
						root.getBoundingClientRect().width,
						scrollWidth - clientWidth,
					];
				}
			);

			expect( own, `at ${ width }px` ).toBeLessThan( row );
			expect( own, `at ${ width }px` ).toBeGreaterThan( row / 2 );
			expect( overflow, 'wider than the screen' ).toBe( 0 );
		}
	} );
}

test( 'each preset of the image slider fills a Stack and leaves room for a text in the flex row of a theme', async ( {
	page,
} ) => {
	const expectRoom = async ( label ) => {
		const places = await page
			.locator( '.e2e-place' )
			.evaluateAll( ( all ) =>
				all.map( ( place ) => {
					const widthOf = ( element ) =>
						element.getBoundingClientRect().width;
					const text = place.querySelector( ':scope > span' );
					const slider = place.querySelector(
						'.gslider-image-slider-wrapper'
					);
					// The row has a gap of 20px.
					const beside = text ? widthOf( text ) + 20 : 0;
					return [
						place.dataset.name,
						Math.round(
							widthOf( place ) - beside - widthOf( slider )
						),
					];
				} )
			);
		expect( places.length ).toBeGreaterThan( 20 );
		for ( const [ name, left ] of places ) {
			expect( left, `${ name } ${ label }` ).toBeGreaterThanOrEqual( 0 );
			expect( left, `${ name } ${ label }` ).toBeLessThanOrEqual( 1 );
		}
	};
	const last = page.locator( '.swiper-initialized' ).last();

	for ( const width of [ 390, 1280 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/image-presets-in-flex/' );
		await expect( last ).toBeAttached();
		await expectRoom( `at ${ width }px` );
	}
	for ( const width of [ 820, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.waitForTimeout( 500 );
		await expectRoom( `after a resize to ${ width }px` );
	}
} );

test.describe( 'on a phone', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	for ( const [ slug, { block, isVertical } ] of Object.entries( SLIDERS ) ) {
		test( `${ slug } fits the screen and can be swiped`, async ( {
			page,
		} ) => {
			const slider = await open( page, slug, block );
			const first = await slider.view();
			const overflow = await page.evaluate(
				() =>
					document.documentElement.scrollWidth -
					document.documentElement.clientWidth
			);

			expect( overflow, 'wider than the screen' ).toBe( 0 );
			expect( first ).not.toContain( '' );
			const swiped = await slider.swipe( isVertical );
			expect( swiped ).not.toEqual( first );
			expect( swiped ).not.toContain( '' );
		} );
	}
} );

test.describe( 'an image slider with autoplay stands still', () => {
	// Longer than two autoplay delays of the page.
	const WAIT = 3000;

	const at = async ( slider ) => ( await slider.inView() ).join();
	const expectMoves = async ( slider ) => {
		const start = await at( slider );
		await expect.poll( () => at( slider ) ).not.toBe( start );
	};
	const expectStill = async ( page, slider ) => {
		// A change that is on its way may end.
		await page.waitForTimeout( 1000 );
		const start = await at( slider );
		await page.waitForTimeout( WAIT );
		expect( await at( slider ) ).toBe( start );
	};

	test( 'while it has the keyboard focus', async ( { page } ) => {
		const slider = await open( page, 'image-autoplay', 'image-slider' );
		await page.mouse.move( 0, 0 );
		await expectMoves( slider );
		await slider.prev.focus();
		await page.keyboard.press( 'Tab' );
		await expect( slider.next ).toBeFocused();
		await expectStill( page, slider );

		await slider.next.blur();
		await expectMoves( slider );
	} );

	test( 'after a press on the button that an older slider gets', async ( {
		page,
		browserName,
	} ) => {
		const slider = await open(
			page,
			'image-autoplay-released',
			'image-slider'
		);
		const button = slider.root.locator( '.gslider-play-pause' );
		await page.mouse.move( 0, 0 );
		await expectMoves( slider );
		await slider.root.evaluate( ( element ) => {
			const before = document.createElement( 'button' );
			element.before( before );
			before.focus();
		} );
		await page.keyboard.press(
			browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
		);
		await expect( button ).toBeFocused();
		await page.keyboard.press( 'Enter' );
		await expect( button ).toHaveAccessibleName( 'Play carousel' );
		await button.blur();
		await expectStill( page, slider );

		await open( page, 'image-autoplay-released-off', 'image-slider' );
		await expect( button ).toHaveCount( 0 );
	} );

	test( 'after a press on its button, until the next one', async ( {
		page,
		browserName,
	} ) => {
		const slider = await open( page, 'image-play-pause', 'image-slider' );
		const button = slider.root.locator( '.gslider-play-pause' );
		await page.mouse.move( 0, 0 );
		await expect( button ).toHaveAccessibleName( 'Pause carousel' );
		await expectMoves( slider );

		// The first stop in the slider.
		await slider.root.evaluate( ( element ) => {
			const before = document.createElement( 'button' );
			element.before( before );
			before.focus();
		} );
		// Safari leaves buttons out of Tab.
		await page.keyboard.press(
			browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
		);
		await expect( button ).toBeFocused();

		await page.keyboard.press( 'Enter' );
		await expect( button ).toHaveAccessibleName( 'Play carousel' );
		await button.blur();
		await expectStill( page, slider );

		await button.focus();
		await page.keyboard.press( 'Enter' );
		await expect( button ).toHaveAccessibleName( 'Pause carousel' );
		await expectMoves( slider );

		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await expect( button ).toBeHidden();
		await expectStill( page, slider );
	} );

	test( 'while it is scrolled out of view', async ( { page } ) => {
		const slider = await open( page, 'image-autoplay', 'image-slider' );
		await page.mouse.move( 0, 0 );
		await page.addStyleTag( {
			content: 'body { padding-bottom: 3000px }',
		} );
		await expectMoves( slider );
		// From the slider on: the menu above it grows with every test page.
		await slider.root.evaluate( ( element ) =>
			window.scrollBy( 0, element.getBoundingClientRect().bottom + 200 )
		);
		await expectStill( page, slider );
		// Not to the top: the menu there lists every test page, so it can be
		// higher than the window.
		await slider.root.scrollIntoViewIfNeeded();
		await expectMoves( slider );
	} );
} );

test( 'the image of the active slide zooms slowly', async ( { page } ) => {
	const slider = await open( page, 'image-ken-burns', 'image-slider' );
	const zoomed = () =>
		slider.track
			.locator( 'img' )
			.evaluateAll( ( images ) =>
				images
					.filter( ( image ) =>
						image
							.getAnimations()
							.some(
								( { animationName, playState } ) =>
									animationName === 'gslider-ken-burns' &&
									playState === 'running'
							)
					)
					.map( ( { alt } ) => alt )
			);
	await expect.poll( zoomed ).toEqual( [ 'Image 1' ] );

	await slider.next.click();
	await expect.poll( zoomed ).toEqual( [ 'Image 2' ] );

	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await expect.poll( zoomed ).toEqual( [] );
	await slider.next.click();
	await expect(
		slider.track.locator( '.swiper-slide-active img' )
	).toHaveAttribute( 'alt', 'Image 3' );
	expect( await zoomed() ).toEqual( [] );
} );

test( 'decimal columns show a part of the next image', async ( { page } ) => {
	await page.setViewportSize( { width: 390, height: 900 } );
	const slider = await open( page, 'image-peek', 'image-slider' );
	// How much of an image can be seen, from 0 to 1.
	const partInView = async ( name ) => {
		const img = slider.track.locator( `img[alt="${ name }"]` );
		await expect( img ).toBeVisible();
		await expect
			.poll( () => img.evaluate( ( { naturalWidth } ) => naturalWidth ) )
			.toBeGreaterThan( 0 );
		const image = await img.boundingBox();
		const track = await slider.track.boundingBox();
		const width =
			Math.min( image.x + image.width, track.x + track.width ) -
			Math.max( image.x, track.x );
		return Math.max( 0, width / image.width );
	};

	expect( await slider.view() ).toEqual( [
		expect.stringContaining( 'Image 1' ),
	] );
	expect( await partInView( 'Image 2' ) ).toBeCloseTo( 0.2, 1 );
	expect( await slider.swipe() ).toEqual( [
		expect.stringContaining( 'Image 2' ),
	] );
	expect( await partInView( 'Image 3' ) ).toBeCloseTo( 0.2, 1 );
} );

test( 'a step moves a full page, with one bullet each', async ( { page } ) => {
	const slider = await open( page, 'image-step', 'image-slider' );
	const image = ( n ) => expect.stringContaining( `Image ${ n }` );
	const pages = [
		[ image( 1 ), image( 2 ) ],
		[ image( 3 ), image( 4 ) ],
		[ image( 5 ), image( 6 ) ],
		[ image( 6 ), image( 7 ) ],
	];
	const bullets = slider.root.locator( '.swiper-pagination-bullet' );
	await expect( bullets ).toHaveCount( pages.length );
	// Each has the name of the first slide it shows.
	for ( const [ index, slide ] of [ 1, 3, 5, 6 ].entries() ) {
		await expect( bullets.nth( index ) ).toHaveAttribute(
			'aria-label',
			`Go to slide ${ slide }`
		);
	}

	expect( await slider.view() ).toEqual( pages[ 0 ] );
	for ( const shown of [ ...pages.slice( 1 ), pages[ 0 ] ] ) {
		expect( await slider.press( slider.next ) ).toEqual( shown );
	}
	expect( await slider.press( bullets.nth( 3 ) ) ).toEqual( pages[ 3 ] );
} );

test( 'rewind goes from the last image to the first and back', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-rewind', 'image-slider' );
	const first = await slider.view();
	expect( first ).toEqual( [ expect.stringContaining( 'Image 1' ) ] );
	await expect( slider.prev ).not.toHaveClass( /swiper-button-disabled/ );

	const last = await slider.press( slider.prev );
	expect( last ).toEqual( [ expect.stringContaining( 'Image 6' ) ] );
	await expect( slider.next ).not.toHaveClass( /swiper-button-disabled/ );
	expect( await slider.press( slider.next ) ).toEqual( first );

	await slider.prev.focus();
	await page.keyboard.press( 'Enter' );
	expect( await slider.view() ).toEqual( last );
	await slider.next.focus();
	await page.keyboard.press( 'Space' );
	expect( await slider.view() ).toEqual( first );
} );

test( 'a link opens the page at its slide, and the address follows', async ( {
	page,
} ) => {
	await page.goto( '/image-hash/#third' );
	const slider = new Slider( page, 'image-slider' );
	await expect( slider.track ).toBeInViewport( { ratio: 0.9 } );
	expect( await slider.view() ).toEqual( [
		expect.stringContaining( 'Image 3' ),
	] );
	const address = () => new URL( page.url() ).hash;
	const entries = () => page.evaluate( () => window.history.length );
	const before = await entries();

	// The last slide has no anchor, and a loop goes on with the first.
	for ( const hash of [ '', '#first', '#second' ] ) {
		await slider.press( slider.next );
		expect( address() ).toBe( hash );
	}
	expect( await entries() ).toBe( before );
} );

test( 'a random order shows every image once', async ( { page } ) => {
	// With 0 the first of the six images becomes the last one.
	await page.addInitScript( () => {
		window.Math.random = () => 0;
	} );
	const slider = await open( page, 'image-random', 'image-slider' );
	const image = slider.track.locator( '.swiper-slide-active img' );
	await expect( image ).toBeVisible();
	await expect( image ).toHaveAttribute( 'loading', 'eager' );

	const pages = await slider.goAround( () => slider.press( slider.next ) );
	expect( pages ).toEqual(
		[ 2, 3, 4, 5, 6, 1 ].map( ( n ) => [
			expect.stringContaining( `Image ${ n }` ),
		] )
	);
} );

for ( const width of [ 1280, 390 ] ) {
	test( `a centred image is in the middle at ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const slider = await open( page, 'image-centered', 'image-slider' );
		// Pixels between the middle of an image and that of the slider.
		const offset = async ( name ) => {
			const image = await slider.track
				.locator( '.swiper-slide', {
					has: page.locator( `img[alt="${ name }"]` ),
				} )
				.boundingBox();
			const track = await slider.track.boundingBox();
			return Math.abs(
				image.x + image.width / 2 - track.x - track.width / 2
			);
		};

		await slider.view();
		expect( await offset( 'Image 1' ) ).toBeLessThanOrEqual( 1 );
		expect( await slider.press( slider.next ) ).toEqual( [
			expect.stringContaining( 'Image 2' ),
		] );
		expect( await offset( 'Image 2' ) ).toBeLessThanOrEqual( 1 );
	} );
}

test.describe( 'few images stand in the middle of their slider', () => {
	const wrappers = '.gslider-image-slider-wrapper';
	/**
	 * Where the row of each slider stands: the room before it and after it, and
	 * whether an arrow shows.
	 *
	 * @param {Object} page Playwright page.
	 * @return {Promise<Object[]>} One entry per slider.
	 */
	const rows = ( page ) =>
		page.locator( wrappers ).evaluateAll( ( sliders ) =>
			sliders.map( ( slider ) => {
				const isColumn =
					window.getComputedStyle(
						slider.querySelector( '.swiper-wrapper' )
					).flexDirection === 'column';
				const [ start, end ] = isColumn
					? [ 'top', 'bottom' ]
					: [ 'left', 'right' ];
				const frame = slider
					.querySelector( '.swiper' )
					.getBoundingClientRect();
				const boxes = [
					...slider.querySelectorAll( '.swiper-slide' ),
				].map( ( slide ) => slide.getBoundingClientRect() );
				return {
					before: Math.round(
						Math.min( ...boxes.map( ( box ) => box[ start ] ) ) -
							frame[ start ]
					),
					after: Math.round(
						frame[ end ] -
							Math.max( ...boxes.map( ( box ) => box[ end ] ) )
					),
					hasArrows: slider
						.querySelector( '.swiper-button-next' )
						.checkVisibility(),
				};
			} )
		);
	// The sliders whose images all fit, by their place on the page.
	const FITS = {
		1280: [ true, true, true, false, true, true, true ],
		820: [ true, true, false, false, true, true, true ],
		390: [ true, false, false, false, true, true, true ],
	};
	const expectPlaces = async ( page, width ) => {
		await expect( page.locator( '.swiper-initialized' ) ).toHaveCount( 7 );
		await expect
			.poll( async () =>
				( await rows( page ) ).map( ( { hasArrows } ) => ! hasArrows )
			)
			.toEqual( FITS[ width ] );
		for ( const [ index, { before, after } ] of (
			await rows( page )
		).entries() ) {
			if ( FITS[ width ][ index ] ) {
				expect( Math.abs( before - after ) ).toBeLessThanOrEqual( 1 );
				expect( before ).toBeGreaterThanOrEqual( 0 );
			} else {
				expect( before ).toBe( 0 );
				expect( after ).toBeLessThan( -20 );
			}
		}
	};

	for ( const dir of [ 'ltr', 'rtl' ] ) {
		test( `without a jump at the start: ${ dir }`, async ( { page } ) => {
			await page.route( '**/image-few-centered/', async ( route ) => {
				const response = await route.fetch();
				await route.fulfill( {
					response,
					body: ( await response.text() ).replace(
						'<html ',
						`<html dir="${ dir }" `
					),
				} );
			} );
			for ( const width of [ 1280, 820, 390 ] ) {
				await page.setViewportSize( { width, height: 900 } );
				await page.route( /swiper-bundle\.min\.js/, ( route ) =>
					route.abort()
				);
				await page.goto( '/image-few-centered/' );
				const places = ( all ) =>
					all.map( ( { before, after } ) => [ before, after ] );
				const early = places( await rows( page ) );
				await page.unroute( /swiper-bundle\.min\.js/ );
				await page.goto( '/image-few-centered/' );
				await expect(
					page.locator( '.swiper-initialized' )
				).toHaveCount( 7 );
				const started = places( await rows( page ) );
				started
					.flat()
					.forEach( ( place, index ) =>
						expect(
							Math.abs( place - early.flat()[ index ] )
						).toBeLessThanOrEqual( 1 )
					);
				if ( dir === 'ltr' ) {
					await expectPlaces( page, width );
				}
			}
		} );
	}

	test( 'and follow the window', async ( { page } ) => {
		await page.goto( '/image-few-centered/' );
		// The theme gives the slider one width at 820 and 1280, and Swiper reads
		// its breakpoints again only with another one. So there is a phone between.
		for ( const width of [ 1280, 390, 820, 390, 1280 ] ) {
			await page.setViewportSize( { width, height: 900 } );
			await expectPlaces( page, width );
		}
	} );
} );

test.describe( 'an image slider with too few slides for a loop', () => {
	// Every slide of the slider, in the order of the page.
	const order = ( slider ) =>
		slider.track
			.locator( '.swiper-slide img' )
			.evaluateAll( ( images ) => images.map( ( { alt } ) => alt ) );
	let messages;

	test.beforeEach( ( { page } ) => {
		messages = [];
		page.on( 'console', ( message ) => messages.push( message.text() ) );
	} );
	test.afterEach( () => {
		expect( messages.join() ).not.toContain( 'Swiper' );
	} );

	test( 'shows them all in their order', async ( { page } ) => {
		const slider = await open( page, 'image-few-slides', 'image-slider' );
		expect( await slider.view() ).toHaveLength( 2 );
		expect( await order( slider ) ).toEqual( [ 'Image 1', 'Image 2' ] );
		await expect( slider.next ).toBeHidden();
	} );

	test( 'goes from the last one to the first', async ( { page } ) => {
		await page.setViewportSize( { width: 390, height: 900 } );
		const slider = await open( page, 'image-few-slides', 'image-slider' );
		const first = await slider.view();
		expect( first ).toEqual( [ expect.stringContaining( 'Image 1' ) ] );
		// A long swipe stops at the last slide.
		const last = await slider.swipe();
		expect( last ).toEqual( [ expect.stringContaining( 'Image 2' ) ] );
		expect( await slider.press( slider.next ) ).toEqual( first );
		expect( await slider.press( slider.next ) ).toEqual( last );
		expect( await slider.press( slider.next ) ).toEqual( first );
	} );

	test( 'keeps their order after a resize', async ( { page } ) => {
		const slider = await open(
			page,
			'image-loop-or-rewind',
			'image-slider'
		);
		const names = [ 'Image 1', 'Image 2', 'Image 3' ];
		// One press more each time, so the loop is left at different slides.
		for ( const presses of [ 1, 2, 3 ] ) {
			await page.setViewportSize( { width: 390, height: 900 } );
			expect( await slider.view() ).toHaveLength( 1 );
			for ( let i = 0; i < presses; i++ ) {
				await slider.press( slider.next );
			}
			await page.setViewportSize( { width: 1280, height: 900 } );
			await expect.poll( () => slider.inView() ).toHaveLength( 3 );
			await expect.poll( () => order( slider ) ).toEqual( names );
		}
	} );
} );

test( 'Tab goes to the links of the image slides in view only', async ( {
	page,
	browserName,
} ) => {
	// Safari leaves links out of Tab.
	const back = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
	const slider = await open(
		page,
		'image-lightbox-columns-loop',
		'image-slider'
	);
	for ( let step = 0; step < 4; step++ ) {
		const names = await slider.view();
		await slider.prev.focus();
		const start = await slider.track.evaluate(
			( { swiper } ) => swiper.realIndex
		);
		const visited = [];
		const link = slider.track.locator( '.swiper-slide a:focus' );
		await page.keyboard.press( back );
		while ( await link.count() ) {
			visited.unshift(
				await link.locator( 'img' ).getAttribute( 'alt' )
			);
			await page.keyboard.press( back );
		}
		expect( visited.length ).toBe( names.length );
		visited.forEach( ( name, index ) =>
			expect( names[ index ] ).toContain( name )
		);
		expect(
			await slider.track.evaluate( ( { swiper } ) => swiper.realIndex )
		).toBe( start );
		await slider.press( slider.next );
	}
} );

test( 'Tab goes to the link of the shown slide only when the others are behind it', async ( {
	page,
	browserName,
} ) => {
	// Safari leaves links out of Tab.
	const back = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
	const slider = await open( page, 'image-creative', 'image-slider' );
	const link = slider.track.locator( '.swiper-slide a:focus' );
	for ( let step = 0; step < 3; step++ ) {
		const shown = await slider.track
			.locator( '.swiper-slide-active img' )
			.getAttribute( 'alt' );
		await slider.prev.focus();
		await page.keyboard.press( back );
		await expect( link.locator( 'img' ) ).toHaveAttribute( 'alt', shown );
		await page.keyboard.press( back );
		await expect( link ).toHaveCount( 0 );
		await slider.press( slider.next );
	}
} );

test( 'a press on the small picture in the corner goes to it and opens nothing', async ( {
	page,
} ) => {
	await open( page, 'image-corner', 'image-slider' );
	const address = page.url();
	const roots = page.locator( '.gslider-image-slider-wrapper' );
	await expect( roots ).toHaveCount( 3 );
	for ( const root of await roots.all() ) {
		await root.scrollIntoViewIfNeeded();
		const track = root.locator( '.swiper' );
		// Where the small picture is, once the slider stands still.
		const corner = () =>
			track.evaluate( ( element ) => {
				const { slides, realIndex, animating } = element.swiper;
				const small = element.querySelector(
					'.swiper-slide-active + .swiper-slide-next'
				);
				if ( animating || ! small ) {
					return null;
				}
				const frame = element.getBoundingClientRect();
				const box = small.getBoundingClientRect();
				return {
					isNext:
						Number( small.dataset.swiperSlideIndex ) ===
						( realIndex + 1 ) % slides.length,
					realIndex,
					size: Number( ( box.width / frame.width ).toFixed( 2 ) ),
					right: Math.round( frame.right - box.right ),
					bottom: Math.round( frame.bottom - box.bottom ),
				};
			} );
		const design = { isNext: true, size: 0.28, right: 28, bottom: 28 };
		const count = await track.locator( '.swiper-slide' ).count();
		await expect.poll( corner ).toEqual( { ...design, realIndex: 0 } );
		// Once around, and one more.
		for ( let step = 1; step <= count + 1; step++ ) {
			await track
				.locator( '.swiper-slide-active + .swiper-slide-next' )
				.click();
			await expect
				.poll( corner )
				.toEqual( { ...design, realIndex: step % count } );
			await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 0 );
			expect( page.url() ).toBe( address );
		}
		// And back.
		for ( const place of [ 0, count - 1 ] ) {
			await root.locator( '.swiper-button-prev' ).click();
			await expect
				.poll( corner )
				.toEqual( { ...design, realIndex: place } );
		}
	}
} );

test( 'assistive technology gets the image slides in view only', async ( {
	page,
} ) => {
	const slider = await open(
		page,
		'image-lightbox-columns-loop',
		'image-slider'
	);
	const shown = () =>
		slider.track
			.locator( '.swiper-slide:not([aria-hidden="true"]) img' )
			.evaluateAll( ( images ) => images.map( ( { alt } ) => alt ) );
	for ( let step = 0; step < 4; step++ ) {
		const names = await slider.view();
		await expect
			.poll( async () => ( await shown() ).length )
			.toBe( names.length );
		( await shown() ).forEach( ( name, index ) =>
			expect( names[ index ] ).toContain( name )
		);
		// No link of a hidden slide is in the tab order.
		await expect(
			slider.track.locator(
				'[aria-hidden="true"] a:not([tabindex="-1"])'
			)
		).toHaveCount( 0 );
		await slider.press( slider.next );
	}
} );

for ( const count of [ 1, 3 ] ) {
	for ( const end of [ 'loop', 'end' ] ) {
		test( `without arrows and dots Tab reaches every image link: ${ count } in view, ${ end }`, async ( {
			page,
			browserName,
		} ) => {
			const slider = await open(
				page,
				`image-no-controls-${ count }-${ end }`,
				'image-slider'
			);
			await slider.root.evaluate( ( element ) =>
				[ 'beforebegin', 'afterend' ].forEach( ( place ) => {
					const button = document.createElement( 'button' );
					button.textContent = place;
					element.insertAdjacentElement( place, button );
				} )
			);
			const link = slider.root.locator( '.gslider-image-link:focus' );
			// Safari leaves links out of Tab.
			const alt = browserName === 'webkit' ? 'Alt+' : '';
			const walk = async ( from, key, to, names ) => {
				await page.getByRole( 'button', { name: from } ).focus();
				for ( const name of names ) {
					await page.keyboard.press( `${ alt }${ key }` );
					await expect( link.locator( 'img' ) ).toHaveAttribute(
						'alt',
						name
					);
					// The whole slide is in view, and autoplay waits.
					await expect
						.poll( async () => {
							const box = await link.boundingBox();
							const track = await slider.track.boundingBox();
							return (
								! ( await link.evaluate( ( element ) =>
									element.closest( '[aria-hidden="true"]' )
								) ) &&
								box.x >= track.x - 2 &&
								box.x + box.width <= track.x + track.width + 2
							);
						} )
						.toBe( true );
					// The loop puts the focus back within two frames.
					await page.evaluate(
						() =>
							new Promise( ( resolve ) =>
								window.requestAnimationFrame( () =>
									window.requestAnimationFrame( resolve )
								)
							)
					);
				}
				await page.keyboard.press( `${ alt }${ key }` );
				await expect(
					page.getByRole( 'button', { name: to } )
				).toBeFocused();
			};
			const names = [ 1, 2, 3, 4, 5, 6 ].map( ( n ) => `Image ${ n }` );
			await walk( 'beforebegin', 'Tab', 'afterend', names );
			await walk(
				'afterend',
				'Shift+Tab',
				'beforebegin',
				names.reverse()
			);
		} );
	}
}
