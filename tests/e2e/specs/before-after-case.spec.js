/**
 * The content of a Before/After case: its button, its place in the order of the
 * Tab key, its place in every type, and its look on a phone and in a
 * right-to-left element.
 */
const { test, expect } = require( '../slider' );

const [ PLAIN, CARD ] = [ 0, 1 ];

const open = async ( page, index ) => {
	await page.goto( '/before-after-case/' );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	await root.scrollIntoViewIfNeeded();
	return root;
};

// Safari takes Alt for a link.
const tab = ( page, browserName ) =>
	page.keyboard.press( browserName === 'webkit' ? 'Alt+Tab' : 'Tab' );

const position = ( root ) => root.locator( 'input[type="range"]' ).inputValue();

for ( const index of [ PLAIN, CARD ] ) {
	const name = index === CARD ? 'card' : 'plain';

	test( `${ name }: a press on the content leaves the divider, and the button follows its link`, async ( {
		page,
	} ) => {
		const root = await open( page, index );
		for ( const part of [ 'title', 'text', 'details' ] ) {
			await root.locator( `.gslider-before-after-${ part }` ).click( {
				position: { x: 3, y: 3 },
			} );
			expect( await position( root ) ).toBe( '50' );
		}
		const button = root.locator( '.gslider-before-after-button' );
		const box = await button.boundingBox();
		expect( box.height ).toBeGreaterThanOrEqual( 24 );
		await button.hover();
		await page.mouse.down();
		expect( await position( root ) ).toBe( '50' );
		await page.mouse.up();
		await expect( page ).toHaveURL( /\/ready\/\?case=1$/ );
	} );

	test( `${ name }: Tab goes from the range input to the button`, async ( {
		page,
		browserName,
	} ) => {
		const root = await open( page, index );
		await root.locator( 'input[type="range"]' ).focus();
		await tab( page, browserName );
		const button = root.locator( '.gslider-before-after-button' );
		await expect( button ).toBeFocused();
		await expect( button ).toHaveCSS( 'outline-style', 'solid' );
	} );
}

/** What some themes have for all their links. */
const LINKS = `
	main a.gslider-before-after-button { box-shadow: inset 0 -1px 0 #000; text-decoration: underline; }
	a.gslider-before-after-button:is(:focus, :hover):not(.a):not(.b) { outline: 2px solid transparent; background: #fff; color: #ff0; text-decoration: underline; }
`;

for ( const slug of [
	'case',
	'preset-case-split',
	'preset-case-hero',
	'preset-collection-cards',
] ) {
	test( `the button keeps its look in a theme with rules for every link: ${ slug }`, async ( {
		page,
	} ) => {
		await page.goto( `/before-after-${ slug }/` );
		const button = page.locator( '.gslider-before-after-button' ).first();
		const look = () =>
			button.evaluate( ( element ) => {
				const style = window.getComputedStyle( element );
				return [
					'backgroundColor',
					'color',
					'outlineColor',
					'boxShadow',
					'textDecorationLine',
				].map( ( name ) => style[ name ] );
			} );
		const all = async () => {
			await page.mouse.move( 1, 1 );
			await button.evaluate( ( element ) => element.blur() );
			const looks = [ await look() ];
			await button.focus();
			looks.push( await look() );
			await button.hover();
			return [ ...looks, await look() ];
		};
		await page.addStyleTag( {
			content: 'a { transition: none !important; }',
		} );
		const own = await all();
		await page.addStyleTag( { content: LINKS } );
		expect( await all() ).toEqual( own );
	} );
}

test( 'in every type the content stands under the comparison, and stays there while that is large', async ( {
	page,
} ) => {
	await open( page, PLAIN );
	const roots = page.locator( '.gslider-before-after-wrapper' );
	const types = [];
	for ( const root of await roots.all() ) {
		const type = await root.evaluate(
			( { className } ) => className.match( /is-type-(\S+)/ )[ 1 ]
		);
		types.push( type );
		const content = root.locator( '.gslider-before-after-content' );
		const places = () =>
			root.evaluate( ( wrapper ) => {
				const box = ( name ) =>
					wrapper
						.querySelector( `.gslider-before-after${ name }` )
						.getBoundingClientRect();
				const [ figure, text ] = [ box( '' ), box( '-content' ) ];
				return {
					space: Math.round( text.top - figure.bottom ),
					sides: [
						Math.round( text.left - figure.left ),
						Math.round( text.right - figure.right ),
					],
				};
			} );
		expect( await places(), type ).toEqual( {
			space: 16,
			sides: [ 0, 0 ],
		} );

		if ( type === 'side-by-side' ) {
			continue;
		}
		const height = await content.evaluate( ( node ) => node.offsetHeight );
		await root.locator( '.gslider-before-after-expand' ).click();
		const dialog = root.locator( 'dialog' );
		await expect( dialog ).toBeVisible();
		await expect(
			dialog.locator( '.gslider-before-after-frame' )
		).toBeVisible();
		await expect(
			dialog.locator( '.gslider-before-after-content' )
		).toHaveCount( 0 );
		expect( await places(), type ).toEqual( {
			space: 16,
			sides: [ 0, 0 ],
		} );
		expect( await content.evaluate( ( node ) => node.offsetHeight ) ).toBe(
			height
		);
		await page.keyboard.press( 'Escape' );
		await expect( dialog ).toBeHidden();
	}
	expect( types.sort() ).toEqual( [
		'curve',
		'diagonal',
		'fade',
		'filter',
		'side-by-side',
		'spotlight',
		'switch',
		'three',
		'wipe',
		'wipe',
	] );
} );

