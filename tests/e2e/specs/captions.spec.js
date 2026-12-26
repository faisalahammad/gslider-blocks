/**
 * Where and when the captions of an image slider show.
 */
const { devices } = require( '@playwright/test' );
const { test, expect, Slider } = require( '../slider' );

const open = async ( page, slug ) => {
	await page.goto( `/${ slug }/` );
	const slider = await new Slider( page, 'image-slider' ).ready();
	return {
		slider,
		boxes: slider.root.locator( '.gslider-image-slider-content-wrapper' ),
		captions: slider.root.locator( '.gslider-image-slider-caption' ),
	};
};

test( 'a caption on hover shows for the mouse and for the keyboard', async ( {
	page,
} ) => {
	const { slider, boxes, captions } = await open(
		page,
		'image-caption-hover'
	);
	const first = captions.first();
	const second = captions.nth( 1 );
	await page.mouse.move( 0, 0 );
	await expect( first ).toHaveCSS( 'opacity', '0' );

	await boxes.first().hover( { position: { x: 20, y: 20 } } );
	await expect( first ).toHaveCSS( 'opacity', '1' );
	await expect( second ).toHaveCSS( 'opacity', '0' );
	// The pointer moves on to the caption, which stays.
	await first.hover();
	await page.waitForTimeout( 500 );
	await expect( first ).toHaveCSS( 'opacity', '1' );

	// A click on an arrow puts the focus there and opens no caption.
	await slider.next.click();
	await page.mouse.move( 0, 0 );
	await expect( first ).toHaveCSS( 'opacity', '0' );
	await expect( second ).toHaveCSS( 'opacity', '0' );

	await slider.prev.focus();
	await page.keyboard.press( 'Tab' );
	await expect( slider.next ).toBeFocused();
	await expect( first ).toHaveCSS( 'opacity', '1' );
	await expect( second ).toHaveCSS( 'opacity', '1' );
} );

test( 'a caption on hover fades in only without reduced motion', async ( {
	page,
} ) => {
	const { captions } = await open( page, 'image-caption-hover' );
	const seconds = () =>
		captions
			.first()
			.evaluate( ( element ) =>
				Math.max(
					...window
						.getComputedStyle( element )
						.transitionDuration.split( ',' )
						.map( parseFloat )
				)
			);
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	expect( await seconds() ).toBe( 0.3 );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	expect( await seconds() ).toBe( 0 );
} );

test( 'a gradient takes the place of the caption background', async ( {
	page,
} ) => {
	await open( page, 'image-caption-hover' );
	const slider = page.locator( '.has-caption-gradient' );
	const caption = slider.locator( '.gslider-image-slider-caption' ).first();
	const gradient = /^linear-gradient/;
	await expect( slider ).toHaveCount( 1 );
	await expect( caption ).toHaveCSS( 'background-image', gradient );
	await expect( caption ).toHaveCSS( 'opacity', '0' );

	await caption.hover();
	await expect( caption ).toHaveCSS( 'opacity', '1' );
	await expect( caption ).toHaveCSS( 'background-image', gradient );
	await expect( caption ).toHaveCSS( 'background-color', 'rgba(0, 0, 0, 0)' );
} );

for ( const slug of [ 'image-caption-below', 'image-caption-below-ratio' ] ) {
	for ( const width of [ 1280, 820, 390 ] ) {
		test( `${ slug } at ${ width }px`, async ( { page } ) => {
			await page.setViewportSize( { width, height: 900 } );
			const { boxes } = await open( page, slug );
			const slides = await boxes.evaluateAll( ( elements ) =>
				elements.map( ( box ) => {
					const image = box.querySelector( '.gslider-image-item' );
					const caption = box.querySelector(
						'.gslider-image-slider-caption'
					);
					const frame = image.getBoundingClientRect();
					const text = caption?.getBoundingClientRect();
					return {
						top: frame.top,
						height: frame.height,
						// The photo fills the frame, so there is no empty room.
						photo: image
							.querySelector( 'img' )
							.getBoundingClientRect().height,
						gap: text && text.top - frame.bottom,
						cutOff:
							!! text &&
							text.bottom >
								box.getBoundingClientRect().bottom + 1,
					};
				} )
			);
			expect( slides ).toHaveLength( 6 );
			expect( slides[ 0 ].height ).toBeGreaterThan( 100 );
			for ( const { top, height, photo, gap, cutOff } of slides ) {
				expect( top ).toBeCloseTo( slides[ 0 ].top, 0 );
				expect( height ).toBeCloseTo( slides[ 0 ].height, 0 );
				expect( photo ).toBeCloseTo( height, 0 );
				expect( gap ?? 0 ).toBeCloseTo( 0, 0 );
				expect( cutOff ).toBe( false );
			}
		} );
	}
}

