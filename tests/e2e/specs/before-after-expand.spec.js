/**
 * A Before/After comparison that opens large: the same one in a dialog, with its
 * divider, its keys and its words, while the page behind stands still.
 */
const { test, expect, Slider } = require( '../slider' );

// Playwright hides the scroll bars of Chromium.
test.use( {
	launchOptions: [
		( { launchOptions }, use ) =>
			use( {
				...launchOptions,
				ignoreDefaultArgs: [ '--hide-scrollbars' ],
			} ),
		{ scope: 'worker', option: true },
	],
} );

const [ WIPE, FADE, UPRIGHT, SWITCH, SWEEP, MIRRORED ] = [ 0, 1, 2, 3, 4, 5 ];
const [ DIAGONAL, THREE, SPOTLIGHT, FILTER, CURVE, SIDE_BY_SIDE ] = [
	6, 7, 8, 9, 10, 11,
];

const at = async ( page, index ) => {
	await page.goto( '/before-after-expand/' );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	const parts = {
		root,
		frame: root.locator( '.gslider-before-after-frame' ),
		range: root.getByRole( 'slider' ),
		button: root.locator( '.gslider-before-after-expand' ),
		dialog: root.locator( 'dialog' ),
		close: root.locator( '.gslider-before-after-close' ),
	};
	await expect( parts.button ).toBeVisible();
	await parts.frame.evaluate( ( element ) =>
		element.scrollIntoView( { block: 'center', behavior: 'instant' } )
	);
	return parts;
};

/**
 * Where the page stands: its scroll, and the edges of what is behind.
 *
 * @param {Object} page The page.
 * @return {Promise<number[]>} Numbers in px.
 */
const placeOfPage = ( page ) =>
	page.evaluate( () =>
		[ ...document.querySelectorAll( 'p, .gslider-before-after' ) ]
			.flatMap( ( element ) => {
				const { left, top } = element.getBoundingClientRect();
				return [ left, top ];
			} )
			.concat( window.scrollY )
			.map( Math.round )
	);

test( 'the divider keeps its place and works in the dialog', async ( {
	page,
} ) => {
	const { frame, range, button, dialog } = await at( page, WIPE );
	const small = await frame.boundingBox();
	await page.mouse.click(
		small.x + small.width * 0.3,
		small.y + small.height / 2
	);
	await expect( range ).toHaveValue( '30' );
	const before = await placeOfPage( page );

	await button.click();
	await expect( dialog ).toBeVisible();
	await expect( range ).toHaveValue( '30' );
	await expect( range ).toBeFocused();
	const large = await frame.boundingBox();
	const { width, height } = page.viewportSize();
	expect( large.width ).toBeGreaterThan( small.width );
	expect( large.width ).toBeLessThanOrEqual( width * 0.92 + 1 );
	expect( large.height ).toBeLessThanOrEqual( height * 0.88 + 1 );
	// In the middle of the window.
	expect( large.y + large.height / 2 ).toBeCloseTo( height / 2, 0 );

	await page.keyboard.press( 'ArrowRight' );
	await expect( range ).toHaveValue( '31' );
	const x = large.x + large.width / 4;
	await page.mouse.click( x, large.y + large.height / 2 );
	await expect( range ).toHaveValue( '25' );

	await page.mouse.wheel( 0, 600 );
	expect( await placeOfPage( page ) ).toEqual( before );
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	await expect( button ).toBeFocused();
	await expect( range ).toHaveValue( '25' );
	expect( await placeOfPage( page ) ).toEqual( before );
	expect( ( await frame.boundingBox() ).width ).toBe( small.width );
} );

