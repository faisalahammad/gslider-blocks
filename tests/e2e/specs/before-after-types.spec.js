/**
 * The comparison types of the Before/After block, except Wipe, which has the
 * other files. The pages come from tests/e2e/site/pages.mjs.
 */
const { test, expect } = require( '../slider' );
const { Comparison } = require( '../comparison' );

const open = async ( page, slug ) => {
	await page.goto( `/${ slug }/` );
	return new Comparison( page ).ready();
};

// The `page` of the tests notices an error that is thrown, not one that is logged.
let logged = [];
test.beforeEach( ( { page } ) => {
	logged = [];
	page.on( 'console', ( message ) => {
		if ( message.type() === 'error' ) {
			logged.push( message.text() );
		}
	} );
} );
test.afterEach( () => {
	expect( logged, 'errors in the console' ).toEqual( [] );
} );

/** What some themes have for all their buttons and inputs. */
const STRICT_THEME = `
	main button, main input {
		width: 100%;
		min-height: 60px;
		text-shadow: 0 1px #000;
		text-transform: uppercase;
	}
	main button:hover, main button:focus { transform: translateY(-4px); }
	button:not(:hover):not(:active):not(.has-background) { background: #28303d; color: #d1e4dd; }
`;

const colorsOf = ( button ) =>
	button.evaluate( ( element ) => {
		const { backgroundColor, color } = window.getComputedStyle( element );
		return [ backgroundColor, color ];
	} );

for ( const [ slug, name, height ] of [
	[ 'before-after-fade', 'Before', 28 ],
	[ 'before-after-switch', 'Before', 36 ],
	[ 'before-after-switch-hold', 'Hold to see after', 36 ],
	[ 'before-after-spotlight', 'Show whole picture', 44 ],
] ) {
	test( `a strict theme leaves the button of ${ slug } as it is`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		const { root } = await open( page, slug );
		const button = root.getByRole( 'button', { name } );
		const { width } = await button.boundingBox();
		// Not the pressed button of a switch, which has a stronger rule.
		const other = root
			.locator( 'button:not([aria-pressed="true"])' )
			.first();
		const own = await colorsOf( other );
		await page.addStyleTag( { content: STRICT_THEME } );
		expect( await colorsOf( other ) ).toEqual( own );
		await button.hover();
		for ( const property of [
			'text-shadow',
			'text-transform',
			'transform',
		] ) {
			await expect( button ).toHaveCSS( property, 'none' );
		}
		const box = await button.boundingBox();
		expect( box.width ).toBeCloseTo( width, 0 );
		expect( box.height ).toBeCloseTo( height, 0 );
		if ( slug === 'before-after-fade' ) {
			await expect(
				root.locator( '.gslider-before-after-range' )
			).toHaveCSS( 'height', '24px' );
		}
	} );
}

