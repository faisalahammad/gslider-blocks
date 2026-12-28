/**
 * The lightbox of the sliders that have one. The pages come from
 * tests/e2e/site/pages.mjs.
 *
 * What belongs to one lightbox only is in one object, and every scenario takes
 * that object as an argument.
 */
const { test, expect, Slider } = require( '../slider' );

/** The lightbox of the Image Slider. */
const ZENLIGHTBOX = {
	dialog: 'dialog.zenlightbox[open]',
	facts: {
		showsCaption: true,
		focusAfterClose: ( last ) => last,
		sliderMovesBehind: false,
		opensAfterDrag: false,
	},
};

/**
 * The vendored lightbox script, which the filter `gslider_legacy_lightbox`
 * brings back. The facts are what it does, not what is right.
 */
const VENDORED = {
	dialog: '.fslightbox-container',
	facts: {
		showsCaption: false,
		// The address of the link that has the focus, or "body" for none.
		focusAfterClose: () => 'body',
		sliderMovesBehind: true,
		// A drag that moves the slider. One straight down counts as a click.
		opensAfterDrag: false,
	},
};

const WIDTHS = [ 1280, 820, 390 ];

// Every slider of these pages has the same six images.
const image = ( n ) =>
	`/wp-content/plugins/gslider-blocks/assets/images/patterns/product-${ n }.svg`;
const imageAfter = ( address ) =>
	image( ( Number( address.match( /(\d)\.svg$/ )[ 1 ] ) % 6 ) + 1 );

const open = async (
	page,
	slug,
	width = 1280,
	waitUntil = 'load',
	block = 'image-slider'
) => {
	await page.setViewportSize( { width, height: 900 } );
	await page.goto( `/${ slug }/`, { waitUntil } );
	// With autoplay the next slide can come in at any time, so the page itself
	// tells which link was clicked.
	await page.evaluate( () =>
		window.addEventListener(
			'click',
			( event ) => {
				const link = event.target.closest( 'a' );
				window.clickedLink = link && new URL( link.href ).pathname;
			},
			true
		)
	);
	return new Slider( page, block ).ready();
};

const linkInView = ( slider ) =>
	slider.track.locator( '.swiper-slide-active a' );

const clickedLink = ( page ) => page.evaluate( () => window.clickedLink );

/**
 * Waits until the lightbox shows one image, as a whole, and nothing else.
 *
 * @param {Object} page     Playwright page.
 * @param {Object} lightbox The lightbox in use.
 * @param {string} address  Address of the image.
 */
const expectImage = async ( page, lightbox, address ) => {
	const dialog = page.locator( lightbox.dialog );
	await expect( dialog ).toHaveCount( 1 );
	await expect( dialog ).toBeVisible();
	await expect
		.poll( () =>
			// Not the small ones of the row below.
			dialog
				.locator( 'img:not(.zenlightbox-thumbnail-image)' )
				.evaluateAll( ( images ) =>
					images
						.filter( ( { complete, naturalWidth } ) =>
							Boolean( complete && naturalWidth )
						)
						.filter( ( element ) => {
							const box = element.getBoundingClientRect();
							return (
								box.width > 0 &&
								box.right > 0 &&
								box.left < window.innerWidth
							);
						} )
						.map( ( element ) => {
							const box = element.getBoundingClientRect();
							const isWhole =
								box.left >= -1 &&
								box.right <= window.innerWidth + 1;
							return isWhole
								? new URL( element.src ).pathname
								: 'on its way';
						} )
				)
		)
		.toEqual( [ address ] );
};

/**
 * Opens the lightbox with a click on the image in view.
 *
 * @param {Object} page     Playwright page.
 * @param {Slider} slider   The slider.
 * @param {Object} lightbox The lightbox in use.
 * @return {Promise<string>} Address of the image that was clicked.
 */
const openLightbox = async ( page, slider, lightbox ) => {
	await linkInView( slider ).click();
	const address = await clickedLink( page );
	await expectImage( page, lightbox, address );
	return address;
};

/**
 * Go to a link with the Tab key, as a visitor without a mouse does.
 *
 * @param {Object} page        Playwright page.
 * @param {Object} link        Locator of the link.
 * @param {string} browserName Name of the browser.
 */
const tabTo = async ( page, link, browserName ) => {
	const target = await link.elementHandle();
	const isReached = () =>
		target.evaluate( ( el ) => el === el.ownerDocument.activeElement );
	// The menu of the test site has every page: start where the slider does.
	await target.evaluate( ( el ) => {
		const slider = el.closest( '.swiper' ).parentElement;
		slider.tabIndex = -1;
		slider.focus( { preventScroll: true } );
	} );
	for ( let i = 0; i < 5 && ! ( await isReached() ); i++ ) {
		// Safari goes to links with the Option key only.
		await page.keyboard.press(
			browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
		);
	}
	expect( await isReached() ).toBe( true );
};

const closeLightbox = async ( page, lightbox ) => {
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( lightbox.dialog ) ).toHaveCount( 0 );
};

