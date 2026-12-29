/**
 * The labels of the Before/After block: what they say, when they show, and that
 * the divider never crosses one that can be read.
 */
const { test, expect } = require( '../slider' );

const [ TYPED, ON_HOVER, OFF, NARROW, RIGHT_TO_LEFT, TINY, LARGE_HANDLE ] = [
	0, 1, 2, 3, 4, 5, 6,
];

const open = async ( page, index, dir ) => {
	if ( dir ) {
		await page.route( '**/before-after-labels/', async ( route ) => {
			const response = await route.fetch();
			const html = await response.text();
			await route.fulfill( {
				response,
				body: html.replace( '<html ', `<html dir="${ dir }" ` ),
			} );
		} );
	}
	await page.goto( '/before-after-labels/' );
	return show( page, index );
};

/**
 * Scrolls to one of the page that is open, and waits for its images.
 *
 * @param {Object} page  Playwright page.
 * @param {number} index Which one on the page.
 * @return {Promise<Object>} Locator of the wrapper.
 */
const show = async ( page, index ) => {
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	await root.evaluate( ( wrapper ) =>
		wrapper.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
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
 * What a visitor sees of the labels and the divider.
 *
 * @param {Object} root Locator of the wrapper.
 * @return {Promise<Object>} Places in px from the side of the before image.
 */
const look = ( root ) =>
	root.evaluate( ( wrapper ) => {
		const find = ( name ) =>
			wrapper.querySelector( `.gslider-before-after-${ name }` );
		const frame = find( 'frame' ).getBoundingClientRect();
		const isMirrored =
			window.getComputedStyle( find( 'frame' ) ).direction === 'rtl';
		const imageAt = ( x, y ) =>
			document
				.elementsFromPoint( x, y )
				.find( ( element ) =>
					element.matches( '.gslider-before-after-image' )
				);
		const line = window.getComputedStyle(
			find( 'divider' ),
			'::before'
		).insetInlineStart;
		const read = ( side ) => {
			const label = find( `label.is-${ side }` );
			const box = label.getBoundingClientRect();
			return {
				opacity: Number( window.getComputedStyle( label ).opacity ),
				start: isMirrored
					? frame.right - box.right
					: box.left - frame.left,
				end: isMirrored
					? frame.right - box.left
					: box.right - frame.left,
				isOverItsImage: !! imageAt(
					box.left + box.width / 2,
					box.top + box.height / 2
				)?.classList.contains( `is-${ side }` ),
				isCut: label.scrollWidth > label.clientWidth,
			};
		};
		return {
			width: frame.width,
			isMirrored,
			divider: parseFloat( line ),
			before: read( 'before' ),
			after: read( 'after' ),
		};
	} );

const drag = async ( page, root, from, to, steps = 1 ) => {
	const box = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	// Above the handle and the labels.
	const y = box.y + 8;
	await page.mouse.move( box.x + box.width * from, y );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width * to, y, { steps } );
	await page.mouse.up();
};

test( 'typed labels show, and the control says the typed one, also with labels off', async ( {
	page,
} ) => {
	const root = await open( page, TYPED );
	await expect( root.locator( '.gslider-before-after-label' ) ).toHaveText( [
		'2019',
		'2024',
	] );
	await expect( root.getByRole( 'slider' ) ).toHaveAttribute(
		'aria-valuetext',
		'50% 2019'
	);
	await drag( page, root, 0.5, 0.25 );
	await expect( root.getByRole( 'slider' ) ).toHaveAttribute(
		'aria-valuetext',
		'25% 2019'
	);

	const off = await show( page, OFF );
	await expect( off.locator( '.gslider-before-after-label' ) ).toHaveCount(
		0
	);
	await expect( off.getByRole( 'slider' ) ).toHaveAttribute(
		'aria-valuetext',
		'50% 2019'
	);
} );

for ( const dir of [ '', 'rtl' ] ) {
	test( `a label fades as the divider comes near ${ dir }`, async ( {
		page,
	} ) => {
		const root = await open( page, TYPED, dir );
		const middle = await look( root );
		expect( [ middle.before.opacity, middle.after.opacity ] ).toEqual( [
			1, 1,
		] );
		// Each label is over its own image.
		expect( middle.before.isOverItsImage ).toBe( true );
		expect( middle.after.isOverItsImage ).toBe( true );
		const across = ( place ) => ( middle.isMirrored ? 1 - place : place );

		let last = 0.5;
		for ( const to of [ 0.12, 0.08, 0.04, 0, 0.88, 0.94, 1 ] ) {
			await drag( page, root, across( last ), across( to ) );
			last = Math.min( Math.max( to, 0.01 ), 0.99 );
			await expect
				.poll( async () => {
					const { divider, before, after } = await look( root );
					const expected = ( distance ) =>
						Math.min( Math.max( ( distance - 12 ) / 24, 0 ), 1 );
					return (
						Math.abs(
							before.opacity - expected( divider - before.end )
						) < 0.05 &&
						Math.abs(
							after.opacity - expected( after.start - divider )
						) < 0.05
					);
				} )
				.toBe( true );
			if ( to === 0 || to === 1 ) {
				const { before, after } = await look( root );
				expect( [ before.opacity, after.opacity ] ).toEqual(
					to ? [ 1, 0 ] : [ 0, 1 ]
				);
			}
		}
	} );
}

test( 'labels on hover show for a mouse, for the focus and on paper', async ( {
	page,
} ) => {
	const root = await open( page, ON_HOVER );
	await page.mouse.move( 0, 0 );
	const label = root.locator( '.gslider-before-after-label.is-before' );
	await expect( label ).toHaveCSS( 'opacity', '0' );
	await root.locator( '.gslider-before-after-frame' ).hover();
	await expect( label ).toHaveCSS( 'opacity', '1' );
	await page.mouse.move( 0, 0 );
	await expect( label ).toHaveCSS( 'opacity', '0' );
	await root.getByRole( 'slider' ).focus();
	await expect( label ).toHaveCSS( 'opacity', '1' );
	// In the middle of the height.
	const box = await label.boundingBox();
	const frame = await root
		.locator( '.gslider-before-after-frame' )
		.boundingBox();
	expect(
		Math.abs( box.y + box.height / 2 - frame.y - frame.height / 2 )
	).toBeLessThan( 1 );

	await root.getByRole( 'slider' ).blur();
	await expect( label ).toHaveCSS( 'opacity', '0' );
	await page.emulateMedia( { media: 'print' } );
	await expect( label ).toHaveCSS( 'color', 'rgb(14, 18, 22)' );
	await expect( label ).toHaveCSS( 'background-color', 'rgb(255, 255, 255)' );
	await expect( label ).toHaveCSS( 'opacity', '1' );
} );

test( 'in a narrow column a long label keeps its beginning, and a tiny one shows none', async ( {
	page,
} ) => {
	const long = await look( await open( page, NARROW ) );
	expect( long.before.isCut ).toBe( true );
	expect( long.before.opacity ).toBe( 1 );
	expect( long.divider - long.before.end ).toBeGreaterThanOrEqual( 35.5 );
	expect( long.after.isCut ).toBe( false );

	// In a right-to-left script the beginning is on the right.
	const root = await show( page, RIGHT_TO_LEFT );
	// Where the first and the last sign of each label are drawn.
	const signs = await root
		.locator( '.gslider-before-after-label' )
		.evaluateAll( ( labels ) =>
			labels.map( ( label ) => {
				const text = label.firstChild;
				const box = label.getBoundingClientRect();
				const at = ( index ) => {
					const range = document.createRange();
					range.setStart( text, index );
					range.setEnd( text, index + 1 );
					const { left, right } = range.getBoundingClientRect();
					return { left: left - box.left, right: box.right - right };
				};
				return {
					isCut: label.scrollWidth > label.clientWidth,
					first: at( 0 ),
					last: at( text.length - 1 ),
				};
			} )
		);
	// The first sign is at the right edge, inside the padding of the label.
	for ( const { first } of signs ) {
		expect( first.right ).toBeGreaterThan( 8 );
		expect( first.right ).toBeLessThan( 16 );
	}
	// The question mark is behind the word, on its left.
	expect( signs[ 1 ].last.left ).toBeGreaterThan( 8 );
	expect( signs[ 1 ].last.left ).toBeLessThan( 16 );
	expect( signs[ 0 ].isCut ).toBe( true );

	// A screen reader still has both labels.
	const tiny = await show( page, TINY );
	const { before, after, width } = await look( tiny );
	expect( before.end ).toBeLessThanOrEqual( 0 );
	expect( after.start ).toBeGreaterThanOrEqual( width );
	await expect( tiny ).toMatchAriaSnapshot( '- text: Before After' );
} );

for ( const [ index, name ] of [
	'circle',
	'pill',
	'pair of arrows',
	'circle that goes up and down',
].entries() ) {
	for ( const width of [ 1280, 390 ] ) {
		test( `a large ${ name } never lies on a label that can be read, ${ width }px`, async ( {
			page,
		} ) => {
			await page.setViewportSize( { width, height: 900 } );
			// No glide to wait for.
			await page.emulateMedia( { reducedMotion: 'reduce' } );
			const root = await open( page, LARGE_HANDLE + index );
			const input = root.getByRole( 'slider' );
			const whole = { before: 0, after: 0 };
			for ( let value = 0; value <= 100; value++ ) {
				await input.fill( String( value ) );
				const labels = await root.evaluate( async ( wrapper ) => {
					// The labels follow in the next frame at the latest.
					await new Promise( ( resolve ) =>
						window.requestAnimationFrame( () =>
							window.requestAnimationFrame( resolve )
						)
					);
					const boxOf = ( element ) =>
						element.getBoundingClientRect();
					const handle = boxOf(
						wrapper.querySelector( '.gslider-before-after-handle' )
					);
					return [ 'before', 'after' ].map( ( side ) => {
						const label = wrapper.querySelector(
							`.gslider-before-after-label.is-${ side }`
						);
						const box = boxOf( label );
						return {
							side,
							opacity: Number(
								window.getComputedStyle( label ).opacity
							),
							isUnder:
								box.left < handle.right &&
								box.right > handle.left &&
								box.top < handle.bottom &&
								box.bottom > handle.top,
						};
					} );
				} );
				for ( const { side, opacity, isUnder } of labels ) {
					if ( isUnder ) {
						expect(
							opacity,
							`${ side } at ${ value }`
						).toBeLessThan( 0.45 );
					}
					whole[ side ] += opacity === 1 ? 1 : 0;
				}
			}
			// Both can be read somewhere.
			expect( whole.before ).toBeGreaterThan( 3 );
			expect( whole.after ).toBeGreaterThan( 3 );
		} );
	}
}