test( 'the first part has no space of its own, whichever it is', async ( {
	page,
} ) => {
	const root = await open( page, PLAIN );
	const spaces = await root
		.locator( '.gslider-before-after-content' )
		.evaluate( ( content ) => {
			const parts = [ ...content.children ];
			const space = ( part ) =>
				window.getComputedStyle( part ).marginBlockStart;
			const together = parts.map( space );
			const alone = parts.map( ( part ) => {
				content.replaceChildren( part );
				return space( part );
			} );
			return { together, alone };
		} );
	expect( spaces ).toEqual( {
		together: [ '0px', '8px', '8px', '16px', '16px' ],
		alone: Array( 5 ).fill( '0px' ),
	} );
} );

test( 'a card fits a phone, with its content inside', async ( { page } ) => {
	await page.setViewportSize( { width: 390, height: 800 } );
	const root = await open( page, CARD );
	const places = await root.evaluate( ( wrapper ) => {
		const box = ( name ) => {
			const { left, right } = wrapper
				.querySelector( `.gslider-before-after-${ name }` )
				.getBoundingClientRect();
			return { left, right };
		};
		return {
			case: box( 'case' ),
			parts: [ 'frame', 'title', 'text', 'details', 'button' ].map( box ),
			overflow:
				document.documentElement.scrollWidth -
				document.documentElement.clientWidth,
		};
	} );
	expect( places.overflow ).toBe( 0 );
	expect( places.case.left ).toBeGreaterThanOrEqual( 0 );
	expect( places.case.right ).toBeLessThanOrEqual( 390 );
	for ( const part of places.parts ) {
		expect( part.left ).toBeGreaterThan( places.case.left );
		expect( part.right ).toBeLessThan( places.case.right );
	}
} );

test( 'in a right-to-left element the text starts at the right', async ( {
	page,
} ) => {
	const root = await open( page, CARD );
	const starts = () =>
		root.evaluate( ( wrapper ) => {
			const content = wrapper.querySelector(
				'.gslider-before-after-content'
			);
			const outer = content.getBoundingClientRect();
			return [ 'title', 'button', 'details dt' ].map( ( name ) => {
				const range = document.createRange();
				range.selectNodeContents(
					content.querySelector( `.gslider-before-after-${ name }` )
				);
				const inner = range.getBoundingClientRect();
				return inner.left - outer.left < outer.right - inner.right
					? 'left'
					: 'right';
			} );
		} );
	expect( await starts() ).toEqual( [ 'left', 'left', 'left' ] );
	await root.evaluate( ( wrapper ) => {
		wrapper.parentElement.dir = 'rtl';
	} );
	expect( await starts() ).toEqual( [ 'right', 'right', 'right' ] );
} );

test( 'the button shows its own focus ring in a theme with a rule for every link', async ( {
	page,
	browserName,
} ) => {
	const root = await open( page, PLAIN );
	await page.addStyleTag( {
		content:
			'a:focus-visible { outline: 1px dotted red; box-shadow: none; }',
	} );
	await root.locator( 'input[type="range"]' ).focus();
	await tab( page, browserName );
	const button = root.locator( '.gslider-before-after-button' );
	await expect( button ).toBeFocused();
	await expect( button ).toHaveCSS( 'outline-style', 'solid' );
	await expect( button ).toHaveCSS( 'outline-width', '2px' );
	await expect( button ).not.toHaveCSS( 'box-shadow', 'none' );
} );

/* The content beside the comparison: `contentLayout` is `split`. */

const [ NORMAL, REVERSED, COLUMN ] = [ 0, 1, 2 ];

const openSplit = async ( page, width, slug = 'before-after-split' ) => {
	await page.setViewportSize( { width, height: 900 } );
	await page.goto( `/${ slug }/` );
	return ( index ) =>
		page.locator( '.gslider-before-after-wrapper' ).nth( index );
};

/**
 * Where the content is, seen from the comparison.
 *
 * @param {Object} root Locator of the wrapper.
 * @return {Promise<string>} `left`, `right`, `above` or `below`.
 */
const placeOfContent = ( root ) =>
	root.evaluate( ( wrapper ) => {
		const [ figure, content ] = [
			'figure',
			'.gslider-before-after-content',
		]
			.map( ( name ) => wrapper.querySelector( name ) )
			.map( ( element ) => element.getBoundingClientRect() );
		if ( content.left >= figure.right ) {
			return 'right';
		}
		if ( content.right <= figure.left ) {
			return 'left';
		}
		return content.top >= figure.bottom ? 'below' : 'above';
	} );

test( 'split: the two stand beside each other where the case has room', async ( {
	page,
} ) => {
	const root = await openSplit( page, 1280 );
	expect( await placeOfContent( root( NORMAL ) ) ).toBe( 'right' );
	expect( await placeOfContent( root( REVERSED ) ) ).toBe( 'left' );
	expect( await placeOfContent( root( COLUMN ) ) ).toBe( 'below' );

	const { frame, wrapper } = await root( NORMAL ).evaluate( ( element ) => ( {
		frame: element.querySelector( 'figure' ).getBoundingClientRect().width,
		wrapper: element.getBoundingClientRect().width,
	} ) );
	expect( frame ).toBeCloseTo( ( wrapper - 40 ) / 2, 0 );
} );