for ( const [ name, css ] of [
	[ 'cuts what is too wide', 'body { overflow-x: hidden }' ],
	[
		'scrolls by itself',
		'html, body { height: 100% } body { overflow-y: auto }',
	],
] ) {
	test( `nothing moves on a page with a wide scroll bar whose body ${ name }`, async ( {
		page,
	} ) => {
		await page.route( '**/before-after-expand/', async ( route ) => {
			const response = await route.fetch();
			const html = await response.text();
			await route.fulfill( {
				response,
				body: html
					.replace(
						'</head>',
						`<style>::-webkit-scrollbar { width: 15px } ${ css }</style></head>`
					)
					.replace(
						/<body[^>]*>/,
						`$&<p id="fixed" style="position: fixed; inset: 0 0 auto; margin: 0">Fixed</p>
						<p style="position: sticky; top: 0; margin: 0">Sticky</p>`
					),
			} );
		} );
		const { frame, button, dialog } = await at( page, FADE );
		const look = async () => [
			...( await placeOfPage( page ) ),
			...( await page.evaluate( () => [
				window.innerWidth - document.documentElement.clientWidth,
				document.getElementById( 'fixed' ).offsetWidth,
				document.documentElement.getAttribute( 'style' ),
				document.body.getAttribute( 'style' ),
			] ) ),
		];
		const before = await look();
		const [ scrolled, bar ] = before.slice( -5 );
		expect( bar ).toBe( 15 );
		// Twice: the first time must leave nothing behind.
		for ( let time = 0; time < 2; time++ ) {
			await button.click();
			await expect( dialog ).toBeVisible();
			expect( await look() ).toEqual( before );
			const { x, y } = await frame.boundingBox();
			for ( const place of [
				[ x + 20, y + 20 ],
				[ 5, 5 ],
			] ) {
				await page.mouse.move( ...place );
				await page.mouse.wheel( 0, 300 );
			}
			await page.keyboard.press( 'PageDown' );
			await dialog.locator( '.gslider-before-after-close' ).focus();
			await page.keyboard.press( 'PageDown' );
			// The scroll of a wheel or a key takes a moment.
			await page.waitForTimeout( 300 );
			expect( await look() ).toEqual( before );
			await page.keyboard.press( 'Escape' );
			await expect( dialog ).toBeHidden();
			expect( await look() ).toEqual( before );
		}
		await page.mouse.wheel( 0, 300 );
		await expect
			.poll( () => page.evaluate( () => window.scrollY ) )
			.not.toBe( scrolled );
	} );
}

test( 'a picture that two fingers zoomed can be moved, and the page is where it was', async ( {
	browser,
	browserName,
} ) => {
	test.skip( browserName !== 'chromium', 'Only Chromium has two fingers.' );
	const context = await browser.newContext( {
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		isMobile: true,
	} );
	const page = await context.newPage();
	const { range, button, dialog, close } = await at( page, WIPE );
	const session = await context.newCDPSession( page );
	// Each finger goes from the first place to the second one.
	const move = async ( ...fingers ) => {
		const steps = 15;
		const touch = ( type, touchPoints ) =>
			session.send( 'Input.dispatchTouchEvent', { type, touchPoints } );
		const points = ( step ) =>
			fingers.map( ( [ [ x, y ], [ toX, toY ] ], id ) => ( {
				id,
				x: x + ( ( toX - x ) * step ) / steps,
				y: y + ( ( toY - y ) * step ) / steps,
			} ) );
		await touch( 'touchStart', points( 0 ) );
		for ( let step = 1; step <= steps; step++ ) {
			await touch( 'touchMove', points( step ) );
			await page.waitForTimeout( 16 );
		}
		await touch( 'touchEnd', [] );
		await page.waitForTimeout( 500 );
		// The view moves on after a pinch, for a second or more.
		let top;
		await expect
			.poll(
				async () => {
					const last = top;
					top = await page.evaluate(
						() => window.visualViewport.pageTop
					);
					return top === last;
				},
				{
					message: 'the view comes to rest after the fingers lift',
					intervals: [ 200 ],
					timeout: 5000,
				}
			)
			.toBe( true );
	};
	const view = () =>
		page.evaluate( () => {
			const { scale, pageTop } = window.visualViewport;
			return { scale, pageTop };
		} );

	const before = await placeOfPage( page );
	await button.tap();
	await expect( dialog ).toBeVisible();
	// Without a zoom one finger moves nothing.
	const { pageTop } = await view();
	await move( [
		[ 200, 700 ],
		[ 200, 500 ],
	] );
	expect( await view() ).toEqual( { scale: 1, pageTop } );

	await move(
		[
			[ 160, 420 ],
			[ 95, 420 ],
		],
		[
			[ 230, 420 ],
			[ 295, 420 ],
		]
	);
	const zoomed = await view();
	expect( zoomed.scale ).toBeGreaterThan( 1.2 );
	await move( [
		[ 60, 500 ],
		[ 60, 380 ],
	] );
	const moved = await view();
	expect( moved.pageTop ).toBeGreaterThan( zoomed.pageTop + 20 );
	await expect( range ).toHaveValue( '50' );

	// Until the page behind has moved too.
	await move( [
		[ 60, 700 ],
		[ 60, 100 ],
	] );
	await move( [
		[ 60, 700 ],
		[ 60, 100 ],
	] );
	// The page rolls on after a swipe. A tap would stop it, this click does not.
	let rolling;
	await expect
		.poll(
			async () => {
				const last = rolling;
				rolling = ( await placeOfPage( page ) ).join();
				return rolling === last;
			},
			{ intervals: [ 300 ] }
		)
		.toBe( true );
	expect( rolling ).not.toBe( before.join() );
	await close.evaluate( ( element ) => element.click() );
	await expect( dialog ).toBeHidden();
	expect( await placeOfPage( page ) ).toEqual( before );
	await context.close();
} );