test.describe( 'before-after as a fade', () => {
	/**
	 * What a visitor sees and what the control says.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @return {Promise<Array>} Opacity in percent, value, value text, text on the picture.
	 */
	const look = ( { root } ) =>
		root.evaluate( ( wrapper ) => {
			const find = ( name ) =>
				wrapper.querySelector( `.gslider-before-after-${ name }` );
			const { opacity } = window.getComputedStyle(
				find( 'image.is-before' )
			);
			const input = find( 'range' );
			return [
				Math.round( opacity * 100 ),
				input.value,
				input.getAttribute( 'aria-valuetext' ),
				find( 'readout' ).textContent,
			];
		} );
	const expectBlend = ( comparison, value ) =>
		expect
			.poll( () => look( comparison ) )
			.toEqual( [
				value,
				String( value ),
				`${ value }% before`,
				{ 0: 'After', 100: 'Before' }[ value ] ?? `${ value }% before`,
			] );

	// Per word: px from the left and the right end of the track, and whether it is above.
	const places = ( { root } ) =>
		root.evaluate( ( wrapper ) => {
			const input = wrapper.querySelector(
				'.gslider-before-after-range'
			);
			const track = input.getBoundingClientRect();
			return [
				...wrapper.querySelectorAll( '.gslider-before-after-end' ),
			].map( ( word ) => {
				const box = word.getBoundingClientRect();
				return [
					Math.round( box.left - track.left ),
					Math.round( track.right - box.right ),
					box.bottom <= track.top,
				];
			} );
		} );

	const openRightToLeft = async ( page ) => {
		await page.route( '**/before-after-fade/', async ( route ) => {
			const response = await route.fetch();
			await route.fulfill( {
				response,
				body: ( await response.text() ).replace(
					'<html ',
					'<html dir="rtl" '
				),
			} );
		} );
		const comparison = await open( page, 'before-after-fade' );
		await page.addStyleTag( {
			url: '/wp-content/plugins/gslider-blocks/build/blocks/before-after/style-index-rtl.css',
		} );
		return comparison;
	};

	test( 'a press on the picture blends, with the before image at the left', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-fade' );
		await expectBlend( comparison, 50 );
		for ( const [ place, value ] of [
			[ 5, 95 ],
			[ 50, 50 ],
			[ 80, 20 ],
		] ) {
			await page.mouse.click( ...( await comparison.point( place ) ) );
			await expectBlend( comparison, value );
		}
	} );

	test( 'the keys move the thumb, and do not snap', async ( { page } ) => {
		const comparison = await open( page, 'before-after-fade' );
		await comparison.input.focus();
		for ( const [ key, value ] of [
			[ 'ArrowRight', 49 ],
			[ 'ArrowLeft', 50 ],
			[ 'PageUp', 60 ],
			[ 'End', 100 ],
			[ 'ArrowRight', 99 ],
			[ 'Home', 0 ],
			[ 'ArrowLeft', 1 ],
		] ) {
			await page.keyboard.press( key );
			await expectBlend( comparison, value );
		}
	} );

	test( 'each word stands above its end and shows its image alone', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-fade' );
		const [ before, after ] = await places( comparison );
		expect( [ before[ 0 ], before[ 2 ] ] ).toEqual( [ 0, true ] );
		expect( [ after[ 1 ], after[ 2 ] ] ).toEqual( [ 0, true ] );
		// The text tells what is drawn on the way, not where it goes.
		await comparison.root.evaluate( ( root ) => {
			window.e2eTexts = [];
			const readout = root.querySelector(
				'.gslider-before-after-readout'
			);
			new window.MutationObserver( () =>
				window.e2eTexts.push( readout.textContent )
			).observe( readout, {
				childList: true,
				characterData: true,
				subtree: true,
			} );
		} );
		await page.getByRole( 'button', { name: 'After' } ).click();
		await expectBlend( comparison, 0 );
		const texts = await page.evaluate( () => window.e2eTexts );
		expect( texts.length ).toBeGreaterThan( 3 );
		expect( texts.at( -1 ) ).toBe( 'After' );
		await page.getByRole( 'button', { name: 'Before' } ).click();
		await expectBlend( comparison, 100 );
	} );

	test( 'a drag snaps at the ends, on the picture and on the track', async ( {
		page,
	} ) => {
		const { mouse } = page;
		const comparison = await open( page, 'before-after-fade' );
		await mouse.move( ...( await comparison.point( 50 ) ) );
		await mouse.down();
		await mouse.move( ...( await comparison.point( 70 ) ), { steps: 5 } );
		await expectBlend( comparison, 30 );
		await mouse.move( ...( await comparison.point( 97.5 ) ), { steps: 5 } );
		await mouse.up();
		await expectBlend( comparison, 0 );

		const slider = page.getByRole( 'slider', {
			name: 'Compare before and after',
		} );
		const box = await slider.boundingBox();
		// The middle of the thumb goes from 12px to 12px before the end.
		const at = ( value ) => [
			box.x + 12 + ( ( box.width - 24 ) * ( 100 - value ) ) / 100,
			box.y + box.height / 2,
		];
		await mouse.move( ...at( 0 ) );
		await mouse.down();
		await mouse.move( ...at( 40 ), { steps: 5 } );
		await expectBlend( comparison, 40 );
		await mouse.move( ...at( 97 ), { steps: 5 } );
		await expectBlend( comparison, 97 );
		await mouse.up();
		await expectBlend( comparison, 100 );
	} );

	test( 'turns around on a right-to-left page', async ( { page } ) => {
		const comparison = await openRightToLeft( page );
		await page.mouse.click( ...( await comparison.point( 95 ) ) );
		await expectBlend( comparison, 95 );
		await comparison.input.focus();
		await page.keyboard.press( 'ArrowLeft' );
		await expectBlend( comparison, 94 );
		const [ before, after ] = await places( comparison );
		expect( before[ 1 ] ).toBe( 0 );
		expect( after[ 0 ] ).toBe( 0 );
	} );

	test( 'does not glide with reduced motion', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, 'before-after-fade' );
		const text = await comparison.root.evaluate( async ( root ) => {
			root.querySelector( '.gslider-before-after-end.is-after' ).click();
			await new Promise( window.requestAnimationFrame );
			return root.querySelector( '.gslider-before-after-readout' )
				.textContent;
		} );
		expect( text ).toBe( 'After' );
	} );

	test( 'the hint moves the picture and its text, not the thumb', async ( {
		page,
	} ) => {
		await page.goto( '/before-after-fade-hint/' );
		const comparison = new Comparison( page );
		await comparison.root.evaluate( ( root ) => {
			const find = ( name ) =>
				root.querySelector( `.gslider-before-after-${ name }` );
			const input = find( 'range' );
			root.e2eSeen = { blends: [], texts: [], controls: [] };
			const add = ( list, value ) =>
				list.includes( value ) || list.push( value );
			const note = () => {
				const { blends, texts, controls } = root.e2eSeen;
				const { opacity } = window.getComputedStyle(
					find( 'image.is-before' )
				);
				add( blends, Math.round( opacity * 100 ) );
				add( texts, find( 'readout' ).textContent );
				// The thumb, what it says, and where the track is filled to.
				const filled = window
					.getComputedStyle( input )
					.getPropertyValue( '--gslider-ba-position' );
				const says = input.getAttribute( 'aria-valuetext' );
				add( controls, `${ input.value }|${ says }|${ filled }` );
				window.requestAnimationFrame( note );
			};
			note();
		} );
		await comparison.show();
		const { root } = comparison;
		await expect( root ).toHaveClass( /is-hinting/ );
		await expect( root ).not.toHaveClass( /is-hinting/ );
		await expectBlend( comparison, 50 );

		const seen = await root.evaluate( ( { e2eSeen } ) => e2eSeen );
		expect( Math.max( ...seen.blends ) ).toBeGreaterThanOrEqual( 57 );
		expect( Math.min( ...seen.blends ) ).toBeLessThanOrEqual( 43 );
		expect( seen.texts.length ).toBeGreaterThan( 3 );
		expect( seen.controls ).toEqual( [ '50|50% before|50%' ] );
	} );

	test.describe( 'on a phone', () => {
		test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

		test( 'a finger blends sideways and scrolls up and down', async ( {
			page,
			browserName,
		} ) => {
			test.skip( browserName !== 'chromium', 'No finger can be sent.' );
			const comparison = await open( page, 'before-after-fade' );
			await page.touchscreen.tap( ...( await comparison.point( 20 ) ) );
			await expectBlend( comparison, 80 );
			await comparison.swipe(
				await comparison.point( 20, 50 ),
				await comparison.point( 60, 55 )
			);
			await expectBlend( comparison, 40 );

			await comparison.scrollWithFinger( 70, 220 );
			await expectBlend( comparison, 40 );
		} );
	} );

	test.describe( 'without scripts', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'the start position shows, and no control that does nothing', async ( {
			page,
		} ) => {
			const comparison = await open( page, 'before-after-fade' );
			await expect(
				comparison.root.locator( '.gslider-before-after-readout' )
			).toHaveText( '50% before' );
			await expect( comparison.input ).toBeHidden();
			await expect(
				comparison.root.locator( '.gslider-before-after-ends' )
			).toBeHidden();
		} );
	} );
} );