test( 'split: with every type the content stands beside, and stays there while the comparison is large', async ( {
	page,
} ) => {
	const root = await openSplit( page, 1280 );
	const count = await page.locator( '.gslider-before-after-wrapper' ).count();
	expect( count ).toBe( COLUMN + 1 + 8 );
	for ( let index = COLUMN + 1; index < count; index++ ) {
		const type = await root( index ).getAttribute( 'class' );
		expect( await placeOfContent( root( index ) ), type ).toBe( 'right' );
		const content = root( index ).locator(
			'.gslider-before-after-content'
		);
		await content.scrollIntoViewIfNeeded();
		if ( type.includes( 'is-type-side-by-side' ) ) {
			continue;
		}
		const size = () =>
			root( index )
				.locator( '.gslider-before-after-case' )
				.evaluate( ( element ) => {
					const { width, height } = element.getBoundingClientRect();
					return [ width, height ].map( Math.round );
				} );
		const before = await size();
		await root( index ).locator( '.gslider-before-after-expand' ).click();
		const dialog = root( index ).locator( 'dialog' );
		await expect(
			dialog.locator( '.gslider-before-after-frame' )
		).toBeVisible();
		const { width } = await dialog
			.locator( '.gslider-before-after-frame' )
			.boundingBox();
		expect( width, type ).toBeGreaterThan( before[ 0 ] / 2 );
		await expect(
			dialog.locator( '.gslider-before-after-content' )
		).toHaveCount( 0 );
		expect( await placeOfContent( root( index ) ), type ).toBe( 'right' );
		expect( await size(), type ).toEqual( before );
		await page.keyboard.press( 'Escape' );
		await expect( dialog ).toBeHidden();
	}
} );

test( 'split: on a phone they stand in the order of the markup', async ( {
	page,
} ) => {
	const root = await openSplit( page, 390 );
	expect( await placeOfContent( root( NORMAL ) ) ).toBe( 'below' );
	expect( await placeOfContent( root( REVERSED ) ) ).toBe( 'above' );
	expect( await placeOfContent( root( COLUMN ) ) ).toBe( 'below' );
	expect(
		await page.evaluate(
			() =>
				document.documentElement.scrollWidth -
				document.documentElement.clientWidth
		)
	).toBe( 0 );
} );

test( 'split: with the content first, Tab reaches the button before the range input', async ( {
	page,
	browserName,
} ) => {
	const root = await openSplit( page, 1280 );
	const parts = ( index ) => [
		root( index ).locator( 'input[type="range"]' ),
		root( index ).locator( '.gslider-before-after-button' ),
	];
	const [ range, button ] = parts( NORMAL );
	await range.focus();
	await tab( page, browserName );
	await expect( button ).toBeFocused();
	const [ lateRange, firstButton ] = parts( REVERSED );
	await tab( page, browserName );
	await expect( firstButton ).toBeFocused();
	await tab( page, browserName );
	await expect( lateRange ).toBeFocused();
} );

test( 'split: in a right-to-left element the comparison is on the right', async ( {
	page,
} ) => {
	const root = await openSplit( page, 1280 );
	await root( NORMAL ).evaluate( ( wrapper ) => {
		wrapper.parentElement.dir = 'rtl';
	} );
	expect( await placeOfContent( root( NORMAL ) ) ).toBe( 'left' );
	expect( await placeOfContent( root( REVERSED ) ) ).toBe( 'right' );
} );

/** The page of the preset Case with Split. The last one has only a title. */
const PRESET_SPLIT = 'before-after-preset-case-split';
const TITLE_ONLY = 3;

for ( const [ width, titleSize ] of [
	[ 1280, '36px' ],
	[ 390, '28px' ],
] ) {
	test( `Case with Split: the texts, the figures and the button have their look at ${ width } px`, async ( {
		page,
	} ) => {
		const isPhone = width === 390;
		const root = await openSplit( page, width, PRESET_SPLIT );
		expect( await placeOfContent( root( NORMAL ) ) ).toBe(
			isPhone ? 'below' : 'right'
		);
		expect( await placeOfContent( root( REVERSED ) ) ).toBe(
			isPhone ? 'above' : 'left'
		);
		expect( await placeOfContent( root( COLUMN ) ) ).toBe( 'below' );

		const part = ( index, name ) =>
			root( index ).locator( `.gslider-before-after-${ name }` );
		const box = ( index, name ) => part( index, name ).boundingBox();
		await expect( part( NORMAL, 'title' ) ).toHaveCSS(
			'font-size',
			titleSize
		);

		// The value stands above its label, and the two details in one row.
		const details = part( NORMAL, 'details' );
		const [ firstLabel, secondLabel ] = await details.locator( 'dt' ).all();
		const [ firstValue, secondValue ] = await details.locator( 'dd' ).all();
		await expect( firstLabel ).toHaveCSS( 'font-size', '13px' );
		await expect( firstValue ).toHaveCSS( 'font-size', '24px' );
		const value = await firstValue.boundingBox();
		const label = await firstLabel.boundingBox();
		expect( value.y + value.height ).toBeLessThanOrEqual( label.y + 1 );
		expect( ( await secondValue.boundingBox() ).y ).toBeCloseTo(
			value.y,
			0
		);
		expect( ( await secondLabel.boundingBox() ).x ).toBeGreaterThan(
			label.x + label.width
		);

		const content = await box( NORMAL, 'content' );
		const button = await box( NORMAL, 'button' );
		expect( button.height ).toBeCloseTo( 46, 0 );
		if ( isPhone ) {
			expect( button.width ).toBeCloseTo( content.width, 0 );
		} else {
			expect( content.width ).toBeLessThanOrEqual( 520 );
			expect( button.width ).toBeLessThan( content.width / 2 );
			// The comparison keeps its edge with the content first.
			const wrapper = await root( REVERSED ).boundingBox();
			const frame = await box( REVERSED, 'frame' );
			expect( frame.x + frame.width ).toBeCloseTo(
				wrapper.x + wrapper.width,
				0
			);
		}

		// Under each other the space is 24px, and a missing part leaves none.
		const frame = await box( TITLE_ONLY, 'frame' );
		const only = await box( TITLE_ONLY, 'content' );
		const title = await box( TITLE_ONLY, 'title' );
		expect( only.y - frame.y - frame.height ).toBeCloseTo( 24, 0 );
		expect( title.y ).toBeCloseTo( only.y, 0 );
		expect( title.height ).toBeCloseTo( only.height, 0 );
	} );
}