test( 'the wheel moves a zoomed view, and a page that scrolls smoothly is back at once', async ( {
	page,
} ) => {
	const { button, dialog } = await at( page, FADE );
	await page.addStyleTag( { content: 'html { scroll-behavior: smooth }' } );
	const before = await placeOfPage( page );
	await button.click();
	await expect( dialog ).toBeVisible();
	// No test browser zooms with a touchpad: the page itself scrolls here.
	await page.evaluate( () => {
		Object.defineProperty( window.visualViewport, 'scale', { value: 2 } );
		window.visualViewport.dispatchEvent( new window.Event( 'resize' ) );
	} );
	await page.mouse.wheel( 0, 300 );
	await expect
		.poll( () => page.evaluate( () => window.scrollY ) )
		.toBeGreaterThan( before[ before.length - 1 ] + 100 );
	const after = await dialog.evaluate( ( element ) => {
		element.querySelector( '.gslider-before-after-close' ).click();
		return window.scrollY;
	} );
	expect( Math.round( after ) ).toBe( before[ before.length - 1 ] );
	await page.waitForTimeout( 300 );
	expect( await placeOfPage( page ) ).toEqual( before );
} );

test( 'a slider with a loop stays at its slide', async ( { page } ) => {
	await page.goto( '/before-after-in-slider/' );
	const slider = await new Slider( page, 'flexi-content' ).ready();
	const button = slider.track.locator( '.gslider-before-after-expand' );
	const dialog = slider.track.locator( 'dialog' );
	await slider.next.click();
	const places = () =>
		slider.track.evaluate( ( track ) =>
			[ ...track.querySelectorAll( '.swiper-slide' ) ].map( ( slide ) =>
				Math.round( slide.getBoundingClientRect().left )
			)
		);
	await expect( button ).toBeInViewport( { ratio: 1 } );
	// The slides move for 0.8 seconds.
	await page.waitForTimeout( 1000 );
	const before = await places();
	await button.click();
	await expect( dialog ).toBeVisible();
	await page.mouse.wheel( 300, 0 );
	await page.waitForTimeout( 1000 );
	expect( await places() ).toEqual( before );
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	await page.waitForTimeout( 1000 );
	expect( await places() ).toEqual( before );
} );