test.describe( 'before-after as a switch', () => {
	/**
	 * Which image and which label a visitor sees, and what the buttons say.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @return {Promise<Array>} Opacity of the four parts, state of each button.
	 */
	const look = ( { root } ) =>
		root.evaluate( ( wrapper ) => [
			...[
				'image.is-before',
				'image.is-after',
				'label.is-before',
				'label.is-after',
			].map( ( name ) => {
				const { opacity, clipPath } = window.getComputedStyle(
					wrapper.querySelector( `.gslider-before-after-${ name }` )
				);
				return clipPath === 'none' ? Number( opacity ) : clipPath;
			} ),
			...[ ...wrapper.querySelectorAll( 'button' ) ].map(
				( button ) => button.ariaPressed
			),
		] );
	const expectLook = ( comparison, ...parts ) =>
		expect.poll( () => look( comparison ) ).toEqual( parts );
	const BEFORE = [ 1, 0, 1, 0 ];
	const AFTER = [ 0, 1, 0, 1 ];

	test( 'the buttons change the image with the mouse and with keys', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-switch' );
		const group = page.getByRole( 'group', { name: 'Image shown' } );
		const before = group.getByRole( 'button', { name: 'Before' } );
		const after = group.getByRole( 'button', { name: 'After' } );
		await expectLook( comparison, ...BEFORE, 'true', 'false' );
		await after.click();
		await expectLook( comparison, ...AFTER, 'false', 'true' );
		// In Safari a click gives a button no focus.
		await after.focus();
		await page.keyboard.press( 'Shift+Tab' );
		await expect( before ).toBeFocused();
		await page.keyboard.press( 'Enter' );
		await expectLook( comparison, ...BEFORE, 'true', 'false' );
		await after.focus();
		await page.keyboard.press( 'Space' );
		await expectLook( comparison, ...AFTER, 'false', 'true' );
	} );

	test( 'a large label shows on a phone', async ( { page } ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		const { root, frame } = await open( page, 'before-after-switch' );
		await page.addStyleTag( {
			content:
				'main .gslider-before-after-wrapper .gslider-before-after-label { font-size: 30px }',
		} );
		const { x, width } = await frame.boundingBox();
		const labels = await root
			.locator( '.gslider-before-after-label' )
			.evaluateAll( ( all ) =>
				all.map( ( label ) => {
					const { left, right } = label.getBoundingClientRect();
					const isCut = label.scrollWidth > label.clientWidth;
					return { left, right, isCut };
				} )
			);
		expect( labels.map( ( { isCut } ) => isCut ) ).toEqual( [
			false,
			false,
		] );
		expect( labels[ 0 ].left ).toBeCloseTo( x + 14, 0 );
		expect( labels[ 1 ].right ).toBeCloseTo( x + width - 14, 0 );
	} );

	test( 'a click on the picture changes it too, softly', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-switch' );
		await expect( comparison.images.first() ).toHaveCSS(
			'transition-duration',
			'0.3s'
		);
		await page.mouse.click( ...( await comparison.point( 50 ) ) );
		await expectLook( comparison, ...AFTER, 'false', 'true' );
		await page.mouse.click( ...( await comparison.point( 20 ) ) );
		await expectLook( comparison, ...BEFORE, 'true', 'false' );
	} );

	test( 'changes at once with reduced motion', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		const comparison = await open( page, 'before-after-switch' );
		await page.mouse.click( ...( await comparison.point( 50 ) ) );
		expect( await look( comparison ) ).toEqual( [
			...AFTER,
			'false',
			'true',
		] );
	} );

	test( 'the before button is the right one on a right-to-left page', async ( {
		page,
	} ) => {
		const places = async () => {
			const { root } = await open( page, 'before-after-switch' );
			return root
				.locator( 'button' )
				.evaluateAll( ( buttons ) =>
					buttons.map(
						( button ) => button.getBoundingClientRect().left
					)
				);
		};
		let [ before, after ] = await places();
		expect( before ).toBeLessThan( after );
		await page.route( '**/before-after-switch/', async ( route ) => {
			const response = await route.fetch();
			await route.fulfill( {
				response,
				body: ( await response.text() ).replace(
					'<html ',
					'<html dir="rtl" '
				),
			} );
		} );
		[ before, after ] = await places();
		expect( before ).toBeGreaterThan( after );
	} );

	test( 'shows the after image while the mouse or a key is held', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-switch-hold' );
		const button = page.getByRole( 'button', {
			name: 'Hold to see after',
		} );
		const box = await button.boundingBox();
		await expectLook( comparison, ...BEFORE, 'false' );
		for ( const place of [
			await comparison.point( 50 ),
			[ box.x + box.width / 2, box.y + box.height / 2 ],
		] ) {
			await page.mouse.move( ...place );
			await page.mouse.down();
			await expectLook( comparison, ...AFTER, 'true' );
			// The release can be anywhere.
			await page.mouse.move( 5, 5 );
			await page.mouse.up();
			await expectLook( comparison, ...BEFORE, 'false' );
		}
		await button.focus();
		for ( const key of [ 'Space', 'Enter' ] ) {
			await page.keyboard.down( key );
			await page.keyboard.down( key );
			await expectLook( comparison, ...AFTER, 'true' );
			await page.keyboard.up( key );
			await expectLook( comparison, ...BEFORE, 'false' );
		}
		// As a screen reader does it.
		await page.waitForTimeout( 600 );
		await button.evaluate( ( element ) => element.click() );
		await expectLook( comparison, ...AFTER, 'true' );
	} );

	test.describe( 'on a phone', () => {
		test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

		for ( const [ slug, states ] of [
			[ 'before-after-switch', [ 'true', 'false' ] ],
			[ 'before-after-switch-hold', [ 'false' ] ],
		] ) {
			test( `a swipe up on the picture scrolls the page: ${ slug }`, async ( {
				page,
				browserName,
			} ) => {
				test.skip(
					browserName !== 'chromium',
					'No finger can be sent.'
				);
				const comparison = await open( page, slug );
				await comparison.scrollWithFinger( 70, 220 );
				await expectLook( comparison, ...BEFORE, ...states );
			} );
		}

		test( 'a tap on the picture changes the image and the button', async ( {
			page,
		} ) => {
			const comparison = await open( page, 'before-after-switch' );
			await page.touchscreen.tap( ...( await comparison.point( 40 ) ) );
			await expectLook( comparison, ...AFTER, 'false', 'true' );
		} );
	} );

	test.describe( 'without scripts', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'each image has its half, and no button does nothing', async ( {
			page,
		} ) => {
			const comparison = await open( page, 'before-after-switch' );
			await expect( comparison.root.locator( 'button' ) ).toHaveCount(
				2
			);
			await expect(
				comparison.root.locator( 'button' ).first()
			).toBeHidden();
			await expect( comparison.images.first() ).toHaveCSS(
				'clip-path',
				'inset(0px 50% 0px 0%)'
			);
			await expect( comparison.images.last() ).toHaveCSS(
				'opacity',
				'1'
			);
		} );
	} );
} );