test( 'Case with Split: Tab follows the order for the eye, and right to left turns the sides and the arrow', async ( {
	page,
	browserName,
} ) => {
	const root = await openSplit( page, 1280, PRESET_SPLIT );
	await root( NORMAL ).locator( 'input[type="range"]' ).focus();
	for ( const [ index, name ] of [
		[ NORMAL, '.gslider-before-after-button' ],
		[ REVERSED, '.gslider-before-after-button' ],
		[ REVERSED, 'input[type="range"]' ],
	] ) {
		await tab( page, browserName );
		await expect( root( index ).locator( name ) ).toBeFocused();
	}

	const arrow = () =>
		root( NORMAL )
			.locator( '.gslider-before-after-button' )
			.evaluate(
				( button ) => window.getComputedStyle( button, '::after' ).scale
			);
	expect( await arrow() ).toBe( 'none' );
	await page.evaluate( () => {
		document.documentElement.dir = 'rtl';
	} );
	expect( await arrow() ).toMatch( /^-1/ );
	expect( await placeOfContent( root( NORMAL ) ) ).toBe( 'left' );
	expect( await placeOfContent( root( REVERSED ) ) ).toBe( 'right' );
} );

for ( const width of [ 1280, 390 ] ) {
	test( `split: it has the width of a Stack, a float and a row at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/before-after-split-places/' );
		const widths = await page
			.locator( '.gslider-before-after-wrapper' )
			.evaluateAll( ( wrappers ) =>
				wrappers.map( ( wrapper ) =>
					Math.round( wrapper.getBoundingClientRect().width )
				)
			);
		const column = await page
			.locator( '.entry-content' )
			.evaluate( ( element ) =>
				Math.round(
					element.querySelector( 'p' ).parentElement.clientWidth
				)
			);
		// Alone in a wide Row it fills the Row, and not only its first column.
		const alone = widths.pop();
		const wide = await page
			.locator( '.gslider-before-after-wrapper' )
			.last()
			.evaluate( ( wrapper ) => wrapper.parentElement.clientWidth );
		expect( alone ).toBe( wide );
		expect( wide > 760 ).toBe( width === 1280 );
		const [ high, withMargins ] = widths.splice( -2 );
		const row = widths.pop();
		expect( widths ).toEqual( Array( 5 ).fill( column ) );
		expect( high ).toBe( column );
		expect( withMargins ).toBe( column - 60 );
		expect( row ).toBeGreaterThan( column / 2 );
		expect( row ).toBeLessThan( column );
	} );
}

for ( const [ width, gap ] of [
	[ 1280, 40 ],
	[ 820, 32 ],
	[ 390, 24 ],
] ) {
	test( `split: in a Stack it is as high as its content at ${ width } px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/before-after-split-places/' );
		const blocks = await page
			.locator( '.is-vertical > .gslider-before-after-wrapper' )
			.evaluateAll( ( wrappers ) =>
				wrappers.map( ( wrapper ) => {
					const [ figure, content ] = [
						'figure',
						'.gslider-before-after-content',
					].map( ( name ) =>
						wrapper.querySelector( name ).getBoundingClientRect()
					);
					const block = wrapper.getBoundingClientRect();
					return {
						below: Math.round( block.bottom - content.bottom ),
						gap: Math.round( content.top - figure.bottom ),
					};
				} )
			);
		expect( blocks ).toEqual( Array( 6 ).fill( { below: 0, gap } ) );
	} );
}

test( 'split: a theme that centers the parts of a block does not make it narrower', async ( {
	page,
} ) => {
	const root = await openSplit( page, 1280 );
	await page.addStyleTag( {
		content:
			'body .gslider-before-after-wrapper > .gslider-before-after-case { margin-inline: auto; }',
	} );
	const [ block, inner ] = await root( NORMAL ).evaluate( ( wrapper ) =>
		[ wrapper, wrapper.firstElementChild ].map(
			( element ) => element.getBoundingClientRect().width
		)
	);
	expect( inner ).toBe( block );
} );