const testOpening = ( slug, width, lightbox ) =>
	test( `${ slug } at ${ width }px: a click and Enter open the lightbox`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, width );
		await expect( page.locator( lightbox.dialog ) ).toHaveCount( 0 );

		const clicked = await openLightbox( page, slider, lightbox );
		await page.keyboard.press( 'ArrowRight' );
		await expectImage( page, lightbox, imageAfter( clicked ) );
		await closeLightbox( page, lightbox );

		await linkInView( slider ).press( 'Enter' );
		await expectImage( page, lightbox, await clickedLink( page ) );
		await closeLightbox( page, lightbox );
	} );

const testDeviceOff = ( slug, width, lightbox ) =>
	test( `${ slug } at ${ width }px: a click follows the link of the slide`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, width );
		// The page is left at once, so it notes itself whether a lightbox opened.
		await page.evaluate(
			( selector ) =>
				window.addEventListener( 'pagehide', () =>
					window.sessionStorage.setItem(
						'lightboxes',
						document.querySelectorAll( selector ).length
					)
				),
			lightbox.dialog
		);

		await linkInView( slider ).click();
		await page.waitForURL( '**/ready/' );
		expect(
			await page.evaluate( () =>
				window.sessionStorage.getItem( 'lightboxes' )
			)
		).toBe( '0' );
	} );

const testCaption = ( slug, width, lightbox ) =>
	test( `${ slug } at ${ width }px: the caption in the lightbox`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug, width );
		const caption = /Caption \d/;
		// Show Caption is on for the desktop only.
		const inSlide = width > 1024 ? 1 : 0;
		await expect(
			slider.track
				.locator( '.swiper-slide-active' )
				.getByText( caption )
				.filter( { visible: true } )
		).toHaveCount( inSlide );

		await openLightbox( page, slider, lightbox );
		await expect(
			page
				.locator( lightbox.dialog )
				.getByText( caption )
				.filter( { visible: true } )
		).toHaveCount( lightbox.facts.showsCaption ? inSlide : 0 );
	} );

const testFocus = ( slug, lightbox ) =>
	test( `${ slug }: the focus after the lightbox is closed`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		const focus = () =>
			page.evaluate( () => {
				const { activeElement, body } = document;
				return activeElement === body
					? 'body'
					: activeElement.getAttribute( 'href' );
			} );

		await linkInView( slider ).focus();
		const opener = await focus();
		await page.keyboard.press( 'Enter' );
		await expectImage( page, lightbox, opener );
		await page.keyboard.press( 'ArrowRight' );
		const last = imageAfter( opener );
		await expectImage( page, lightbox, last );

		await closeLightbox( page, lightbox );
		await expect
			.poll( focus )
			.toBe( lightbox.facts.focusAfterClose( last ) );
	} );

const testAutoplay = ( slug, lightbox ) =>
	test( `${ slug }: autoplay behind the open lightbox`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		await openLightbox( page, slider, lightbox );

		// Nothing is in view as a whole while the slides move.
		const view = async () => ( await slider.inView() ).join();
		let first = '';
		while ( ! first ) {
			first = await view();
		}
		// Four times the autoplay delay of the page.
		const end = Date.now() + 8000;
		let hasMoved = false;
		while ( ! hasMoved && Date.now() < end ) {
			await slider.settle();
			hasMoved = ! [ '', first ].includes( await view() );
		}
		expect( hasMoved ).toBe( lightbox.facts.sliderMovesBehind );
		await expect( page.locator( lightbox.dialog ) ).toBeVisible();

		if ( ! lightbox.facts.sliderMovesBehind ) {
			// It goes on after the lightbox is closed.
			await closeLightbox( page, lightbox );
			// The key that closed it gives the link keyboard focus, which
			// holds the slider as well.
			await slider.root.locator( 'a:focus' ).blur();
			await expect.poll( view ).not.toBe( first );
		}
	} );

const testDrag = ( slug, lightbox ) =>
	test( `${ slug }: a drag that moves the slider and ends on an image`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		const first = await slider.view();
		expect( await slider.swipe() ).not.toEqual( first );
		// The browser sends a click after the drag, on the link of the image.
		expect( await clickedLink( page ) ).toBe( image( 1 ) );
		await expect( page.locator( lightbox.dialog ) ).toHaveCount(
			lightbox.facts.opensAfterDrag ? 1 : 0
		);

		if ( ! lightbox.facts.opensAfterDrag ) {
			// A click without a drag still does.
			await openLightbox( page, slider, lightbox );
		}
	} );

/**
 * The lightbox files the page asks for.
 *
 * @param {Object} page Playwright page.
 * @return {Promise<string[]>} File names.
 */
const lightboxFiles = ( page ) =>
	page
		.locator(
			'script[src*="lightbox"], link[rel="stylesheet"][href*="lightbox"]'
		)
		.evaluateAll( ( elements ) =>
			elements
				.map( ( { src, href } ) =>
					new URL( src || href ).pathname.split( '/' ).pop()
				)
				.sort()
		);