test.describe( 'before-after as a diagonal', () => {
	/**
	 * Which image shows at the top and at the bottom of the picture, in steps of
	 * 10 percent from the left.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @return {Promise<string[]>} A letter per step: before or after.
	 */
	const look = ( { frame } ) =>
		frame.evaluate( ( element ) => {
			const { left, top, width, height } =
				element.getBoundingClientRect();
			return [ 0.01, 0.99 ].map( ( down ) =>
				[ 5, 15, 25, 35, 45, 55, 65, 75, 85, 95 ]
					.map( ( across ) =>
						document
							.elementsFromPoint(
								left + ( width * across ) / 100,
								top + height * down
							)
							.find( ( part ) => part.matches( 'img' ) )
							.classList.contains( 'is-before' )
							? 'b'
							: 'a'
					)
					.join( '' )
			);
		} );
	const labels = ( { root } ) =>
		root
			.locator( '.gslider-before-after-label' )
			.evaluateAll( ( all ) =>
				all.map( ( label ) =>
					Number( window.getComputedStyle( label ).opacity )
				)
			);

	test( 'the seam leans, and is gone at both ends', async ( { page } ) => {
		const comparison = await open( page, 'before-after-diagonal' );
		expect( await look( comparison ) ).toEqual( [
			'bbbbbbbbaa',
			'bbaaaaaaaa',
		] );
		await comparison.input.focus();
		await page.keyboard.press( 'End' );
		await expect
			.poll( () => look( comparison ) )
			.toEqual( [ 'bbbbbbbbbb', 'bbbbbbbbbb' ] );
		await page.keyboard.press( 'Home' );
		await expect
			.poll( () => look( comparison ) )
			.toEqual( [ 'aaaaaaaaaa', 'aaaaaaaaaa' ] );
	} );

	for ( const dir of [ 'ltr', 'rtl' ] ) {
		test( `the handle is on the seam, and the images change their sides only: ${ dir }`, async ( {
			page,
		} ) => {
			const comparison = await open( page, 'before-after-diagonal' );
			const { root, input } = comparison;
			await root.evaluate( ( wrapper, value ) => {
				wrapper.parentElement.dir = value;
			}, dir );
			// The seam leans the same way for the eye.
			await expect
				.poll( () => look( comparison ) )
				.toEqual(
					dir === 'rtl'
						? [ 'aaaaaaaabb', 'aabbbbbbbb' ]
						: [ 'bbbbbbbbaa', 'bbaaaaaaaa' ]
				);
			// The images on both sides of the handle, 30px from its center.
			const around = () =>
				root.evaluate( ( wrapper ) => {
					const { left, top, width, height } = wrapper
						.querySelector( '.gslider-before-after-handle' )
						.getBoundingClientRect();
					return [ -30, 30 ].map( ( way ) =>
						document
							.elementsFromPoint(
								left + width / 2 + way,
								top + height / 2
							)
							.find( ( part ) => part.matches( 'img' ) )
							.classList.contains( 'is-before' )
							? 'before'
							: 'after'
					);
				} );
			const sides = [ 'before', 'after' ];
			for ( const value of [ '20', '50', '80' ] ) {
				await input.fill( value );
				await page.waitForTimeout( 600 );
				expect( await around() ).toEqual(
					dir === 'rtl' ? [ ...sides ].reverse() : sides
				);
			}
		} );
	}

	for ( const [
		name,
		slant,
		isVertical,
		dir = 'ltr',
		ratio = 5,
		thick = 6,
		start = 40,
	] of [
		[ 'to the right', '50%', false ],
		[ 'to the left', '-50%', false ],
		[ 'to the right on a right-to-left page', '30%', false, 'rtl' ],
		[ 'not at all', '0%', false ],
		[ 'on a divider that goes up and down', '30%', true ],
		// WebKit has shown nothing of a thin line on a high picture.
		[ 'by 15 degrees on a square', '13.4%', false, 'ltr', 1, 2 ],
		[ 'by 45 degrees on a square', '50%', false, 'ltr', 1, 2, 50 ],
	] ) {
		test( `the line is on the seam and as thick as set, leaning ${ name }`, async ( {
			page,
		} ) => {
			const comparison = await open( page, 'before-after-diagonal' );
			const { root, frame } = comparison;
			await page.addStyleTag( {
				content: `.gslider-before-after-image { height: auto !important; aspect-ratio: ${ ratio } !important; }`,
			} );
			await root.evaluate(
				( wrapper, [ value, isUpright, direction, line, share ] ) => {
					wrapper.parentElement.dir = direction;
					// Away from the middle, where both directions are the same.
					wrapper.style.setProperty(
						'--gslider-ba-start-desktop',
						share
					);
					Object.entries( {
						slant: value,
						'line-width': line,
						'line-color': '#f0f',
					} ).forEach( ( [ key, setting ] ) =>
						wrapper.style.setProperty(
							`--gslider-ba-${ key }`,
							setting
						)
					);
					wrapper.classList.toggle(
						'is-vertical-desktop',
						isUpright
					);
				},
				[ slant, isVertical, dir, `${ thick }px`, `${ start }%` ]
			);
			await comparison.show();
			// The glide to the new start.
			await page.waitForTimeout( 600 );
			// Not further than the nearer edge.
			const lean = Math.max(
				-start,
				Math.min( start, parseFloat( slant ) )
			);
			const picture = ( await frame.screenshot() ).toString( 'base64' );
			const { thickness, away } = await page.evaluate(
				async ( [ data, middle, share, isUpright ] ) => {
					const image = new window.Image();
					image.src = `data:image/png;base64,${ data }`;
					await image.decode();
					const { width, height } = image;
					const canvas = document.createElement( 'canvas' );
					Object.assign( canvas, { width, height } );
					const context = canvas.getContext( '2d' );
					context.drawImage( image, 0, 0 );
					// A strip across the line, between the handle and the edge.
					const [ along, across ] = isUpright
						? [ width, height ]
						: [ height, width ];
					const from = Math.round( along * 0.05 );
					const size = Math.round( along * 0.15 );
					const { data: pixels } = isUpright
						? context.getImageData( from, 0, size, height )
						: context.getImageData( 0, from, width, size );
					let area = 0;
					let sum = 0;
					for ( let at = 0; at < pixels.length; at += 4 ) {
						const [ red, green, blue ] = pixels.slice( at, at + 3 );
						if ( red > 160 && blue > 160 && green < 100 ) {
							area++;
							const pixel = at / 4;
							sum += isUpright
								? Math.floor( pixel / size )
								: pixel % width;
						}
					}
					// The area of the line, by its length in the strip.
					const travel = 2 * share * across;
					const length = Math.hypot( travel, along );
					// Half a pixel: from the number of a pixel to its middle.
					const place = sum / area + 0.5;
					const seam =
						middle * across +
						( travel * ( along / 2 - from - size / 2 ) ) / along;
					// Straight across the line, and not in pixels of the screen.
					const scale = window.devicePixelRatio;
					return {
						thickness: ( area * along ) / size / length / scale,
						away:
							( Math.abs( place - seam ) * along ) /
							length /
							scale,
					};
				},
				[
					picture,
					( dir === 'rtl' ? 100 - start : start ) / 100,
					lean / 100,
					isVertical,
				]
			);
			expect( Math.abs( thickness - thick ) ).toBeLessThan( 0.6 );
			// The frame can stand between two pixels.
			expect( away ).toBeLessThan( 1 );
		} );
	}

	test( 'a label steps aside for the seam, and in a wipe only for the divider', async ( {
		page,
	} ) => {
		const diagonal = await open( page, 'before-after-diagonal' );
		const wipe = await new Comparison( page, 1 ).ready();
		for ( const comparison of [ diagonal, wipe ] ) {
			await comparison.show();
			expect( await labels( comparison ) ).toEqual( [ 1, 1 ] );
			await comparison.input.fill( '25' );
		}
		await expect.poll( () => labels( diagonal ) ).toEqual( [ 0, 1 ] );
		// Once it stands still.
		await wipe.expectAt( 25 );
		expect( await labels( wipe ) ).toEqual( [ 1, 1 ] );
	} );
} );