/* The content over the picture: `contentLayout` is `hero`. */

const [ ACROSS, UP_DOWN, TOP_END, IN_STACK ] = [ 0, 1, 2, 3 ];
/** Each other type, with the button that opens it large. */
const OTHERS = [ 4, 5, 6, 7, 8, 9 ];
const [ FULL, LARGE_HANDLE, DETAILS_ALONE ] = [ 10, 11, 12 ];
/** With the settings of the Styles tab: across, and up and down. */
const STYLED = [ 13, 14 ];
/** The same settings, with one line for each part. */
const LARGE_TEXT = 15;
const WIDTHS = [ 1280, 820, 390, 320 ];

const openHero = async ( page, width, index ) => {
	await page.setViewportSize( { width, height: 1000 } );
	await page.goto( '/before-after-hero/' );
	const root = page.locator( '.gslider-before-after-wrapper' ).nth( index );
	await root.scrollIntoViewIfNeeded();
	return root;
};

const range = ( root ) => root.locator( 'input[type="range"]' );
const content = ( root ) => root.locator( '.gslider-before-after-content' );

/**
 * The smallest space between the box and the handle with its focus ring, on the
 * whole way of the divider.
 *
 * @param {Object} root Locator of the wrapper.
 * @return {Promise<number>} Space in px, below 0 where the two meet.
 */
const smallestSpace = ( root ) =>
	root.evaluate( async ( wrapper ) => {
		const find = ( name ) =>
			wrapper.querySelector( `.gslider-before-after-${ name }` );
		find( 'frame' ).style.transition = 'none';
		const input = find( 'range' );
		const spaces = [];
		for ( let value = 0; value <= 100; value += 10 ) {
			input.value = value;
			input.dispatchEvent( new Event( 'input', { bubbles: true } ) );
			await new Promise( window.requestAnimationFrame );
			const box = find( 'content' ).getBoundingClientRect();
			const handle = find( 'handle' ).getBoundingClientRect();
			spaces.push(
				Math.max(
					box.left - handle.right,
					handle.left - box.right,
					box.top - handle.bottom,
					handle.top - box.bottom
				)
			);
		}
		return Math.min( ...spaces ) - 6;
	} );

/**
 * The parts of the box with words that do not show: outside of the part, of the
 * box or of the stage.
 *
 * @param {Object} root Locator of the wrapper.
 * @return {Promise<string[]>} Their classes.
 */
const cutParts = ( root ) =>
	content( root ).evaluate( ( box ) => {
		const around = [ box, box.parentElement ];
		return [ ...box.children ]
			.filter( ( part ) => part.offsetHeight )
			.filter( ( part ) => {
				const words = document.createRange();
				words.selectNodeContents( part );
				const lines = [ ...words.getClientRects() ];
				return [ part, ...around ].some( ( one ) => {
					const { top, right, bottom, left } =
						one.getBoundingClientRect();
					// The tails of a tight line reach out of its part.
					return lines.some(
						( line ) =>
							line.top < top - 6 ||
							line.bottom > bottom + 6 ||
							line.left < left - 1 ||
							line.right > right + 1
					);
				} );
			} )
			.map( ( { className } ) => className );
	} );

for ( const width of WIDTHS ) {
	test( `hero: the handle never meets the box at ${ width } px`, async ( {
		page,
	} ) => {
		for ( const index of [
			ACROSS,
			UP_DOWN,
			TOP_END,
			...OTHERS,
			FULL,
			LARGE_HANDLE,
		] ) {
			const root = await openHero( page, width, index );
			expect( await smallestSpace( root ) ).toBeGreaterThanOrEqual( 0 );
		}
	} );

	test( `hero: the button and the text are whole in the box at ${ width } px`, async ( {
		page,
	} ) => {
		for ( const index of [ ACROSS, UP_DOWN, TOP_END, ...OTHERS ] ) {
			const root = await openHero( page, width, index );
			const isInside = await content( root ).evaluate( ( box ) => {
				const { top, bottom } = box.getBoundingClientRect();
				return [ ...box.children ]
					.map( ( part ) => part.getBoundingClientRect() )
					.filter( ( { height } ) => height )
					.every(
						( part ) => part.top >= top && part.bottom <= bottom
					);
			} );
			expect( isInside ).toBe( true );
		}
	} );
}