test( 'the text stands beside the image, and below it on small screens', async ( {
	page,
	browserName,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	await open( page, 'image-split' );
	const sliders = page.locator( '.gslider-image-slider-wrapper' );
	/**
	 * Where the text of the first slide is, of each slider.
	 *
	 * @return {Promise<string[]>} One place for each.
	 */
	const places = () =>
		sliders.evaluateAll( ( elements ) =>
			elements.map( ( slider ) => {
				const box = ( selector ) =>
					slider
						.querySelector( `.swiper-slide-active ${ selector }` )
						.getBoundingClientRect();
				const image = box( '.gslider-image-item' );
				const text = box( '.gslider-image-slider-caption' );
				const isLevel =
					Math.abs( image.top - text.top ) < 1 &&
					Math.abs( image.height - text.height ) < 1;
				const near = ( one, other ) => Math.abs( one - other ) < 1;
				if ( isLevel && near( image.right, text.left ) ) {
					return 'after';
				}
				if ( isLevel && near( text.right, image.left ) ) {
					return 'before';
				}
				return near( image.bottom, text.top ) ? 'below' : 'elsewhere';
			} )
		);
	// No reload, so the layout follows the screen.
	for ( const [ width, expected ] of [
		[ 1280, [ 'after', 'before' ] ],
		[ 820, [ 'after', 'below' ] ],
		[ 390, [ 'below', 'below' ] ],
	] ) {
		await page.setViewportSize( { width, height: 900 } );
		await expect.poll( places ).toEqual( expected );
	}

	// The keyboard goes from the image to the button. Safari takes Alt for a link.
	const slide = sliders.first().locator( '.swiper-slide-active' );
	await slide.locator( '.gslider-image-link' ).focus();
	await page.keyboard.press( browserName === 'webkit' ? 'Alt+Tab' : 'Tab' );
	await expect(
		slide.locator( '.gslider-image-slider-button' )
	).toBeFocused();
} );

test( 'arrows and dots keep off the captions below the images', async ( {
	page,
} ) => {
	await open( page, 'image-caption-below-arrows' );
	const sliders = page.locator( '.gslider-image-slider-wrapper' );
	// How far the arrow is from the middle of the image, and the dots from the
	// end of the longest caption.
	const distances = () =>
		sliders.evaluateAll( ( elements ) =>
			elements.map( ( slider ) => {
				const box = ( selector ) =>
					slider.querySelector( selector ).getBoundingClientRect();
				const image = box( '.gslider-image-item' );
				const arrow = box( '.swiper-button-next' );
				const ends = [
					...slider.querySelectorAll(
						'.gslider-image-slider-caption'
					),
				].map( ( caption ) => caption.getBoundingClientRect().bottom );
				return {
					arrow: Math.abs(
						arrow.top +
							arrow.height / 2 -
							image.top -
							image.height / 2
					),
					dots:
						box( '.swiper-pagination-bullet' ).top -
						Math.max( ...ends ),
				};
			} )
		);
	// No reload, so this is also the check after a resize.
	for ( const width of [ 1280, 820, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		await expect
			.poll( async () =>
				( await distances() )
					.slice( 0, 3 )
					.every( ( { arrow, dots } ) => arrow <= 1 && dots >= 0 )
			)
			.toBe( true );
		expect( ( await distances() )[ 3 ].arrow ).toBeGreaterThan( 20 );
	}
} );

test.describe( 'on a phone', () => {
	const { viewport, userAgent, hasTouch, isMobile } = devices[ 'Pixel 7' ];
	test.use( { viewport, userAgent, hasTouch, isMobile } );

	test( 'a caption on hover always shows', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName === 'firefox', 'It cannot act as a phone.' );
		const { captions } = await open( page, 'image-caption-hover' );
		expect(
			await page.evaluate(
				() => window.matchMedia( '(hover: none)' ).matches
			)
		).toBe( true );
		await expect( captions.first() ).toHaveCSS( 'opacity', '1' );
	} );
} );