test.describe( 'before-after side by side', () => {
	/**
	 * Where the parts of each side are, from the frame, in whole px.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @return {Promise<Object[]>} The image, its label and its watermark, the before side first.
	 */
	const places = ( { frame } ) =>
		frame.evaluate( ( element ) => {
			const from = element.getBoundingClientRect();
			const boxOf = ( part ) => {
				const box = part?.getBoundingClientRect();
				return (
					box && {
						left: Math.round( box.left - from.left ),
						top: Math.round( box.top - from.top ),
						width: Math.round( box.width ),
						height: Math.round( box.height ),
						bottom: Math.round( box.bottom - from.top ),
					}
				);
			};
			return [
				...element.querySelectorAll( '.gslider-before-after-side' ),
			].map( ( side ) => ( {
				image: boxOf( side.querySelector( 'img' ) ),
				label: boxOf(
					side.querySelector( '.gslider-before-after-label' )
				),
				mark: boxOf(
					side.querySelector( '.gslider-before-after-watermark' )
				),
			} ) );
		} );

	test( 'the images are in a line, each below its label and with its watermark', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-side-by-side' );
		const { root } = comparison;
		const [ before, after ] = await places( comparison );
		expect( after.image.left - before.image.left ).toBe(
			before.image.width + 16
		);
		expect( after.image ).toEqual( {
			...before.image,
			left: after.image.left,
		} );
		for ( const { image, label, mark } of [ before, after ] ) {
			expect( label.bottom ).toBeLessThanOrEqual( image.top );
			expect( mark ).toEqual( image );
		}
		await expect( root.getByRole( 'slider' ) ).toHaveCount( 0 );
		await expect( root.getByRole( 'button' ) ).toHaveCount( 0 );

		// Each of the two exchanges the sides, both together do not.
		const order = async ( dir, isSwapped ) => {
			await root.evaluate(
				( wrapper, [ value, swapped ] ) => {
					wrapper.parentElement.dir = value;
					wrapper.classList.toggle( 'is-swapped', swapped );
				},
				[ dir, isSwapped ]
			);
			const [ first, second ] = await places( comparison );
			return first.image.left < second.image.left;
		};
		expect( await order( 'ltr', true ) ).toBe( false );
		expect( await order( 'rtl', false ) ).toBe( false );
		expect( await order( 'rtl', true ) ).toBe( true );
	} );

	test.describe( 'on a phone', () => {
		test.use( { viewport: { width: 390, height: 760 } } );

		test( 'the images are one above the other, or stay in a row', async ( {
			page,
		} ) => {
			const stacked = await open( page, 'before-after-side-by-side' );
			const [ before, after ] = await places( stacked );
			expect( after.image.left ).toBe( before.image.left );
			expect( after.label.top ).toBe( before.image.bottom + 8 );
			expect( after.mark ).toEqual( after.image );

			const row = await new Comparison( page, 1 ).ready();
			const [ first, second ] = await places( row );
			expect( second.image.top ).toBe( first.image.top );
			expect( second.image.left ).toBe( first.image.width + 8 );
		} );
	} );
} );