const LABELS = '[data-gslider-lightbox-labels]';

for ( const width of WIDTHS ) {
	testOpening( 'image-lightbox', width, ZENLIGHTBOX );
	testOpening( 'image-lightbox-old', width, ZENLIGHTBOX );
	testOpening( 'image-lightbox-legacy', width, VENDORED );
}
testOpening( 'image-lightbox-devices', 1280, ZENLIGHTBOX );
testDeviceOff( 'image-lightbox-devices', 390, ZENLIGHTBOX );

testCaption( 'image-lightbox', 1280, ZENLIGHTBOX );
testCaption( 'image-lightbox', 390, ZENLIGHTBOX );
testFocus( 'image-lightbox-old', ZENLIGHTBOX );
testAutoplay( 'image-lightbox', ZENLIGHTBOX );
testDrag( 'image-lightbox-old', ZENLIGHTBOX );

testCaption( 'image-lightbox-legacy', 1280, VENDORED );
testFocus( 'image-lightbox-legacy', VENDORED );
testAutoplay( 'image-lightbox-legacy', VENDORED );
testDrag( 'image-lightbox-legacy', VENDORED );

/**
 * The slider can be seen behind the lightbox, so it moves only at the end.
 *
 * @param {string} slug  Page.
 * @param {number} moves How often the lightbox moves on.
 * @param {string} last  CSS selector of the link or button shown last.
 */
const testStandsStill = ( slug, moves, last ) =>
	test( `${ slug }: the slider stands still until the lightbox closes`, async ( {
		page,
	} ) => {
		const slider = await open( page, slug );
		await openLightbox( page, slider, ZENLIGHTBOX );
		await slider.settle();
		const count = page.locator(
			`${ ZENLIGHTBOX.dialog } [class*=counter]`
		);
		const first = await count.textContent();

		// Every view a visitor gets from here to the end, frame by frame.
		await slider.track.evaluate( ( track ) => {
			const read = () => {
				const frame = track.getBoundingClientRect();
				return [ ...track.querySelectorAll( '.swiper-slide img' ) ]
					.map( ( { alt, parentElement } ) => {
						const { left, right } =
							parentElement.getBoundingClientRect();
						return { alt, left, right };
					} )
					.filter(
						( { left, right } ) =>
							right > frame.left + 2 && left < frame.right - 2
					)
					.sort( ( a, b ) => a.left - b.left )
					.map( ( { alt, left } ) => `${ alt } ${ left }` )
					.join();
			};
			window.views = [ read() ];
			const watch = () => {
				const view = read();
				if ( view !== window.views.at( -1 ) ) {
					window.views.push( view );
				}
				window.requestAnimationFrame( watch );
			};
			watch();
		} );
		const views = () => page.evaluate( () => window.views.length );

		for ( let i = 0; i < moves; i++ ) {
			const now = await count.textContent();
			await page.keyboard.press( 'ArrowRight' );
			await expect( count ).not.toHaveText( now );
		}
		await slider.settle();
		expect( await count.textContent() ).not.toBe( first );
		expect( await views() ).toBe( 1 );

		await closeLightbox( page, ZENLIGHTBOX );
		// At once, without an animation. A loop puts its slides in order first,
		// which Swiper shows for one frame.
		expect( await views() ).toBeGreaterThan( 1 );
		expect( await views() ).toBeLessThan( 4 );
		const { isShown, isFocused } = await slider.track.evaluate(
			( track, selector ) => {
				const { activeElement } = document;
				const box = activeElement
					.closest( '.swiper-slide' )
					?.getBoundingClientRect();
				const frame = track.getBoundingClientRect();
				return {
					isFocused: activeElement.matches( selector ),
					isShown:
						!! box &&
						box.left >= frame.left - 2 &&
						box.right <= frame.right + 2,
				};
			},
			last
		);
		expect( isFocused ).toBe( true );
		expect( isShown ).toBe( true );
	} );

const linkTo = ( n ) => `a[href="${ image( n ) }"]`;
testStandsStill( 'image-lightbox-old', 3, linkTo( 4 ) );
testStandsStill( 'image-lightbox-columns', 4, linkTo( 5 ) );
testStandsStill( 'image-lightbox-columns-loop', 4, linkTo( 5 ) );
// Autoplay: any image can be the first one.
testStandsStill( 'image-lightbox', 2, 'a[data-fslightbox]' );
testStandsStill( 'image-lightbox-video', 1, '.gslider-embed-video-play' );

test( 'image-lightbox-columns: closed on the first image, the slider stays', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-lightbox-columns' );
	const view = await slider.view();
	const links = slider.track.locator( 'a' );
	await links.nth( 1 ).click();
	await expectImage( page, ZENLIGHTBOX, image( 2 ) );
	await closeLightbox( page, ZENLIGHTBOX );
	expect( await slider.view() ).toEqual( view );
	await expect( links.nth( 1 ) ).toBeFocused();
} );