for ( const [ name, index ] of Object.entries( {
	Wipe: WIPE,
	Fade: FADE,
	Switch: SWITCH,
	Diagonal: DIAGONAL,
	'Three Images': THREE,
	Spotlight: SPOTLIGHT,
	Filter: FILTER,
	Curve: CURVE,
} ) ) {
	test( `${ name } fits into the window, on a desktop and on a phone, and works there`, async ( {
		page,
	} ) => {
		for ( const [ width, height ] of [
			[ 1280, 900 ],
			[ 390, 800 ],
		] ) {
			await page.setViewportSize( { width, height } );
			const { root, frame, button, dialog, close } = await at(
				page,
				index
			);
			const ranges = root.locator( 'input[type="range"]' );
			const values = () =>
				ranges.evaluateAll( ( inputs ) =>
					inputs.map( ( { value } ) => Number( value ) )
				);
			const small = await frame.boundingBox();
			await button.focus();
			const before = [ await placeOfPage( page ), await values() ];
			await page.keyboard.press( 'Enter' );
			await expect( dialog ).toBeVisible();
			expect( await values() ).toEqual( before[ 1 ] );

			const large = await frame.boundingBox();
			expect( large.width ).toBeGreaterThan( small.width );
			expect( large.width / large.height ).toBeCloseTo(
				small.width / small.height,
				1
			);
			// With what stands above or under the picture.
			const inside = await dialog.evaluate( ( element ) =>
				[ element, ...element.children ].every( ( child ) => {
					const box = child.getBoundingClientRect();
					return (
						box.left >= 0 &&
						box.top >= 0 &&
						box.right <= window.innerWidth &&
						box.bottom <= window.innerHeight
					);
				} )
			);
			expect( inside ).toBe( true );

			const [ first, ...others ] = await values();
			if ( first === undefined ) {
				await expect( close ).toBeFocused();
			} else {
				await expect( ranges.first() ).toBeFocused();
				await page.keyboard.press( 'ArrowRight' );
				// In a Fade this arrow goes to the after image: one less.
				expect( await values() ).toEqual( [
					index === FADE ? first - 1 : first + 1,
					...others,
				] );
				await page.keyboard.press( 'ArrowLeft' );
			}
			await page.keyboard.press( 'Escape' );
			await expect( dialog ).toBeHidden();
			await expect( button ).toBeFocused();
			expect( [ await placeOfPage( page ), await values() ] ).toEqual(
				before
			);
		}
	} );
}

test( 'Three Images keep both dividers where the visitor left them', async ( {
	page,
} ) => {
	const { root, frame, button, dialog } = await at( page, THREE );
	const [ first, second ] = [
		root.getByRole( 'slider' ).first(),
		root.getByRole( 'slider' ).last(),
	];
	const { x, y, width, height } = await frame.boundingBox();
	await page.mouse.click( x + width * 0.8, y + height / 2 );
	await expect( second ).toHaveValue( '80' );
	await button.click();
	await expect( first ).toHaveValue( '33' );
	await expect( second ).toHaveValue( '80' );
	const large = await frame.boundingBox();
	await page.mouse.click( large.x + large.width / 5, large.y + 200 );
	await expect( first ).toHaveValue( '20' );
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	await expect( first ).toHaveValue( '20' );
	await expect( second ).toHaveValue( '80' );
} );

test( 'a Spotlight has a larger lens in the dialog, and its button and keys work', async ( {
	page,
} ) => {
	const { root, button, dialog } = await at( page, SPOTLIGHT );
	const lens = root.locator( '.gslider-before-after-lens' );
	const small = await lens.boundingBox();
	// The mouse takes the lens along, but not into the corner of the button.
	await button.click();
	await expect( dialog ).toBeVisible();
	for ( const range of await dialog.getByRole( 'slider' ).all() ) {
		await expect( range ).toHaveValue( '50' );
	}
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();

	await button.focus();
	await page.keyboard.press( 'Enter' );
	await expect( dialog ).toBeVisible();
	const large = await lens.boundingBox();
	expect( large.width ).toBeGreaterThan( small.width );
	expect( large.width ).toBeCloseTo( large.height, 0 );
	await page.keyboard.press( 'Tab' );
	await page.keyboard.press( 'PageUp' );
	const up = dialog.getByRole( 'slider' ).last();
	await expect( up ).toBeFocused();
	expect( Number( await up.inputValue() ) ).toBeGreaterThan( 50 );
	expect( ( await lens.boundingBox() ).y ).toBeLessThan( large.y );

	const reveal = dialog.getByRole( 'button', { name: 'Show whole picture' } );
	await reveal.focus();
	await page.keyboard.press( 'Space' );
	await expect( reveal ).toHaveAttribute( 'aria-pressed', 'true' );
	await expect( lens ).toBeHidden();
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	await expect( root.locator( 'figure > button' ) ).toHaveAttribute(
		'aria-pressed',
		'true'
	);
} );

test( 'a large view that is opened again at once stays open', async ( {
	page,
} ) => {
	const { button, dialog } = await at( page, SPOTLIGHT );
	await button.click();
	await expect( dialog ).toBeVisible();
	// The browser sends the `close` event of the first one after this.
	const isOpen = await dialog.evaluate( async ( element ) => {
		const closed = new Promise( ( resolve ) =>
			element.addEventListener( 'close', resolve, { once: true } )
		);
		const open = element
			.closest( 'figure' )
			.querySelector( '.gslider-before-after-expand' );
		element.querySelector( '.gslider-before-after-close' ).click();
		open.click();
		await closed;
		return element.open;
	} );
	expect( isOpen ).toBe( true );
	await expect( dialog ).toBeVisible();
} );

