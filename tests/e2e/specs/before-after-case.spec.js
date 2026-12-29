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

const openSplit = async ( page, width ) => {
	await page.setViewportSize( { width, height: 900 } );
	await page.goto( '/before-after-split/' );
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