test( 'image-lightbox: a finger that pulls the picture down closes it', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-lightbox', 390 );
	const address = await openLightbox( page, slider, ZENLIGHTBOX );
	const dialog = page.locator( ZENLIGHTBOX.dialog );
	const next = imageAfter( address );
	await dialog.locator( '.zenlightbox-arrow--next' ).click();
	await expectImage( page, ZENLIGHTBOX, next );
	// Pulls it down by so many pixels, and holds it there before it lets go.
	const pull = ( distance ) =>
		dialog
			.locator( '.is-current .zenlightbox-image' )
			.evaluate( async ( target, way ) => {
				const { x, y, width, height } = target.getBoundingClientRect();
				const send = ( type, down ) =>
					target.dispatchEvent(
						new window.PointerEvent( type, {
							pointerId: 7,
							pointerType: 'touch',
							isPrimary: true,
							bubbles: true,
							cancelable: true,
							clientX: x + width / 2,
							clientY: y + height / 2 + down,
						} )
					);
				send( 'pointerdown', 0 );
				for ( let step = 1; step <= 10; step++ ) {
					send( 'pointermove', ( way * step ) / 10 );
				}
				await new Promise( ( done ) => setTimeout( done, 150 ) );
				send( 'pointermove', way );
				send( 'pointerup', way );
			}, distance );
	await pull( 40 );
	await expectImage( page, ZENLIGHTBOX, next );
	await pull( 400 );
	await expect( dialog ).toHaveCount( 0 );
	const link = linkInView( slider );
	await expect( link ).toBeFocused();
	expect(
		await link.evaluate( ( { href } ) => new URL( href ).pathname )
	).toBe( next );
} );

for ( const [ width, height, isOpen ] of [
	[ 1280, 900, true ],
	[ 390, 800, false ],
	[ 900, 420, false ],
] ) {
	test( `image-lightbox-old at ${ width } x ${ height }: the row of thumbnails`, async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-lightbox-old', width );
		await page.setViewportSize( { width, height } );
		await slider.ready();
		const onPage = await slider.track
			.locator( 'img' )
			.evaluateAll( ( images ) =>
				images.map( ( { currentSrc } ) => currentSrc )
			);
		await openLightbox( page, slider, ZENLIGHTBOX );
		const thumbnails = page.locator( '.zenlightbox-thumbnail-image' );
		if ( ! isOpen ) {
			await expect( thumbnails.first() ).toBeHidden();
			await page
				.getByRole( 'button', { name: 'Show thumbnails' } )
				.click();
		}
		await expect( thumbnails.first() ).toBeVisible();
		await expect( thumbnails ).toHaveCount( 6 );
		for ( const src of await thumbnails.evaluateAll( ( images ) =>
			images.map( ( element ) => element.src )
		) ) {
			expect( onPage ).toContain( src );
		}
	} );
}

for ( const { width, caption, counter, thumbnails, zoom } of [
	{ width: 1280, caption: 0, counter: 0, thumbnails: 6, zoom: 0 },
	{ width: 820, caption: 0, counter: 1, thumbnails: 6, zoom: 1 },
	{ width: 390, caption: 1, counter: 1, thumbnails: 0, zoom: 1 },
] ) {
	test( `image-lightbox-options at ${ width }px: what the author chose for the device`, async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-lightbox-options', width );
		await openLightbox( page, slider, ZENLIGHTBOX );
		const dialog = page.locator( ZENLIGHTBOX.dialog );
		await expect(
			dialog.getByText( /Caption \d/ ).filter( { visible: true } )
		).toHaveCount( caption );
		await expect(
			dialog.locator( '.zenlightbox-counter' ).filter( { visible: true } )
		).toHaveCount( counter );
		await expect(
			dialog
				.locator( '.zenlightbox-thumbnail-image' )
				.filter( { visible: true } )
		).toHaveCount( thumbnails );
		await expect(
			dialog.getByRole( 'button', { name: /(Show|Hide) thumbnails/ } )
		).toHaveCount( thumbnails ? 1 : 0 );
		await expect(
			dialog.getByRole( 'button', { name: 'Zoom in' } )
		).toHaveCount( zoom );
	} );
}

for ( const { width, fullscreen, slideshow } of [
	{ width: 1280, fullscreen: 0, slideshow: 1 },
	{ width: 390, fullscreen: 1, slideshow: 0 },
] ) {
	test( `image-lightbox-buttons at ${ width }px: the buttons of the device`, async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-lightbox-buttons', width );
		await openLightbox( page, slider, ZENLIGHTBOX );
		const dialog = page.locator( ZENLIGHTBOX.dialog );
		await expect(
			dialog.getByRole( 'button', { name: 'Zoom in' } )
		).toHaveCount( 1 );
		await expect(
			dialog.getByRole( 'button', { name: 'Enter fullscreen' } )
		).toHaveCount( fullscreen );
		await expect(
			dialog.getByRole( 'button', { name: 'Play slideshow' } )
		).toHaveCount( slideshow );
	} );
}