test( 'Side by Side opens both pictures large, and only they scroll where they are too high', async ( {
	page,
} ) => {
	const { frame, button, dialog, close } = await at( page, SIDE_BY_SIDE );
	const picture = frame.locator( '.gslider-before-after-image' ).first();
	const { width } = await picture.boundingBox();
	await button.click();
	await expect( close ).toBeFocused();
	expect( ( await picture.boundingBox() ).width ).toBeGreaterThan( width );
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	await expect( button ).toBeFocused();

	await page.setViewportSize( { width: 390, height: 500 } );
	await button.click();
	const before = await placeOfPage( page );
	const scrolled = () => frame.evaluate( ( { scrollTop } ) => scrollTop );
	const box = await frame.boundingBox();
	await page.mouse.move( box.x + 50, box.y + 50 );
	await page.mouse.wheel( 0, 60 );
	await expect.poll( scrolled ).toBeGreaterThan( 0 );
	// With the focus on Close, and further than there is.
	await page.keyboard.press( 'End' );
	await page.keyboard.press( 'PageDown' );
	await page.mouse.wheel( 0, 600 );
	const last = await frame
		.locator( '.gslider-before-after-image' )
		.last()
		.boundingBox();
	expect( last.y + last.height ).toBeLessThan( 500 );
	await page.keyboard.press( 'Home' );
	await expect.poll( scrolled ).toBe( 0 );
	await expect( close ).toBeInViewport( { ratio: 1 } );
	expect( await placeOfPage( page ) ).toEqual( before );
} );

test( 'the words and the track of a fade come along', async ( { page } ) => {
	const { root, range, button, dialog, close } = await at( page, FADE );
	await button.click();
	await expect( range ).toBeFocused();
	await dialog.getByRole( 'button', { name: 'After' } ).click();
	await expect( range ).toHaveValue( '0' );
	await close.click();
	await expect( dialog ).toBeHidden();
	await expect( root.getByRole( 'button', { name: 'After' } ) ).toBeVisible();
} );

test( 'the buttons of a switch come along, and the first focus is on Close', async ( {
	page,
} ) => {
	const { root, button, dialog, close } = await at( page, SWITCH );
	await button.click();
	await expect( close ).toBeFocused();
	const after = dialog.getByRole( 'button', { name: 'After' } );
	await after.click();
	await expect( after ).toHaveAttribute( 'aria-pressed', 'true' );
	const [ word, sign ] = [
		await after.boundingBox(),
		await close.boundingBox(),
	];
	expect( word.x + word.width ).toBeLessThan( sign.x );
	await close.click();
	await expect( root.locator( 'figure > div' ).first() ).toContainText(
		'After'
	);
} );

test( 'a divider that travels by itself waits while it is large', async ( {
	page,
} ) => {
	const { root, frame, button, dialog } = await at( page, SWEEP );
	const pause = root.locator( '.gslider-play-pause' );
	const [ first, second, label ] = [
		await pause.boundingBox(),
		await button.boundingBox(),
		await root.locator( '.is-after' ).last().boundingBox(),
	];
	expect( label.x + label.width ).toBeLessThan( first.x );
	expect( first.x + first.width ).toBeLessThan( second.x );
	await expect( root ).toHaveClass( /is-sweeping/ );

	await button.click();
	await expect( dialog ).toBeVisible();
	await expect( root ).not.toHaveClass( /is-sweeping/ );
	await expect( pause ).toBeHidden();
	const large = await frame.boundingBox();
	await page.mouse.move( large.x + 10, large.y + large.height - 10 );
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	// The keyboard focus holds it too.
	await button.evaluate( ( element ) => element.blur() );
	await expect( root ).toHaveClass( /is-sweeping/ );
} );

/** What some themes have for all their buttons. */
const THEME = `
	button:not(:hover):not(:active):not(.has-background) { background-color: #28303d; }
	button:not(:hover):not(:active):not(.has-text-color) { color: #d1e4dd; }
	button:focus { background-color: #767676; }
	main button { min-width: 90px; min-height: 60px; box-shadow: 0 1px 2px #000; text-shadow: 0 1px #000; }
	main button:hover, main button:focus { transform: translateY(-4px); }
`;

