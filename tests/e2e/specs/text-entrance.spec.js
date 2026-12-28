/**
 * The entrance of the title and the button in the Image Slider.
 */
/* global getComputedStyle */
const { test, expect } = require( '../slider' );

const KINDS = [ 'rise', 'lift', 'focus', 'gather', 'side', 'turn', 'lift' ];

const read = ( root ) =>
	root.evaluate( ( wrapper ) => {
		const slide = wrapper.querySelector( '.swiper-slide-active' );
		const text = slide.querySelector(
			'.gslider-image-slider-caption-text'
		);
		return {
			text: text.textContent,
			isPlain: ! text.children.length,
			isSeen:
				getComputedStyle( text ).webkitTextFillColor !==
				'rgba(0, 0, 0, 0)',
			button: getComputedStyle(
				slide.querySelector( '.gslider-image-slider-button-wrap' )
			).opacity,
			height: text.getBoundingClientRect().height,
		};
	} );

const inTheMiddle = ( root ) =>
	root.evaluate( async ( wrapper ) => {
		const slide = wrapper.querySelector( '.is-text-entering' );
		if ( ! slide ) {
			return null;
		}
		const parts = [ ...slide.querySelectorAll( '.gslider-text-part' ) ];
		const text = slide.querySelector(
			'.gslider-image-slider-caption-text'
		);
		const animations = slide
			.getAnimations( { subtree: true } )
			.filter( ( { animationName } ) =>
				animationName?.startsWith( 'gslider-text-' )
			);
		animations.forEach( ( animation ) => {
			animation.pause();
			animation.currentTime = 0;
		} );
		const before = parts.map( ( part ) => {
			const { opacity, transform } = getComputedStyle( part );
			return opacity === '0' || transform !== 'none';
		} );
		animations.forEach( ( animation ) => {
			animation.currentTime =
				animation.effect.getComputedTiming().endTime - 1;
		} );
		const height = text.getBoundingClientRect().height;
		const ends = parts.map(
			( part ) => part.getBoundingClientRect().right
		);
		const result = {
			parts: parts.length,
			allHidden: before.every( Boolean ),
			unit: text.firstElementChild.className,
			label: text.firstElementChild.getAttribute( 'aria-label' ),
			height,
			right: Math.max( ...ends ),
			edge: slide.getBoundingClientRect().right,
		};
		animations.forEach( ( animation ) => animation.finish() );
		return result;
	} );

const openPage = async ( page ) => {
	await page.goto( '/image-text-entrance/' );
	const sliders = page.locator( '.gslider-image-slider-wrapper' );
	await expect( sliders ).toHaveCount( KINDS.length );
	return sliders;
};

for ( const width of [ 1280, 390 ] ) {
	KINDS.forEach( ( kind, index ) =>
		test( `${ kind } ${ index } brings in the text at ${ width }px`, async ( {
			page,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			const root = ( await openPage( page ) ).nth( index );
			await root.scrollIntoViewIfNeeded();
			await expect
				.poll( () => read( root ) )
				.toMatchObject( {
					isPlain: true,
					isSeen: true,
					button: '1',
				} );
			await root.locator( '.swiper-button-next' ).click();
			let middle = null;
			await expect
				.poll( async () => ( middle ??= await inTheMiddle( root ) ) )
				.not.toBeNull();
			// A wide window has the title on one line.
			expect( middle.parts ).toBeGreaterThan(
				width > 390 && [ 'rise', 'side' ].includes( kind ) ? 0 : 1
			);
			expect( middle.allHidden ).toBe( true );
			expect( middle.right ).toBeLessThanOrEqual( middle.edge );
			if ( index === 6 ) {
				expect( middle.unit ).toContain( 'is-by-word' );
			}

			await expect
				.poll( () => read( root ) )
				.toMatchObject( { isPlain: true, isSeen: true, button: '1' } );
			const after = await read( root );
			expect( after.text ).toBe( middle.label );
			// Nothing jumps when the text is plain again.
			expect( after.height ).toBeCloseTo( middle.height, 0 );
		} )
	);
}

test( 'a slider below the window waits, and quick presses leave no half text', async ( {
	page,
} ) => {
	const sliders = await openPage( page );
	const last = sliders.nth( 5 );
	await sliders.first().scrollIntoViewIfNeeded();
	await expect( sliders.first().locator( '.is-text-shown' ) ).toHaveCount(
		1
	);
	await expect( last.locator( '.is-text-shown' ) ).toHaveCount( 0 );
	await last.scrollIntoViewIfNeeded();
	await expect( last.locator( '.is-text-shown' ) ).toHaveCount( 1 );

	const next = last.locator( '.swiper-button-next' );
	for ( let press = 0; press < 5; press++ ) {
		await next.click();
	}
	await expect( last.locator( '.is-text-shown' ) ).toHaveCount( 1 );
	await expect( last.locator( '.is-text-entering' ) ).toHaveCount( 0 );
	await expect( last.locator( '.gslider-text-part' ) ).toHaveCount( 0 );
	expect( await read( last ) ).toMatchObject( { isSeen: true, button: '1' } );
} );

test( 'with reduced motion the text is there at once', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const root = ( await openPage( page ) ).first();
	await root.locator( '.swiper-button-next' ).click();
	expect( await read( root ) ).toMatchObject( {
		isPlain: true,
		isSeen: true,
		button: '1',
	} );
} );

test( 'the text shows when the script does not come', async ( { page } ) => {
	await page.route( '**/image-slider/view.js*', ( route ) => route.abort() );
	const root = ( await openPage( page ) ).first();
	const text = root.locator( '.gslider-image-slider-caption-text' ).first();
	await expect
		.poll( () =>
			text.evaluate(
				( el ) => getComputedStyle( el ).webkitTextFillColor
			)
		)
		.not.toBe( 'rgba(0, 0, 0, 0)' );
} );