for ( const width of WIDTHS ) {
	test( `hero: the labels, the button for the large view and the box keep apart at ${ width } px`, async ( {
		page,
	} ) => {
		for ( const index of [ ...OTHERS, LARGE_HANDLE ] ) {
			const root = await openHero( page, width, index );
			await expect(
				root.locator( '.gslider-before-after-expand' )
			).toBeVisible();
			const meeting = await root.evaluate( ( wrapper ) => {
				const names = [
					'expand',
					'content',
					'label.is-before',
					'label.is-after',
				];
				const boxes = names.map( ( name ) =>
					wrapper
						.querySelector( `.gslider-before-after-${ name }` )
						.getBoundingClientRect()
				);
				return names.flatMap( ( name, first ) =>
					names.slice( first + 1 ).flatMap( ( other, offset ) => {
						const [ a, b ] = [
							boxes[ first ],
							boxes[ first + 1 + offset ],
						];
						return a.left < b.right &&
							b.left < a.right &&
							a.top < b.bottom &&
							b.top < a.bottom
							? [ `${ name } and ${ other }` ]
							: [];
					} )
				);
			} );
			expect( meeting, String( index ) ).toEqual( [] );
			// A label without room stands outside the picture.
			const outside = await root.evaluate( ( wrapper ) => {
				const frame = wrapper
					.querySelector( '.gslider-before-after-frame' )
					.getBoundingClientRect();
				return [ 'before', 'after' ].filter( ( side ) => {
					const label = wrapper
						.querySelector(
							`.gslider-before-after-label.is-${ side }`
						)
						.getBoundingClientRect();
					return (
						label.left < frame.left ||
						label.right > frame.right ||
						label.width < 50
					);
				} );
			} );
			expect( outside, String( index ) ).toEqual( [] );
		}
	} );

	test( `hero: no text is cut at ${ width } px, however long and wide it is`, async ( {
		page,
	} ) => {
		for ( const index of [ ACROSS, UP_DOWN, TOP_END, 4, FULL ] ) {
			const root = await openHero( page, width, index );
			expect( await cutParts( root ), String( index ) ).toEqual( [] );
			// Three times the text, with the spacing of WCAG 1.4.12.
			await page.addStyleTag( {
				content:
					'main * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
			} );
			await content( root )
				.locator( '.gslider-before-after-text' )
				.evaluate( ( text ) => {
					text.textContent = `${ text.textContent } `.repeat( 3 );
				} );
			expect( await cutParts( root ), String( index ) ).toEqual( [] );
			expect( await smallestSpace( root ) ).toBeGreaterThanOrEqual( 0 );
		}
	} );
}

test( 'hero: a text of one line is whole also with larger fonts', async ( {
	page,
} ) => {
	const root = await openHero( page, 1280, LARGE_TEXT );
	const text = content( root ).locator( '.gslider-before-after-text' );
	await expect( text ).toHaveCSS( 'font-size', '20px' );
	const lines = await text.evaluate(
		( element ) =>
			element.clientHeight /
			parseFloat( window.getComputedStyle( element ).lineHeight )
	);
	expect( lines ).toBeCloseTo( 1, 1 );
	expect( await smallestSpace( root ) ).toBeGreaterThanOrEqual( 0 );
} );

test( 'hero: a case with details alone has the picture alone', async ( {
	page,
} ) => {
	const root = await openHero( page, 1280, DETAILS_ALONE );
	await expect( root.locator( '.gslider-before-after-frame' ) ).toBeVisible();
	await expect( content( root ) ).toHaveCount( 0 );
	await expect( root.locator( '.gslider-before-after-stage' ) ).toHaveCount(
		0
	);
} );

test( 'hero: on a phone the handle is on a seam that leans or bends', async ( {
	page,
} ) => {
	for ( const index of OTHERS.slice( 0, 3 ) ) {
		const root = await openHero( page, 390, index );
		for ( const isRight of [ false, true ] ) {
			const distance = await root.evaluate( ( wrapper, rtl ) => {
				wrapper.parentElement.dir = rtl ? 'rtl' : 'ltr';
				const find = ( name ) =>
					wrapper.querySelector( `.gslider-before-after-${ name }` );
				const handle = find( 'handle' ).getBoundingClientRect();
				const frame = find( 'frame' ).getBoundingClientRect();
				const middle = ( handle.left + handle.right ) / 2;
				const y = ( handle.top + handle.bottom ) / 2;
				// A place outside the cut of an image does not hit it.
				const isBefore = ( x ) =>
					document
						.elementsFromPoint( x, y )
						.includes( find( 'image.is-before' ) );
				const start = isBefore( frame.left + 2 );
				let x = frame.left + 2;
				while ( x < frame.right && isBefore( x ) === start ) {
					x++;
				}
				return Math.abs( x - middle );
			}, isRight );
			expect( distance, `${ index } ${ isRight }` ).toBeLessThan( 3 );
		}
	}
} );

test( 'hero: the comparison opens large without the text, which stays in its place', async ( {
	page,
} ) => {
	for ( const width of [ 1280, 390 ] ) {
		for ( const index of OTHERS ) {
			const root = await openHero( page, width, index );
			// Before the press, which would scroll the page to it.
			await root
				.locator( '.gslider-before-after-expand' )
				.scrollIntoViewIfNeeded();
			const placeOfText = async () => {
				const box = await content( root ).boundingBox();
				return Object.values( box );
			};
			const before = await placeOfText();
			const expectSamePlace = async () =>
				( await placeOfText() ).forEach( ( value, side ) =>
					expect( value ).toBeCloseTo( before[ side ], 0 )
				);
			await root.locator( '.gslider-before-after-expand' ).click();
			const dialog = root.locator( 'dialog' );
			await expect( dialog ).toBeVisible();
			await expect(
				dialog.locator( '.gslider-before-after-content' )
			).toHaveCount( 0 );
			await expectSamePlace();
			// The whole picture, without the smallest height of the page.
			const [ frame, ratio ] = await dialog
				.locator( '.gslider-before-after-image.is-after' )
				.evaluate( ( image ) => {
					const box = image.parentElement.getBoundingClientRect();
					return [
						box.width / box.height,
						image.naturalWidth / image.naturalHeight,
					];
				} );
			expect( frame, String( index ) ).toBeCloseTo( ratio, 1 );
			const box = await dialog.boundingBox();
			expect( box.width ).toBeLessThanOrEqual( width );
			expect( box.height ).toBeLessThanOrEqual( 1000 );
			await page.keyboard.press( 'Escape' );
			await expect( dialog ).toBeHidden();
			await expect(
				root.locator(
					'.gslider-before-after-stage > .gslider-before-after-frame'
				)
			).toHaveCount( 1 );
			await expectSamePlace();
		}
	}
} );