test( 'the round buttons keep their look in a theme with rules for every button', async ( {
	page,
} ) => {
	const { root, button, close } = await at( page, SWEEP );
	const pause = root.locator( '.gslider-play-pause' );
	const looksOf = async ( one ) => {
		const look = () =>
			one.evaluate( ( element ) => {
				const style = window.getComputedStyle( element );
				return [
					'backgroundColor',
					'color',
					'boxShadow',
					'textShadow',
					'transform',
					'width',
					'height',
				].map( ( name ) => style[ name ] );
			} );
		await page.mouse.move( 1, 1 );
		await one.evaluate( ( element ) => element.blur() );
		const looks = [ await look() ];
		await one.hover();
		looks.push( await look() );
		await one.focus();
		looks.push( await look() );
		await page.mouse.move( 1, 1 );
		return [ ...looks, await look() ];
	};
	await page.addStyleTag( {
		content: 'button { transition: none !important; }',
	} );
	const all = async () => {
		const looks = [ await looksOf( pause ), await looksOf( button ) ];
		await button.click();
		looks.push( await looksOf( close ) );
		// With a key: after a press, WebKit shows no ring for the next focus.
		await page.keyboard.press( 'Escape' );
		return looks;
	};
	const own = await all();
	expect( own[ 0 ][ 0 ].slice( 0, 2 ) ).toEqual( [
		'rgba(17, 28, 45, 0.75)',
		'rgb(255, 255, 255)',
	] );
	await page.addStyleTag( { content: THEME } );
	expect( await all() ).toEqual( own );
} );

test( 'a press beside the comparison closes it, a drag that ends there does not', async ( {
	page,
} ) => {
	const { frame, range, button, dialog } = await at( page, UPRIGHT );
	await button.click();
	await expect( range ).toBeFocused();
	const box = await frame.boundingBox();
	await page.mouse.move( box.x + box.width / 2, box.y + box.height / 2 );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width / 2, 2, { steps: 5 } );
	await page.mouse.up();
	await expect( range ).toHaveValue( '0' );
	await expect( dialog ).toBeVisible();
	await page.mouse.click( box.x + box.width / 2, box.y - 10 );
	await expect( dialog ).toBeHidden();
} );

test( 'in a right-to-left element it is mirrored, on the page and in the dialog', async ( {
	page,
} ) => {
	const { frame, range, button, close } = await at( page, MIRRORED );
	const isOnTheLeft = async ( element ) => {
		const [ inner, outer ] = [
			await element.boundingBox(),
			await frame.boundingBox(),
		];
		return inner.x - outer.x < outer.width / 2;
	};
	expect( await isOnTheLeft( button ) ).toBe( true );
	await button.click();
	await expect( range ).toBeFocused();
	expect( await isOnTheLeft( close ) ).toBe( true );
	const { x, y, width, height } = await frame.boundingBox();
	await page.mouse.click( x + width * 0.8, y + height / 2 );
	await expect( range ).toHaveValue( '20' );
} );

test( 'without scripts there is no button', async ( { browser } ) => {
	const context = await browser.newContext( { javaScriptEnabled: false } );
	const page = await context.newPage();
	await page.goto( '/before-after-expand/' );
	const button = page.locator( '.gslider-before-after-expand' ).first();
	await expect( button ).toBeAttached();
	await expect( button ).toBeHidden();
	await context.close();
} );

test( 'both buttons can be seen in forced colors', async ( { page } ) => {
	await page.emulateMedia( { forcedColors: 'active' } );
	const { button, close } = await at( page, WIPE );
	const edge = ( element ) =>
		element.evaluate( ( node ) => {
			const style = window.getComputedStyle( node );
			return [ style.borderTopWidth, style.borderTopStyle ];
		} );
	const isForced = await page.evaluate(
		() => window.matchMedia( '(forced-colors: active)' ).matches
	);
	test.skip( ! isForced, 'This browser has no forced colors.' );
	expect( await edge( button ) ).toEqual( [ '2px', 'solid' ] );
	await button.click();
	expect( await edge( close ) ).toEqual( [ '2px', 'solid' ] );
} );

