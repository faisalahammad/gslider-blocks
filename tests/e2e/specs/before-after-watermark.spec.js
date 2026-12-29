/**
 * The watermark of the Before/After block: where it stands, what covers it, and
 * that it is never in the way.
 */
const { test, expect } = require( '../slider' );

const [ TEXT, IMAGE, WITH_LABELS, HIGH_IMAGE, FADE, SWEEP ] = [
	0, 1, 2, 3, 4, 5,
];

const open = async ( page, index, dir = 'ltr' ) => {
	await page.goto( '/before-after-watermark/' );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	await root.evaluate( ( wrapper, value ) => {
		wrapper.parentElement.dir = value;
		wrapper.scrollIntoView( { block: 'center', behavior: 'instant' } );
	}, dir );
	await expect
		.poll( () =>
			root
				.locator( 'img' )
				.evaluateAll( ( images ) =>
					images.every(
						( image ) => image.complete && image.naturalWidth > 0
					)
				)
		)
		.toBe( true );
	return root;
};

/**
 * The space between the mark and each edge of the frame, in whole px.
 *
 * @param {Object} root Locator of the wrapper.
 * @return {Promise<Object>} Space at each edge, and the width as a share of the frame.
 */
const place = ( root ) =>
	root.evaluate( ( wrapper ) => {
		const frame = wrapper
			.querySelector( '.gslider-before-after-frame' )
			.getBoundingClientRect();
		const mark = wrapper.querySelector( '.gslider-before-after-watermark' );
		const range = document.createRange();
		range.selectNodeContents( mark );
		const box = (
			mark.querySelector( 'img' ) ?? range
		).getBoundingClientRect();
		return {
			left: Math.round( box.left - frame.left ),
			right: Math.round( frame.right - box.right ),
			top: Math.round( box.top - frame.top ),
			bottom: Math.round( frame.bottom - box.bottom ),
			share: Math.round( ( box.width / frame.width ) * 100 ),
		};
	} );

test( 'stands at the end of the text, also from right to left', async ( {
	page,
} ) => {
	const ltr = await place( await open( page, TEXT ) );
	expect( ltr.right ).toBe( 16 );
	expect( ltr.left ).toBeGreaterThan( 100 );

	const rtl = await place( await open( page, TEXT, 'rtl' ) );
	expect( rtl.left ).toBe( 16 );
	expect( rtl.right ).toBe( ltr.left );
	expect( rtl.bottom ).toBe( ltr.bottom );
} );

test( 'does not turn around with swapped sides', async ( { page } ) => {
	const root = await open( page, TEXT );
	const before = await place( root );
	await root.evaluate( ( wrapper ) => wrapper.classList.add( 'is-swapped' ) );
	expect( await place( root ) ).toEqual( before );
} );

test( 'an image takes its share of the frame', async ( { page } ) => {
	const root = await open( page, IMAGE );
	const mark = await place( root );
	expect( mark.share ).toBe( 20 );
	expect( Math.abs( mark.left - mark.right ) ).toBeLessThanOrEqual( 1 );
	expect( Math.abs( mark.top - mark.bottom ) ).toBeLessThanOrEqual( 1 );

	await page.setViewportSize( { width: 390, height: 800 } );
	expect( ( await place( root ) ).share ).toBe( 25 );
} );

test( 'an image higher than its room stays at the side of its place', async ( {
	page,
} ) => {
	for ( const dir of [ 'ltr', 'rtl' ] ) {
		const root = await open( page, HIGH_IMAGE, dir );
		// Where the picture is in the free space beside it.
		const sides = await root.evaluate( ( wrapper ) => {
			wrapper.style.setProperty( '--gslider-ba-mark-width', '60' );
			const mark = wrapper.querySelector(
				'.gslider-before-after-watermark'
			);
			const image = mark.querySelector( 'img' );
			return [ 'start', 'center', 'end' ].map( ( column ) => {
				mark.className = `gslider-before-after-watermark is-top-${ column }`;
				const free =
					image.clientWidth -
					( image.clientHeight * image.naturalWidth ) /
						image.naturalHeight;
				return free > 10
					? window
							.getComputedStyle( image )
							.objectPosition.split( ' ' )[ 0 ]
					: 'no free space';
			} );
		} );
		expect( sides ).toEqual(
			dir === 'ltr' ? [ '0%', '50%', '100%' ] : [ '100%', '50%', '0%' ]
		);
	}
} );