test( 'hero: a press on the text leaves the divider, one beside the box moves it', async ( {
	page,
} ) => {
	const root = await openHero( page, 1280, ACROSS );
	await content( root ).locator( '.gslider-before-after-title' ).click();
	await expect( range( root ) ).toHaveValue( '50' );
	const box = await content( root ).boundingBox();
	await page.mouse.click( box.x + box.width + 60, box.y + box.height / 2 );
	await expect( range( root ) ).not.toHaveValue( '50' );
	await content( root ).locator( '.gslider-before-after-button' ).click();
	await expect( page ).toHaveURL( /\/ready\// );
} );

test( 'hero: on a phone the text is over the picture, or under it with a divider that goes up and down', async ( {
	page,
} ) => {
	const isOver = async ( index ) => {
		const root = await openHero( page, 390, index );
		return root.evaluate( ( wrapper ) => {
			const [ frame, box ] = [ 'frame', 'content' ].map( ( name ) =>
				wrapper
					.querySelector( `.gslider-before-after-${ name }` )
					.getBoundingClientRect()
			);
			return box.top >= frame.top && box.bottom <= frame.bottom + 1;
		} );
	};
	expect( await isOver( ACROSS ) ).toBe( true );
	expect( await isOver( TOP_END ) ).toBe( true );
	expect( await isOver( UP_DOWN ) ).toBe( false );
} );

for ( const width of [ 1280, 390 ] ) {
	test( `hero: white text can be read on a white picture at ${ width } px`, async ( {
		page,
	} ) => {
		const root = await openHero( page, width, ACROSS );
		const { layer, colors } = await content( root ).evaluate( ( box ) => ( {
			layer: window.getComputedStyle( box, '::before' ).backgroundColor,
			colors: [ 'title', 'text' ].map(
				( name ) =>
					window.getComputedStyle(
						box.querySelector( `.gslider-before-after-${ name }` )
					).color
			),
		} ) );
		expect( colors ).toEqual( [
			'rgb(255, 255, 255)',
			'rgb(255, 255, 255)',
		] );
		// Black with this alpha on white is a gray.
		const [ red, green, blue, alpha ] = layer
			.match( /[\d.]+/g )
			.map( Number );
		expect( [ red, green, blue ] ).toEqual( [ 0, 0, 0 ] );
		const gray = ( ( 1 - alpha + 0.055 ) / 1.055 ) ** 2.4;
		expect( 1.05 / ( gray + 0.05 ) ).toBeGreaterThanOrEqual( 4.5 );
	} );
}

test( 'hero: in a right-to-left element the box is in the lower right corner', async ( {
	page,
} ) => {
	const root = await openHero( page, 1280, ACROSS );
	const side = () =>
		root.evaluate( ( wrapper ) => {
			const [ stage, box ] = [ 'stage', 'content' ].map( ( name ) =>
				wrapper
					.querySelector( `.gslider-before-after-${ name }` )
					.getBoundingClientRect()
			);
			return [
				Math.round( box.left - stage.left ),
				Math.round( stage.right - box.right ),
				Math.round( stage.bottom - box.bottom ),
			].map( ( space ) => space === 0 );
		} );
	expect( await side() ).toEqual( [ true, false, true ] );
	await root.evaluate( ( wrapper ) => {
		wrapper.parentElement.dir = 'rtl';
	} );
	expect( await side() ).toEqual( [ false, true, true ] );
} );

test( 'hero: in a Stack it is as wide as the Stack', async ( { page } ) => {
	const width = async ( index ) => {
		const root = await openHero( page, 1280, index );
		return ( await root.boundingBox() ).width;
	};
	expect( await width( IN_STACK ) ).toBeCloseTo( await width( ACROSS ), 0 );
} );

for ( const [ width, size, side ] of [
	[ 1280, '26px', 'center' ],
	[ 820, '26px', 'center' ],
	[ 390, '22px', 'right' ],
] ) {
	test( `hero: the look of the author wins over the white and the sizes at ${ width } px`, async ( {
		page,
	} ) => {
		for ( const index of STYLED ) {
			const root = await openHero( page, width, index );
			const css = ( name, property, value ) =>
				expect(
					root.locator( `.gslider-before-after-${ name }` )
				).toHaveCSS( property, value );
			await css( 'title', 'color', 'rgb(122, 31, 92)' );
			await css( 'title', 'font-size', size );
			await css( 'text', 'color', 'rgb(90, 61, 30)' );
			await css( 'text a', 'color', 'rgb(90, 61, 30)' );
			await css( 'button', 'color', 'rgb(17, 17, 17)' );
			await css( 'button', 'background-color', 'rgb(255, 209, 102)' );
			await css( 'button', 'padding', '5px 30px' );
			// The words of the title and the button, from the sides of the box.
			const spaces = await content( root ).evaluate( ( box ) => {
				const words = document.createRange();
				words.selectNodeContents(
					box.querySelector( '.gslider-before-after-title' )
				);
				const outer = box.getBoundingClientRect();
				const { paddingLeft, paddingRight } =
					window.getComputedStyle( box );
				return [
					words,
					box.querySelector( '.gslider-before-after-button' ),
				].map( ( part ) => {
					const inner = part.getBoundingClientRect();
					return {
						left:
							inner.left - outer.left - parseFloat( paddingLeft ),
						right:
							outer.right -
							inner.right -
							parseFloat( paddingRight ),
					};
				} );
			} );
			for ( const { left, right } of spaces ) {
				expect( left ).toBeGreaterThan( 5 );
				expect(
					Math.abs( side === 'right' ? right : left - right )
				).toBeLessThan( 1.5 );
			}
		}
	} );
}

test( 'hero: below the picture a text without a color has the one of the page', async ( {
	page,
} ) => {
	const root = await openHero( page, 390, STYLED[ 1 ] );
	const [ eyebrow, around ] = await root.evaluate( ( wrapper ) =>
		[
			wrapper.querySelector( '.gslider-before-after-eyebrow' ),
			wrapper,
		].map( ( part ) => window.getComputedStyle( part ).color )
	);
	expect( eyebrow ).toBe( around );
	expect( eyebrow ).not.toBe( 'rgb(255, 255, 255)' );
} );

/* The look of the case: the settings of the Styles tab. */

const openStyled = async ( page, width = 1280 ) => {
	await page.setViewportSize( { width, height: 900 } );
	await page.goto( '/before-after-case-styled/' );
	const root = page.locator( '.gslider-before-after-wrapper' );
	return ( name ) => root.locator( `.gslider-before-after-${ name }` );
};

test( 'look: colors and fonts are on their part, over the ones of the theme', async ( {
	page,
} ) => {
	const part = await openStyled( page );
	const css = async ( name, property, value ) =>
		expect( part( name ) ).toHaveCSS( property, value );
	await css( 'case', 'background-color', 'rgb(253, 241, 231)' );
	await css( 'title', 'color', 'rgb(122, 31, 92)' );
	await css( 'title', 'font-family', 'Georgia, serif' );
	await css( 'text', 'color', 'rgb(90, 61, 30)' );
	for ( const name of [ 'details dt', 'details dd' ] ) {
		const first = part( name ).first();
		await expect( first ).toHaveCSS( 'color', 'rgb(11, 90, 80)' );
		await expect( first ).toHaveCSS( 'font-size', '18px' );
	}
} );

for ( const [ width, padding, size ] of [
	[ 1280, '40px 30px 20px 10px', '40px' ],
	[ 820, '40px 30px 20px 10px', '40px' ],
	[ 390, '12px', '28px' ],
] ) {
	test( `look: the padding of the card and the size of the title at ${ width } px`, async ( {
		page,
	} ) => {
		const part = await openStyled( page, width );
		await expect( part( 'case' ) ).toHaveCSS( 'padding', padding );
		await expect( part( 'title' ) ).toHaveCSS( 'font-size', size );
		expect(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth -
					document.documentElement.clientWidth
			)
		).toBe( 0 );
	} );
}