test.describe( 'Several cases', () => {
	const [ STACK, GRID, RTL, SLIDES, PAIRS ] = [ 0, 1, 2, 3, 4 ];

	/**
	 * All pictures have to be there: one that comes later moves the page.
	 *
	 * @param {Object} page Playwright page.
	 */
	const placeOfBlocks = async ( page ) => {
		await page
			.locator( '.gslider-before-after-frame img' )
			.evaluateAll( ( images ) =>
				Promise.all(
					images.map( ( image ) => {
						image.loading = 'eager';
						return image.decode();
					} )
				)
			);
		return page.locator( 'figure' ).evaluateAll( ( figures ) => [
			window.scrollX,
			window.scrollY,
			...figures.flatMap( ( element ) => {
				const { left, top } = element.getBoundingClientRect();
				return [ Math.round( left ), Math.round( top ) ];
			} ),
		] );
	};

	const block = async ( page, index ) => {
		await page.goto( '/before-after-expand-cases/' );
		const root = page
			.locator( '.gslider-before-after-wrapper' )
			.nth( index );
		const buttons = root.locator( '.gslider-before-after-expand' );
		const dialog = page.locator( 'dialog[open]' );
		await expect( buttons.first() ).toBeVisible();
		return {
			root,
			dialog,
			buttons,
			previous: dialog.getByRole( 'button', { name: 'Previous case' } ),
			next: dialog.getByRole( 'button', { name: 'Next case' } ),
			range: dialog.getByRole( 'slider' ),
			named: ( name ) =>
				page.getByRole( 'dialog', { name, exact: true } ),
			show: ( place ) =>
				buttons.nth( place ).evaluate( ( element ) =>
					element.closest( 'figure' ).scrollIntoView( {
						block: 'center',
						behavior: 'instant',
					} )
				),
		};
	};

	for ( const width of [ 1280, 390 ] ) {
		test( `Next and Previous go round, each divider keeps its place, and the page stands still, at ${ width } px`, async ( {
			page,
		} ) => {
			await page.setViewportSize( { width, height: 800 } );
			const { dialog, buttons, next, previous, range, named, show } =
				await block( page, STACK );
			await placeOfBlocks( page );
			await show( 1 );
			const before = await placeOfBlocks( page );
			await buttons.nth( 1 ).click();
			await expect( range ).toBeFocused();
			const place = await next.boundingBox();
			expect( place.width ).toBeGreaterThanOrEqual( 44 );

			// Without a move of the mouse, although the pictures have two shapes.
			await next.hover();
			const press = async () => {
				await page.mouse.down();
				await page.mouse.up();
			};
			await press();
			await expect( named( 'Case 3 of 3' ) ).toBeVisible();
			await expect( next ).toBeFocused();
			expect( await next.boundingBox() ).toEqual( place );
			await press();
			await expect( named( 'Kitchen' ) ).toBeVisible();
			await expect( dialog ).toHaveCount( 1 );
			expect( await placeOfBlocks( page ) ).toEqual( before );

			await range.fill( '20' );
			await next.click();
			await previous.click();
			await expect( previous ).toBeFocused();
			await expect( range ).toHaveValue( '20' );
			const [ frame, head ] = [
				await dialog
					.locator( '.gslider-before-after-frame' )
					.boundingBox(),
				await dialog
					.locator( '.gslider-before-after-dialog-head' )
					.boundingBox(),
			];
			expect( frame.y ).toBeGreaterThanOrEqual( head.y + head.height );
			expect( frame.y + frame.height ).toBeLessThanOrEqual( 800 );
			expect( await placeOfBlocks( page ) ).toEqual( before );

			await page.keyboard.press( 'Escape' );
			await expect( dialog ).toHaveCount( 0 );
			await expect( buttons.first() ).toBeFocused();
			await expect( buttons.first() ).toBeInViewport( { ratio: 1 } );
		} );
	}

	test( 'works by keyboard alone, also when Next and Escape come at once', async ( {
		page,
		browserName,
	} ) => {
		const { dialog, buttons, next, named } = await block( page, STACK );
		await buttons.first().focus();
		await page.keyboard.press( 'Enter' );
		await expect( named( 'Kitchen' ) ).toBeVisible();
		// Safari takes Alt for a button.
		const back = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
		await page.keyboard.press( back );
		await page.keyboard.press( back );
		await expect( next ).toBeFocused();
		await page.keyboard.press( 'ArrowRight' );
		await expect( named( 'Kitchen' ) ).toBeVisible();
		for ( let time = 0; time < 5; time++ ) {
			await page.keyboard.press( 'Enter' );
		}
		await expect( named( 'Case 3 of 3' ) ).toBeVisible();
		await expect( next ).toHaveCSS( 'outline-style', 'solid' );

		// All in one task.
		await next.evaluate( ( element ) => {
			element.click();
			document
				.querySelector( 'dialog[open]' )
				.dispatchEvent(
					new window.Event( 'cancel', { cancelable: true } )
				);
		} );
		await expect( dialog ).toHaveCount( 0 );
		await expect( buttons.first() ).toBeFocused();
		await expect(
			page.locator( 'figure > .gslider-before-after-frame' )
		).toHaveCount( await page.locator( 'figure' ).count() );
	} );

	test( 'stays inside a category, and the row of a phone ends at the case shown last', async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 800 } );
		const { root, dialog, buttons, next, named, show } = await block(
			page,
			GRID
		);
		await show( 0 );
		await buttons.first().click();
		await next.click();
		await next.click();
		await page.keyboard.press( 'Escape' );
		await expect( buttons.nth( 2 ) ).toBeFocused();
		await expect( buttons.nth( 2 ) ).toBeInViewport( { ratio: 1 } );
		await expect(
			root.locator( '.gslider-before-after-row-dot' ).nth( 2 )
		).toHaveAttribute( 'aria-current', 'true' );

		await root.getByRole( 'button', { name: /^Coast/ } ).click();
		await buttons.first().click();
		await next.click();
		await expect( named( 'Pier' ) ).toBeVisible();
		await next.click();
		await expect( named( 'Beach' ) ).toBeVisible();
		await page.keyboard.press( 'Escape' );
		await root.getByRole( 'button', { name: /^Town/ } ).click();
		await buttons.nth( 1 ).click();
		await expect( named( 'Square' ) ).toBeVisible();
		await expect( dialog.getByRole( 'button' ) ).toHaveCount( 1 );
	} );

	test( 'is mirrored from right to left', async ( { page } ) => {
		const { dialog, buttons, next, previous, named, show } = await block(
			page,
			RTL
		);
		await show( 0 );
		await buttons.first().click();
		const [ title, back, on ] = await Promise.all(
			[ dialog.getByRole( 'heading' ), previous, next ].map(
				( element ) => element.boundingBox()
			)
		);
		expect( title.x ).toBeGreaterThan( back.x );
		expect( back.x ).toBeGreaterThan( on.x );
		await expect( next.locator( 'svg' ) ).toHaveCSS( 'scale', '-1 1' );
		await next.click();
		await expect( named( 'Attic' ) ).toBeVisible();
	} );

	test( 'a carousel has only the title', async ( { page } ) => {
		const { dialog, buttons, named, show } = await block( page, SLIDES );
		await show( 0 );
		await buttons.first().click();
		await expect( named( 'Garden' ) ).toBeVisible();
		await expect( dialog.getByRole( 'button' ) ).toHaveCount( 1 );
		await page.keyboard.press( 'Escape' );
		await expect( buttons.first() ).toBeFocused();
	} );

	test( 'the head stays while two pictures side by side scroll', async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 390, height: 500 } );
		const { dialog, buttons, next, named, show } = await block(
			page,
			PAIRS
		);
		await show( 0 );
		await buttons.first().click();
		await next.click();
		await expect( named( 'Cellar' ) ).toBeVisible();
		const frame = dialog.locator( '.gslider-before-after-frame' );
		await page.keyboard.press( 'End' );
		await expect
			.poll( () => frame.evaluate( ( { scrollTop } ) => scrollTop ) )
			.toBeGreaterThan( 50 );
		await expect( next ).toBeInViewport( { ratio: 1 } );
		const [ { y }, head ] = [
			await frame.boundingBox(),
			await dialog
				.locator( '.gslider-before-after-dialog-head' )
				.boundingBox(),
		];
		expect( y ).toBeGreaterThanOrEqual( head.y + head.height );
	} );
} );