test.describe( 'before-after as a spotlight', () => {
	/**
	 * What a visitor sees.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @return {Promise<Object>} Center of the lens and its size in percent of the
	 *                           picture, and the image in it and at the four
	 *                           sides of the picture.
	 */
	const look = ( { frame } ) =>
		frame.evaluate( ( element ) => {
			const rect = element.getBoundingClientRect();
			const lens = element
				.querySelector( '.gslider-before-after-lens' )
				.getBoundingClientRect();
			const [ left, top ] = [
				rect.left + element.clientLeft,
				rect.top + element.clientTop,
			];
			const { clientWidth: width, clientHeight: height } = element;
			const x = lens.left + lens.width / 2;
			const y = lens.top + lens.height / 2;
			// An image is not hit where it is cut off or hidden.
			const imageAt = ( ...place ) =>
				document
					.elementsFromPoint( ...place )
					.find( ( { classList } ) =>
						classList.contains( 'gslider-before-after-image' )
					)
					?.classList.contains( 'is-after' )
					? 'after'
					: 'before';
			return {
				center: [
					Math.round( ( ( x - left ) / width ) * 100 ),
					Math.round( ( ( y - top ) / height ) * 100 ),
				],
				size: [
					Math.round( ( lens.width / width ) * 100 ),
					Math.round( ( lens.height / height ) * 100 ),
				],
				// At an edge of the picture, just inside: nothing is hit outside.
				inside: imageAt(
					Math.min( Math.max( x, left + 2 ), left + width - 2 ),
					Math.min( Math.max( y, top + 2 ), top + height - 2 )
				),
				sides: [
					imageAt( left + 4, top + height / 2 ),
					imageAt( left + width - 4, top + height / 2 ),
					imageAt( left + width / 2, top + 4 ),
					imageAt( left + width / 2, top + height - 4 ),
				],
			};
		} );
	const BEFORE = Array( 4 ).fill( 'before' );
	const AFTER = Array( 4 ).fill( 'after' );
	const expectLens = ( comparison, ...center ) =>
		expect
			.poll( () => look( comparison ) )
			.toMatchObject( { center, inside: 'after' } );

	test( 'the lens goes with the mouse and back to the middle', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-spotlight' );
		await expectLens( comparison, 50, 50 );
		expect( ( await look( comparison ) ).sides ).toEqual( BEFORE );
		for ( const place of [
			[ 25, 30 ],
			[ 80, 60 ],
		] ) {
			await page.mouse.move( ...( await comparison.point( ...place ) ) );
			await expectLens( comparison, ...place );
		}
		await page.mouse.move( 2, 2 );
		await expectLens( comparison, 50, 50 );
	} );

	test( 'the keys move it to the side and up', async ( { page } ) => {
		const comparison = await open( page, 'before-after-spotlight' );
		const { root } = comparison;
		const across = root.getByRole( 'slider', {
			name: 'Lens, left to right',
		} );
		await across.focus();
		await page.keyboard.press( 'ArrowRight' );
		await expectLens( comparison, 51, 50 );
		await page.keyboard.press( 'Tab' );
		await expect(
			root.getByRole( 'slider', { name: 'Lens, bottom to top' } )
		).toBeFocused();
		await expect(
			root.locator( '.gslider-before-after-lens' )
		).not.toHaveCSS( 'outline-style', 'none' );
		await page.keyboard.press( 'ArrowUp' );
		await expectLens( comparison, 51, 49 );
		await page.keyboard.press( 'Home' );
		await expectLens( comparison, 51, 100 );
	} );

	test( 'the button shows the whole picture, and the lens again', async ( {
		page,
	} ) => {
		const comparison = await open( page, 'before-after-spotlight' );
		const { root } = comparison;
		const button = root.getByRole( 'button', {
			name: 'Show whole picture',
		} );
		const lens = root.locator( '.gslider-before-after-lens' );
		await button.click();
		await expect( button ).toHaveAttribute( 'aria-pressed', 'true' );
		await expect( lens ).toBeHidden();
		expect( ( await look( comparison ) ).sides ).toEqual( AFTER );
		await button.press( 'Space' );
		await expect( button ).toHaveAttribute( 'aria-pressed', 'false' );
		await expect( lens ).toBeVisible();
		expect( ( await look( comparison ) ).sides ).toEqual( BEFORE );
	} );

	test.describe( 'on a phone', () => {
		test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

		test( 'a finger places the lens, drags it, and scrolls beside it', async ( {
			page,
			browserName,
		} ) => {
			test.skip( browserName !== 'chromium', 'No finger can be sent.' );
			const comparison = await open( page, 'before-after-spotlight' );
			await page.touchscreen.tap(
				...( await comparison.point( 30, 40 ) )
			);
			await expectLens( comparison, 30, 40 );
			await comparison.swipe(
				await comparison.point( 30, 40 ),
				await comparison.point( 40, 60 )
			);
			await expectLens( comparison, 40, 60 );
			await comparison.scrollWithFinger( 70, 220 );
			await expectLens( comparison, 40, 60 );
		} );

		test( 'a lens larger than the picture leaves some of the before image', async ( {
			page,
		} ) => {
			await open( page, 'before-after-spotlight' );
			const large = await new Comparison( page, 1 ).ready();
			expect( await look( large ) ).toEqual( {
				center: [ 50, 50 ],
				size: [ 80, 80 ],
				inside: 'after',
				sides: BEFORE,
			} );
		} );
	} );
} );