test( 'image-lightbox-buttons: a slideshow plays after a press only', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-lightbox-buttons' );
	const first = await openLightbox( page, slider, ZENLIGHTBOX );
	const button = ( name ) => page.getByRole( 'button', { name } );

	// Longer than the four seconds of one image.
	await page.waitForTimeout( 5000 );
	await expectImage( page, ZENLIGHTBOX, first );

	await button( 'Play slideshow' ).click();
	await expect( button( 'Pause slideshow' ) ).toBeVisible();
	const second = imageAfter( first );
	await expectImage( page, ZENLIGHTBOX, second );

	await button( 'Pause slideshow' ).press( 'Enter' );
	await expect( button( 'Play slideshow' ) ).toBeFocused();
	await page.waitForTimeout( 5000 );
	await expectImage( page, ZENLIGHTBOX, second );

	await page.keyboard.press( 'Enter' );
	await expectImage( page, ZENLIGHTBOX, imageAfter( second ) );
} );

test( 'image-lightbox-options: the thumbnails of slides that wait are small files', async ( {
	page,
} ) => {
	// The page of a site with a media library: each image has a list of files.
	await page.route( '**/image-lightbox-options/', async ( route ) => {
		const response = await route.fetch();
		const html = await response.text();
		await route.fulfill( {
			response,
			body: html.replace(
				/<img([^>]*) src="([^"]*\/product-\d\.svg)"/g,
				'<img loading="lazy"$1 src="$2" srcset="$2?w=1600 1600w, $2?w=300 300w" sizes="100vw"'
			),
		} );
	} );
	// The slides after the first one do not get their file.
	await page.route( /product-[2-6]\.svg\?w=1600$/, () => {} );
	// Safari waits for those files too before the page counts as loaded.
	const slider = await open(
		page,
		'image-lightbox-options',
		1280,
		'domcontentloaded'
	);
	// The thumbnail of a loaded image is the file it has.
	await expect
		.poll( () =>
			linkInView( slider )
				.locator( 'img' )
				.evaluate(
					( { complete, naturalWidth } ) => complete && naturalWidth
				)
		)
		.toBeGreaterThan( 0 );

	await linkInView( slider ).click();
	const files = page.locator( '.zenlightbox-thumbnail-image' );
	await expect( files ).toHaveCount( 6 );
	expect(
		await files.evaluateAll( ( images ) =>
			images.map( ( { src } ) => new URL( src ).search )
		)
	).toEqual( [ '?w=1600', ...Array( 5 ).fill( '?w=300' ) ] );
} );

test( 'image-lightbox: the page has the files of its lightbox only', async ( {
	page,
} ) => {
	await open( page, 'image-lightbox' );
	expect( await lightboxFiles( page ) ).toEqual( [
		'zenlightbox.min.css',
		'zenlightbox.min.js',
	] );
	await expect( page.locator( LABELS ) ).toHaveCount( 1 );
} );

test( 'image-lightbox-legacy: the page has the files of its lightbox only', async ( {
	page,
} ) => {
	await open( page, 'image-lightbox-legacy' );
	expect( await lightboxFiles( page ) ).toEqual( [ 'fslightbox.min.js' ] );
	expect( await page.evaluate( () => typeof window.ZenLightbox ) ).toBe(
		'undefined'
	);
	await expect( page.locator( LABELS ) ).toHaveCount( 0 );
} );

test( 'image-slider: no lightbox file with the lightbox off', async ( {
	page,
} ) => {
	await open( page, 'image-slider' );
	await expect( page.locator( '[data-fslightbox]' ) ).toHaveCount( 0 );
	expect( await lightboxFiles( page ) ).toEqual( [] );
} );

test( 'image-lightbox: a named dialog that keeps the focus inside', async ( {
	page,
	browserName,
} ) => {
	// The images of the page are 800 pixels wide. On a screen with two pixels
	// for each one they are sharp as they open, so "Zoom in" is disabled there.
	await page.route( '**/patterns/product-*.svg', ( route ) =>
		route.fulfill( {
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="3200"><rect width="3200" height="3200" fill="#888"/></svg>',
		} )
	);
	const slider = await open( page, 'image-lightbox' );
	await openLightbox( page, slider, ZENLIGHTBOX );
	const dialog = page.getByRole( 'dialog', { name: 'Media viewer' } );
	await expect( dialog ).toBeVisible();
	await expect(
		dialog.getByRole( 'button', { name: 'Zoom in' } )
	).toBeEnabled();

	// Safari leaves buttons out of the Tab order, unless the system says otherwise.
	const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
	const names = new Set();
	for ( let i = 0; i < 12; i++ ) {
		await page.keyboard.press( tab );
		const { inPage, name } = await page.evaluate( () => {
			const { activeElement, body } = document;
			return {
				// Between the last control and the first, a browser may give the
				// focus to its own window.
				inPage:
					activeElement !== body &&
					! activeElement.closest( 'dialog.zenlightbox' ),
				name: activeElement.getAttribute( 'aria-label' ),
			};
		} );
		expect( inPage ).toBe( false );
		names.add( name );
	}
	expect( [ ...names ] ).toEqual(
		expect.arrayContaining( [
			'Close',
			'Previous',
			'Next',
			'Zoom in',
			'Enter fullscreen',
		] )
	);
} );