test( 'look: the button has its colors for the mouse and for the keyboard, and keeps its ring', async ( {
	page,
} ) => {
	const part = await openStyled( page );
	const button = part( 'button' );
	const hasColors = async ( color, background ) => {
		await expect( button ).toHaveCSS( 'color', color );
		await expect( button ).toHaveCSS( 'background-color', background );
	};
	await hasColors( 'rgb(255, 255, 255)', 'rgb(122, 31, 92)' );
	await expect( button ).toHaveCSS( 'padding', '14px 28px' );
	await button.hover();
	await hasColors( 'rgb(17, 17, 17)', 'rgb(255, 209, 102)' );
	await page.mouse.move( 0, 0 );
	await hasColors( 'rgb(255, 255, 255)', 'rgb(122, 31, 92)' );

	// Tab leaves out links in Safari, as its users can choose.
	await page.keyboard.press( 'Tab' );
	await button.focus();
	await hasColors( 'rgb(17, 17, 17)', 'rgb(255, 209, 102)' );
	await expect( button ).toHaveCSS( 'outline-style', 'solid' );
	await expect( button ).toHaveCSS( 'outline-color', 'rgb(255, 255, 255)' );
	await expect( button ).toHaveCSS( 'outline-width', '2px' );
	await expect( button ).toHaveCSS( 'box-shadow', /rgb\(17, 28, 45\).*6px/ );
} );

test( 'look: without an alignment the text starts where the language does', async ( {
	page,
} ) => {
	const part = await openStyled( page );
	const sides = () =>
		part( 'title' ).evaluate( ( title ) => {
			const words = document.createRange();
			words.selectNodeContents( title );
			const [ outer, inner ] = [ title, words ].map( ( node ) =>
				node.getBoundingClientRect()
			);
			return {
				left: Math.abs( inner.left - outer.left ) < 1,
				right: Math.abs( inner.right - outer.right ) < 1,
			};
		} );
	expect( await sides() ).toEqual( { left: true, right: false } );
	await part( 'case' ).evaluate( ( element ) => {
		element.parentElement.parentElement.dir = 'rtl';
	} );
	expect( await sides() ).toEqual( { left: false, right: true } );
} );