test.describe( 'before-after as a filter', () => {
	const SLUG = 'before-after-filter-type';

	test( 'one image makes both sides, and is loaded once', async ( {
		page,
	} ) => {
		const loaded = [];
		page.on( 'request', ( request ) => {
			const [ name ] =
				request.url().match( /before-after-1-\w+\.svg/ ) ?? [];
			if ( name ) {
				loaded.push( name );
			}
		} );
		const { images } = await open( page, SLUG );
		await expect( images.first() ).toHaveCSS( 'filter', 'grayscale(1)' );
		await expect( images.last() ).toHaveCSS( 'filter', 'none' );
		await expect( images.first() ).toHaveAttribute( 'alt', '' );
		expect( loaded ).toEqual( [ 'before-after-1-after.svg' ] );
	} );

	test( 'a drag and the keys move the divider', async ( { page } ) => {
		const comparison = await open( page, SLUG );
		await comparison.expectAt( 50 );
		await page.mouse.move( ...( await comparison.point( 50 ) ) );
		await page.mouse.down();
		await page.mouse.move( ...( await comparison.point( 30 ) ), {
			steps: 5,
		} );
		await page.mouse.up();
		await comparison.expectAt( 30 );
		await page.keyboard.press( 'ArrowRight' );
		await comparison.expectAt( 31 );
		await page.keyboard.press( 'End' );
		await comparison.expectAt( 100 );
	} );

	test( 'the filtered side is the right one on a right-to-left page', async ( {
		page,
	} ) => {
		await page.route( `**/${ SLUG }/`, async ( route ) => {
			const response = await route.fetch();
			await route.fulfill( {
				response,
				body: ( await response.text() ).replace(
					'<html ',
					'<html dir="rtl" '
				),
			} );
		} );
		const comparison = await open( page, SLUG );
		await page.addStyleTag( {
			url: '/wp-content/plugins/gslider-blocks/build/blocks/before-after/style-index-rtl.css',
		} );
		comparison.isMirrored = true;
		await page.mouse.click( ...( await comparison.point( 70 ) ) );
		await comparison.expectAt( 30 );
	} );

	for ( const deviceScaleFactor of [ 1, 2 ] ) {
		test.describe( `on a screen with density ${ deviceScaleFactor }`, () => {
			test.use( { deviceScaleFactor } );

			test( 'no line shows at the outer edges of either side', async ( {
				page,
			} ) => {
				await page.route( '**/before-after-1-after.svg*', ( route ) =>
					route.fulfill( {
						contentType: 'image/svg+xml',
						body: '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#f00"/></svg>',
					} )
				);
				const comparison = await open( page, SLUG );
				await page.addStyleTag( {
					content: `
						body { background: #fff !important; }
						.gslider-before-after-frame { transition: none !important; }
						.gslider-before-after-divider, .gslider-before-after-label { display: none !important; }`,
				} );

				/**
				 * What follows on what along a line through the picture, from
				 * 4px outside of it to 4px outside of it.
				 *
				 * @param {number} across Percent from the left, or nothing for a line from left to right.
				 */
				const seenAlong = async ( across ) => {
					const box = await comparison.frame.boundingBox();
					const isDown = across !== undefined;
					const clip = {
						x: Math.floor( box.x ) - 4,
						y: Math.floor( box.y ) - 4,
						width: Math.ceil( box.width ) + 8,
						height: Math.ceil( box.height ) + 8,
					};
					if ( isDown ) {
						clip.x += Math.round( ( clip.width * across ) / 100 );
						clip.width = 1;
					} else {
						clip.y += Math.round( clip.height / 4 );
						clip.height = 1;
					}
					const image = await page.screenshot( { clip } );
					return page.evaluate( async ( data ) => {
						const file = await fetch(
							`data:image/png;base64,${ data }`
						);
						const picture = await window.createImageBitmap(
							await file.blob()
						);
						const { width, height } = picture;
						const context = new window.OffscreenCanvas(
							width,
							height
						).getContext( '2d' );
						context.drawImage( picture, 0, 0 );
						const isWide = width > height;
						const { data: line } = context.getImageData(
							0,
							0,
							isWide ? width : 1,
							isWide ? 1 : height
						);
						const names = [];
						for ( let at = 0; at < line.length; at += 4 ) {
							const [ red, green, blue ] = line.slice( at );
							let name = `${ red },${ green },${ blue }`;
							if ( green > 252 ) {
								name = 'page';
							} else if ( red > 252 && green < 3 ) {
								name = 'plain';
							} else if (
								Math.abs( red - 54 ) < 3 &&
								green > 50
							) {
								name = 'filtered';
							}
							if ( name !== names.at( -1 ) ) {
								names.push( name );
							}
						}
						return names;
					}, image.toString( 'base64' ) );
				};

				for ( const [ width, left, top ] of [
					[ 645, 0, 0 ],
					[ 333.3, 0.3, 0.5 ],
					[ 400.5, 0.5, 0.3 ],
					[ 287.4, 0.25, 0.6 ],
				] ) {
					await comparison.root.evaluate(
						( root, [ w, x, y ] ) => {
							root.style.cssText += `width: ${ w }px !important; margin: ${ y }px 0 0 ${ x }px !important;`;
						},
						[ width, left, top ]
					);
					const at = `${ width }px wide`;
					await comparison.input.fill( '50' );
					expect( await seenAlong( 25 ), at ).toEqual( [
						'page',
						'filtered',
						'page',
					] );
					expect( await seenAlong( 75 ), at ).toEqual( [
						'page',
						'plain',
						'page',
					] );
					// The divider can stand within a pixel, which is a blend then.
					const row = await seenAlong();
					expect( row.slice( 0, 2 ), at ).toEqual( [
						'page',
						'filtered',
					] );
					expect( row.slice( -2 ), at ).toEqual( [
						'plain',
						'page',
					] );
					for ( const [ value, name ] of [
						[ '0', 'plain' ],
						[ '100', 'filtered' ],
					] ) {
						await comparison.input.fill( value );
						expect( await seenAlong(), at ).toEqual( [
							'page',
							name,
							'page',
						] );
					}
				}
			} );
		} );
	}
} );