test( 'is above both images and under the labels and the handle', async ( {
	page,
} ) => {
	const root = await open( page, WITH_LABELS );
	// It takes no press, so for a look at the layers it has to.
	await page.addStyleTag( {
		content:
			'.gslider-before-after-frame *, .gslider-before-after-frame *::after { pointer-events: auto !important; } .gslider-before-after-range { display: none; } .gslider-before-after-divider { pointer-events: none !important; }',
	} );
	const seen = await root.evaluate( ( wrapper ) => {
		const at = ( element ) => {
			const box = element.getBoundingClientRect();
			return document.elementFromPoint(
				box.left + box.width / 2,
				box.top + box.height / 2
			).className;
		};
		const frame = wrapper
			.querySelector( '.gslider-before-after-frame' )
			.getBoundingClientRect();
		const top = ( share ) =>
			document.elementFromPoint(
				frame.left + frame.width * share,
				frame.top + 20
			).className;
		return {
			sides: [ top( 0.2 ), top( 0.8 ) ],
			label: at(
				wrapper.querySelector( '.gslider-before-after-label.is-after' )
			),
			handle: at(
				wrapper.querySelector( '.gslider-before-after-handle' )
			),
		};
	} );
	const mark = expect.stringContaining( 'gslider-before-after-watermark' );
	expect( seen ).toEqual( {
		sides: [ mark, mark ],
		label: expect.stringContaining( 'gslider-before-after-label' ),
		handle: expect.stringMatching(
			/gslider-before-after-(handle|divider)/
		),
	} );
} );

test( 'is not covered by the label in its corner', async ( { page } ) => {
	const root = await open( page, WITH_LABELS );
	const label = await root
		.locator( '.gslider-before-after-label.is-after' )
		.boundingBox();
	const frame = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	expect( ( await place( root ) ).bottom ).toBeGreaterThanOrEqual(
		Math.round( frame.y + frame.height - label.y )
	);
} );

test( 'is not covered by the text of a fade', async ( { page } ) => {
	const root = await open( page, FADE );
	const text = await root
		.locator( '.gslider-before-after-readout' )
		.boundingBox();
	const frame = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	const mark = await place( root );
	expect( mark.left ).toBe( 16 );
	expect( mark.top ).toBeGreaterThanOrEqual(
		Math.round( text.y + text.height - frame.y )
	);
} );

test( 'is not covered by the pause button, in both directions', async ( {
	page,
} ) => {
	for ( const dir of [ 'ltr', 'rtl' ] ) {
		const root = await open( page, SWEEP, dir );
		const button = await root
			.locator( '.gslider-play-pause' )
			.boundingBox();
		const frame = await root
			.locator( '.gslider-before-after-frame' )
			.boundingBox();
		const mark = await place( root );
		expect( dir === 'ltr' ? mark.right : mark.left ).toBe( 16 );
		expect( mark.top ).toBeGreaterThanOrEqual(
			Math.round( button.y + button.height - frame.y )
		);
	}
} );

test( 'a drag that starts on it moves the divider', async ( { page } ) => {
	const root = await open( page, TEXT );
	const frame = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	const { right, bottom } = await place( root );
	const y = frame.y + frame.height - bottom - 5;
	await page.mouse.move( frame.x + frame.width - right - 10, y );
	await page.mouse.down();
	await page.mouse.move( frame.x + frame.width * 0.25, y, { steps: 5 } );
	await page.mouse.up();
	await expect
		.poll( async () =>
			Number( await root.getByRole( 'slider' ).inputValue() )
		)
		.toBeLessThan( 50 );
} );

test( 'a screen reader does not hear it', async ( { page } ) => {
	const root = await open( page, TEXT );
	await expect(
		root.locator( '.gslider-before-after-watermark' )
	).toHaveText( 'Studio' );
	expect( await root.ariaSnapshot() ).not.toContain( 'Studio' );
	const withImage = await open( page, IMAGE );
	// Only the two pictures are images for it.
	await expect( withImage.locator( 'img' ) ).toHaveCount( 3 );
	await expect( withImage.getByRole( 'img' ) ).toHaveCount( 2 );
} );