test( 'image-lightbox: into fullscreen and out of it', async ( { page } ) => {
	const slider = await open( page, 'image-lightbox' );
	const address = await openLightbox( page, slider, ZENLIGHTBOX );
	const isFullscreen = () =>
		page.evaluate( () => !! document.fullscreenElement );
	await page.getByRole( 'button', { name: 'Enter fullscreen' } ).click();
	await expect.poll( isFullscreen ).toBe( true );
	await page.getByRole( 'button', { name: 'Exit fullscreen' } ).click();
	await expect.poll( isFullscreen ).toBe( false );
	await expectImage( page, ZENLIGHTBOX, address );
} );

test( 'image-flexi-lightbox: each slider opens its own lightbox', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-flexi-lightbox' );
	const count = () => page.locator( ZENLIGHTBOX.dialog ).count();

	const first = await slider.view();
	expect( await slider.swipe() ).not.toEqual( first );
	expect( await count() ).toBe( 0 );

	await openLightbox( page, slider, ZENLIGHTBOX );
	expect( await count() ).toBe( 1 );
	await closeLightbox( page, ZENLIGHTBOX );

	const flexi = await new Slider( page, 'flexi-content' ).ready();
	await openLightbox( page, flexi, ZENLIGHTBOX );
	expect( await count() ).toBe( 1 );
	expect( await lightboxFiles( page ) ).toEqual( [
		'zenlightbox.min.css',
		'zenlightbox.min.js',
	] );
} );

test( 'image-lightbox-video: a video is one of the items', async ( {
	page,
} ) => {
	const asked = [];
	page.on( 'request', ( request ) => asked.push( request.url() ) );
	const slider = await open( page, 'image-lightbox-video' );
	await openLightbox( page, slider, ZENLIGHTBOX );
	const dialog = page.locator( ZENLIGHTBOX.dialog );
	await expect( dialog.getByText( '1 of 4' ) ).toBeVisible();
	// The poster of the video is its thumbnail.
	const thumbnail = dialog.locator( '.zenlightbox-thumbnail.is-video img' );
	await expect( thumbnail ).toBeVisible();
	await expect( thumbnail ).toHaveAttribute(
		'src',
		new RegExp( `${ image( 2 ) }$` )
	);
	await expect
		.poll( () =>
			thumbnail.evaluate(
				( { complete, naturalWidth } ) => complete && naturalWidth > 0
			)
		)
		.toBe( true );

	await page.keyboard.press( 'ArrowRight' );
	await expect( dialog.getByText( '2 of 4' ) ).toBeVisible();
	await expect(
		dialog.getByRole( 'button', { name: 'Play video: Video 2' } )
	).toBeVisible();
	expect(
		asked.filter( ( url ) => /youtube|ytimg|google/.test( url ) )
	).toEqual( [] );
} );

/** Stands in for the player: answers, and says in its page what it does. */
const PLAYER = `<body>playing<script>
	addEventListener( 'message', ( { data } ) => {
		const { event, func } = JSON.parse( data );
		if ( event === 'listening' ) {
			parent.postMessage( JSON.stringify( { event: 'onReady' } ), '*' );
		}
		if ( func === 'pauseVideo' ) {
			document.body.textContent = 'paused';
		}
	} );
</script></body>`;