test.describe( 'before-after as a curve', () => {
	const WAVE = 'before-after-curve';
	const ARC = 'before-after-curve-arc';

	/**
	 * The image that shows at some places of the picture.
	 *
	 * @param {Comparison} comparison Comparison on the page.
	 * @param {number[][]} places     Percent from the left and from the top.
	 * @return {Promise<string>} A letter per place: before or after.
	 */
	const look = ( { frame }, places ) =>
		frame.evaluate( ( element, all ) => {
			const { left, top, width, height } =
				element.getBoundingClientRect();
			return all
				.map( ( [ across, down ] ) =>
					document
						.elementsFromPoint(
							left + ( width * across ) / 100,
							top + ( height * down ) / 100
						)
						.find( ( part ) => part.matches( 'img' ) )
						.classList.contains( 'is-before' )
						? 'b'
						: 'a'
				)
				.join( '' );
		}, places );

	// Both sides of the seam where it is furthest from the divider.
	const AROUND_WAVE = [ 43, 45, 55, 57 ];
	const wave = ( comparison ) =>
		look( comparison, [
			...AROUND_WAVE.map( ( across ) => [ across, 25 ] ),
			...AROUND_WAVE.map( ( across ) => [ across, 75 ] ),
		] );
	// Near both ends of the seam.
	const arc = ( comparison ) =>
		look( comparison, [
			[ 43, 1 ],
			[ 50, 1 ],
			[ 43, 99 ],
			[ 50, 99 ],
		] );

	const turn = ( { root } ) =>
		root.evaluate( ( wrapper ) => {
			wrapper.parentElement.dir = 'rtl';
		} );

	test( 'the wave swings to both sides, and is mirrored with the text', async ( {
		page,
	} ) => {
		const comparison = await open( page, WAVE );
		expect( await wave( comparison ) ).toBe( 'bbbabaaa' );
		await turn( comparison );
		await expect.poll( () => wave( comparison ) ).toBe( 'abbbaaab' );
	} );

	test( 'the arc has both ends behind the divider, and is mirrored with the text', async ( {
		page,
	} ) => {
		const comparison = await open( page, ARC );
		expect( await arc( comparison ) ).toBe( 'baba' );
		await turn( comparison );
		await expect
			.poll( () =>
				look( comparison, [
					[ 50, 1 ],
					[ 57, 1 ],
					[ 50, 99 ],
					[ 57, 99 ],
				] )
			)
			.toBe( 'abab' );
	} );

	for ( const name of [ WAVE, ARC ] ) {
		test( `one image fills the frame at both ends: ${ name }`, async ( {
			page,
		} ) => {
			const comparison = await open( page, name );
			const edges = [ 1, 25, 50, 75, 99 ].flatMap( ( down ) => [
				[ 0.5, down ],
				[ 99.5, down ],
			] );
			await comparison.input.focus();
			await page.keyboard.press( 'End' );
			await expect
				.poll( () => look( comparison, edges ) )
				.toBe( 'b'.repeat( 10 ) );
			await page.keyboard.press( 'Home' );
			await expect
				.poll( () => look( comparison, edges ) )
				.toBe( 'a'.repeat( 10 ) );
		} );

		for ( const hasLine of [ true, false ] ) {
			test( `without shape() ${
				hasLine ? '' : 'and a way for the line '
			}the seam is straight, with a line: ${ name }`, async ( {
				page,
			} ) => {
				const comparison = await open( page, name );
				await page.evaluate( ( knowsWay ) => {
					// As the browser reads the rules that ask for what it lacks.
					const drop = ( owner ) =>
						[ ...owner.cssRules ].reverse().forEach( ( rule ) => {
							const asks = rule.conditionText ?? '';
							const isWay =
								! knowsWay && asks.includes( 'offset-path' );
							if ( ! isWay && ! asks.includes( 'shape(' ) ) {
								return;
							}
							const at = [ ...owner.cssRules ].indexOf( rule );
							const texts = asks.startsWith( 'not' )
								? [ ...rule.cssRules ].map(
										( { cssText } ) => cssText
								  )
								: [];
							owner.deleteRule( at );
							texts.forEach( ( text ) =>
								owner.insertRule( text, at )
							);
						} );
					[ ...document.styleSheets ]
						.filter( ( { href } ) =>
							href?.includes( 'before-after' )
						)
						.forEach( drop );
				}, hasLine );
				const straight = [ 1, 25, 75, 99 ].flatMap( ( down ) => [
					[ 49, down ],
					[ 51, down ],
				] );
				await expect
					.poll( () => look( comparison, straight ) )
					.toBe( 'babababa' );
				expect(
					await comparison.frame
						.locator( '.gslider-before-after-divider' )
						.evaluate(
							( divider ) =>
								window.getComputedStyle( divider, '::before' )
									.display
						)
				).toBe( 'block' );
			} );
		}
	}

	/*
	 * Where the seam goes straight on for a moment: its furthest point. The line
	 * is there, as thick as set, and so is the seam: 6 percent from the divider
	 * for a wave, on it for an arc.
	 */
	for ( const [ name, isVertical, along, away ] of [
		[ WAVE, false, 0.25, 6 ],
		[ WAVE, false, 0.75, -6 ],
		[ WAVE, true, 0.25, 6 ],
		[ ARC, false, 0.5, 0 ],
		[ ARC, true, 0.5, 0 ],
	] ) {
		test( `the line is on the seam and as thick as set: ${ name }, ${
			isVertical ? 'up and down, ' : ''
		}at ${ along }`, async ( { page } ) => {
			const comparison = await open( page, name );
			const { root, frame } = comparison;
			await page.addStyleTag( {
				content: '.gslider-before-after-handle { display: none; }',
			} );
			await root.evaluate( ( wrapper, isUpright ) => {
				Object.entries( {
					'start-desktop': '40%',
					'line-width': '2px',
					'line-color': '#f0f',
				} ).forEach( ( [ key, value ] ) =>
					wrapper.style.setProperty( `--gslider-ba-${ key }`, value )
				);
				wrapper.classList.toggle( 'is-vertical-desktop', isUpright );
			}, isVertical );
			await comparison.show();
			// The glide to the new start.
			await page.waitForTimeout( 600 );
			const picture = ( await frame.screenshot() ).toString( 'base64' );
			const { thickness, place } = await page.evaluate(
				async ( [ data, share, isUpright ] ) => {
					const image = new window.Image();
					image.src = `data:image/png;base64,${ data }`;
					await image.decode();
					const { width, height } = image;
					const canvas = document.createElement( 'canvas' );
					Object.assign( canvas, { width, height } );
					const context = canvas.getContext( '2d' );
					context.drawImage( image, 0, 0 );
					const { data: pixels } = isUpright
						? context.getImageData( width * share, 0, 1, height )
						: context.getImageData( 0, height * share, width, 1 );
					// How much of each pixel is the line, and not the photo.
					let area = 0;
					let sum = 0;
					for ( let at = 0; at < pixels.length; at += 4 ) {
						const [ red, green, blue ] = pixels.slice( at, at + 3 );
						const part = ( Math.min( red, blue ) - green ) / 255;
						if ( part > 0.2 ) {
							area += part;
							sum += part * ( at / 4 + 0.5 );
						}
					}
					return {
						thickness: area / window.devicePixelRatio,
						place: ( sum / area / ( pixels.length / 4 ) ) * 100,
					};
				},
				[ picture, along, isVertical ]
			);
			expect( Math.abs( thickness - 2 ) ).toBeLessThan( 0.5 );
			expect( Math.abs( place - 40 - away ) ).toBeLessThan( 0.4 );
		} );
	}

	test( 'a label steps aside for the bend beside it', async ( { page } ) => {
		const comparison = await open( page, ARC );
		const opacity = () =>
			comparison.root
				.locator( '.gslider-before-after-label.is-before' )
				.evaluate( ( label ) =>
					Number( window.getComputedStyle( label ).opacity )
				);
		// The label ends 40px before the divider, enough beside a straight seam.
		// At its height the arc is nearly 6 percent of the frame nearer.
		const frame = await comparison.frame.boundingBox();
		const label = await comparison.root
			.locator( '.gslider-before-after-label.is-before' )
			.boundingBox();
		const end = label.x + label.width - frame.x;
		await comparison.input.fill(
			String( Math.ceil( ( ( end + 40 ) / frame.width ) * 100 ) )
		);
		await expect.poll( opacity ).toBeLessThan( 0.5 );
	} );
} );