test( 'image-lightbox-video: a video of the slider pauses behind the lightbox', async ( {
	page,
} ) => {
	await page.route( 'https://www.youtube-nocookie.com/**', ( route ) =>
		route.fulfill( { contentType: 'text/html', body: PLAYER } )
	);
	// The saved slider, with two slides in view and with autoplay.
	await page.route( '**/image-lightbox-video/', async ( route ) => {
		const response = await route.fetch();
		const html = await response.text();
		await route.fulfill( {
			response,
			body: html.replace( /data-swiper-settings="[^"]*"/, ( settings ) =>
				settings
					.replace( /(slidesPerView(?:&quot;|&#034;):)1/g, '$12' )
					.replace(
						/((?:&quot;|&#034;)autoplay(?:&quot;|&#034;):)false/g,
						'$1{&quot;delay&quot;:2000}'
					)
			),
		} );
	} );
	const slider = await open( page, 'image-lightbox-video' );
	expect( await slider.view() ).toHaveLength( 2 );
	const box = slider.track.locator( '.gslider-embed-video' );
	const player = box.frameLocator( 'iframe' ).locator( 'body' );
	const dialog = page.locator( ZENLIGHTBOX.dialog );
	// Longer than the autoplay delay of the page.
	const staysFor = async ( view ) => {
		await page.waitForTimeout( 3500 );
		expect( await slider.view() ).toEqual( view );
	};

	await box.getByRole( 'button', { name: 'Play video' } ).click();
	await expect( player ).toHaveText( 'playing' );
	await expect( box.locator( 'iframe[data-ready]' ) ).toHaveCount( 1 );
	const view = await slider.view();
	await staysFor( view );

	// An image in view next to the video.
	const links = slider.track.locator( 'a[data-fslightbox]' );
	const [ index ] = await links.evaluateAll( ( elements ) =>
		elements.flatMap( ( element, at ) => {
			const frame = element.closest( '.swiper' ).getBoundingClientRect();
			const { left, right } = element.getBoundingClientRect();
			return left >= frame.left - 2 && right <= frame.right + 2
				? [ at ]
				: [];
		} )
	);
	const link = links.nth( index );
	const address = await link.getAttribute( 'href' );
	await link.click();
	await expectImage( page, ZENLIGHTBOX, address );
	await expect( player ).toHaveText( 'paused' );
	await staysFor( view );

	// The same video in the lightbox: only that player runs.
	const play = dialog.getByRole( 'button', { name: /^Play video/ } );
	for ( let i = 0; i < 3 && ! ( await play.count() ); i++ ) {
		await page.keyboard.press( 'ArrowRight' );
		await page.waitForTimeout( 800 );
	}
	await play.click();
	await expect(
		dialog.frameLocator( 'iframe' ).locator( 'body' )
	).toHaveText( 'playing' );
	await expect( player ).toHaveText( 'paused' );
	await staysFor( view );

	// The keys go to the player, which has the focus.
	await dialog.getByRole( 'button', { name: 'Close' } ).click();
	await expect( dialog ).toHaveCount( 0 );
	await expect( player ).toHaveText( 'paused' );
	// In view, and not in the player: that would stop the autoplay.
	await expect( box ).toBeFocused();
	// Autoplay goes on.
	await expect.poll( () => slider.inView() ).not.toEqual( view );
	await expect( player ).toHaveText( 'paused' );
} );

test( 'image-random: the lightbox has the order of the slides', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-random' );
	const addresses = await slider.track
		.locator( '.swiper-slide a' )
		.evaluateAll( ( links ) =>
			links.map( ( link ) => link.getAttribute( 'href' ) )
		);
	expect( [ ...addresses ].sort() ).toEqual(
		[ 1, 2, 3, 4, 5, 6 ].map( image )
	);
	// A loop has moved the slides, but not changed what comes after what.
	const clicked = await openLightbox( page, slider, ZENLIGHTBOX );
	const start = addresses.indexOf( clicked );
	for ( let i = 1; i <= 6; i++ ) {
		await page.keyboard.press( 'ArrowRight' );
		await expectImage( page, ZENLIGHTBOX, addresses[ ( start + i ) % 6 ] );
	}
} );

test( 'image-hero-lightbox: a press on the text opens the picture', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-hero-lightbox' );
	const slide = slider.track.locator( '.swiper-slide-active' );
	const text = await slide
		.locator( '.gslider-image-slider-caption-text' )
		.boundingBox();
	const button = slide.locator( '.gslider-image-slider-button' );
	// A trial does everything but the press, so the page stays.
	await button.click( { trial: true } );
	await page.mouse.click( text.x + text.width / 2, text.y + text.height / 2 );
	await expect( page.locator( ZENLIGHTBOX.dialog ) ).toBeVisible();
} );

test( 'image-next-up-lightbox: a press beside the text opens the picture', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-next-up-lightbox' );
	const slide = slider.track.locator( '.swiper-slide-active' );
	const text = await slide
		.locator( '.gslider-image-slider-caption-text' )
		.boundingBox();
	const button = slide.locator( '.gslider-image-slider-button' );
	await button.click( { trial: true } );
	const box = await slide
		.locator( '.gslider-image-slider-caption' )
		.boundingBox();
	// In the box of the text, at its far end.
	await page.mouse.click( box.x + box.width * 0.8, text.y + text.height / 2 );
	await expect( page.locator( ZENLIGHTBOX.dialog ) ).toBeVisible();
} );

/** The lightbox of Flexi Content. */
const FLEXI = ZENLIGHTBOX;

const openFlexi = ( page, width ) =>
	open( page, 'flexi-lightbox', width, 'load', 'flexi-content' );

test( 'flexi-lightbox at 1280px: a click and Enter open the images of the slides', async ( {
	page,
	browserName,
} ) => {
	const slider = await openFlexi( page, 1280 );
	await tabTo( page, linkInView( slider ), browserName );
	await page.keyboard.press( 'Enter' );
	await expectImage( page, FLEXI, await clickedLink( page ) );
	await closeLightbox( page, FLEXI );

	const clicked = await openLightbox( page, slider, FLEXI );
	const next = image(
		( Number( clicked.match( /(\d)\.svg$/ )[ 1 ] ) % 4 ) + 1
	);
	await page.keyboard.press( 'ArrowRight' );
	await expectImage( page, FLEXI, next );
	await closeLightbox( page, FLEXI );
} );

test( 'flexi-lightbox at 390px: a click does nothing where the lightbox is off', async ( {
	page,
} ) => {
	const slider = await openFlexi( page, 390 );
	const address = page.url();
	await linkInView( slider ).click();
	expect( await clickedLink( page ) ).toMatch( /product-\d\.svg$/ );
	// Longer than the lightbox needs to open.
	await page.waitForTimeout( 500 );
	await expect( page.locator( FLEXI.dialog ) ).toHaveCount( 0 );
	expect( page.url() ).toBe( address );
} );

test( 'flexi-lightbox: a drag that ends on an image opens nothing', async ( {
	page,
} ) => {
	const slider = await openFlexi( page, 1280 );
	const first = await slider.view();
	expect( await slider.swipe() ).not.toEqual( first );
	await expect( page.locator( FLEXI.dialog ) ).toHaveCount( 0 );
} );

test( 'flexi-lightbox: the slider waits, then stands on the image shown last', async ( {
	page,
} ) => {
	const slider = await openFlexi( page, 1280 );
	const clicked = await openLightbox( page, slider, FLEXI );
	const before = await slider.view();
	const next = image(
		( Number( clicked.match( /(\d)\.svg$/ )[ 1 ] ) % 4 ) + 1
	);
	await page.keyboard.press( 'ArrowRight' );
	await expectImage( page, FLEXI, next );
	expect( await slider.view() ).toEqual( before );

	await closeLightbox( page, FLEXI );
	const link = linkInView( slider );
	await expect( link ).toHaveAttribute( 'href', new RegExp( `${ next }$` ) );
	await expect( link ).toBeFocused();
} );

test( 'flexi-lightbox-legacy: the filter brings back the previous lightbox', async ( {
	page,
} ) => {
	const slider = await open(
		page,
		'flexi-lightbox-legacy',
		1280,
		'load',
		'flexi-content'
	);
	await openLightbox( page, slider, VENDORED );
	await closeLightbox( page, VENDORED );
	expect( await lightboxFiles( page ) ).toEqual( [ 'fslightbox.min.js' ] );
} );

/** The lightbox of Product Carousel. */
const PRODUCT = ZENLIGHTBOX;

const PRODUCT_LINK = 'a[data-gslider-lightbox]';

const pathsOf = ( link ) =>
	link.evaluate( ( { dataset } ) =>
		JSON.parse( dataset.gsliderLightbox ).map(
			( address ) => new URL( address ).pathname
		)
	);

for ( const width of [ 1280, 390 ] ) {
	test( `product-lightbox at ${ width }px: a product opens its own images`, async ( {
		page,
		browserName,
	} ) => {
		const slider = await open(
			page,
			'product-lightbox',
			width,
			'load',
			'product-carousel'
		);
		const active = slider.track.locator(
			`.swiper-slide-active ${ PRODUCT_LINK }`
		);
		const [ first ] = await pathsOf( active );
		await tabTo( page, active, browserName );
		await page.keyboard.press( 'Enter' );
		await expectImage( page, PRODUCT, first );
		await closeLightbox( page, PRODUCT );
		await expect( active ).toBeFocused();

		// The one product with a gallery. A key press would need the focus, and a
		// loop that moves the slide takes it away.
		let paths = [ first ];
		for ( let i = 0; i < 7 && paths.length < 2; i++ ) {
			// A phone has no arrows.
			await ( width > 1024
				? slider.press( slider.next )
				: slider.swipe() );
			paths = await pathsOf( active );
		}
		// The images seed.php gives to that product, in their order.
		expect( paths.map( ( path ) => path.split( '/' ).pop() ) ).toEqual( [
			'product-2.png',
			'product-2-side.png',
			'product-2-back.png',
		] );
		await active.click();
		await expectImage( page, PRODUCT, paths[ 0 ] );
		await page.keyboard.press( 'ArrowRight' );
		await expectImage( page, PRODUCT, paths[ 1 ] );
		await page.keyboard.press( 'ArrowRight' );
		await expectImage( page, PRODUCT, paths[ 2 ] );
		await closeLightbox( page, PRODUCT );
		await expect( active ).toBeFocused();
	} );
}

test( 'product-lightbox: a drag that ends on an image opens nothing', async ( {
	page,
} ) => {
	const slider = await open(
		page,
		'product-lightbox',
		1280,
		'load',
		'product-carousel'
	);
	const first = await slider.view();
	expect( await slider.swipe() ).not.toEqual( first );
	await expect( page.locator( PRODUCT.dialog ) ).toHaveCount( 0 );
} );

test( 'product-lightbox-legacy: the filter brings back the previous lightbox', async ( {
	page,
} ) => {
	const slider = await open(
		page,
		'product-lightbox-legacy',
		1280,
		'load',
		'product-carousel'
	);
	const active = slider.track.locator(
		`.swiper-slide-active ${ PRODUCT_LINK }`
	);
	const [ first ] = await pathsOf( active );
	await active.click();
	await expectImage( page, VENDORED, first );
	await closeLightbox( page, VENDORED );
	await expect( active ).toBeFocused();
	expect( await lightboxFiles( page ) ).toEqual( [ 'fslightbox.min.js' ] );
} );
