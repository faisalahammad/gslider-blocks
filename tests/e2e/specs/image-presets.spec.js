/**
 * Image Slider presets in places of a page that are not as wide as the window.
 * The pages come from tests/e2e/site/pages.mjs.
 */
const { test, expect, Slider } = require( '../slider' );

const PRESETS = [ 'unfold', 'next-up', 'coverflow', 'orbit' ];

const open = async ( page, slug, preset ) => {
	await page.goto( `/${ slug }/` );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( `.is-preset-${ preset }` );
	slider.track = slider.root.locator( '.swiper' ).first();
	return slider.ready();
};

/**
 * Words of the active caption that are cut off, or that lie on the number.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {string[]} The words, with what is wrong.
 */
const lostWords = ( root ) => {
	const caption = root.querySelector(
		'.swiper-slide-active .gslider-image-slider-caption'
	);
	const text = document
		.createTreeWalker( caption, window.NodeFilter.SHOW_TEXT )
		.nextNode();
	const number = root
		.querySelector( '.swiper-pagination-fraction' )
		?.getBoundingClientRect();
	const lost = [];
	for ( const { 0: word, index } of text.data.matchAll( /\S+/g ) ) {
		const range = document.createRange();
		range.setStart( text, index );
		range.setEnd( text, index + word.length );
		for ( const box of range.getClientRects() ) {
			for ( let el = caption; el !== root; el = el.parentElement ) {
				const { overflowX, overflowY } = window.getComputedStyle( el );
				const edge = el.getBoundingClientRect();
				if (
					( overflowX !== 'visible' &&
						( box.left < edge.left - 1 ||
							box.right > edge.right + 1 ) ) ||
					// The box of a line is higher than its letters.
					( overflowY !== 'visible' &&
						( box.top < edge.top - 4 ||
							box.bottom > edge.bottom + 4 ) )
				) {
					lost.push( `${ word } is cut` );
				}
			}
			if (
				number?.width &&
				box.left < number.right &&
				box.right > number.left &&
				box.top < number.bottom &&
				box.bottom > number.top
			) {
				lost.push( `${ word } is under the number` );
			}
		}
	}
	return lost;
};

for ( const preset of PRESETS ) {
	test( `${ preset }: whole captions in a narrow column`, async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-presets-narrow', preset );
		for ( const index of [ 0, 1, 2 ] ) {
			await slider.track.evaluate( ( { swiper }, to ) => {
				if ( swiper.params.loop ) {
					swiper.slideToLoop( to, 0 );
				} else {
					swiper.slideTo( to, 0 );
				}
			}, index );
			await slider.settle();
			expect( await slider.root.evaluate( lostWords ) ).toEqual( [] );
		}
	} );
}

test( 'thumbnails: no word is broken in a narrow column', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-presets-narrow', 'thumbnails' );
	const caption = slider.root.locator( '.gslider-image-slider-caption' );
	const broken = await caption.first().evaluate( ( { firstChild } ) =>
		[ ...firstChild.data.matchAll( /\S+/g ) ]
			.filter( ( { index, 0: word } ) => {
				const range = document.createRange();
				range.setStart( firstChild, index );
				range.setEnd( firstChild, index + word.length );
				return range.getClientRects().length > 1;
			} )
			.map( ( [ word ] ) => word )
	);
	expect( broken ).toEqual( [] );
	// The arrows stand below the text.
	const [ box, arrow ] = await Promise.all( [
		caption.first().evaluate( ( { firstChild } ) => {
			const range = document.createRange();
			range.selectNodeContents( firstChild );
			return range.getBoundingClientRect().bottom;
		} ),
		slider.root
			.locator( '.swiper-button-next' )
			.evaluate( ( next ) => next.getBoundingClientRect().top ),
	] );
	expect( arrow ).toBeGreaterThanOrEqual( box );
} );

test( 'next-up: the number is not on the next picture in a narrow column', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-presets-narrow', 'next-up' );
	const number = await slider.root
		.locator( '.swiper-pagination' )
		.boundingBox();
	const next = await slider.root
		.locator( '.swiper-slide-next' )
		.boundingBox();
	expect( number.x + number.width ).toBeLessThan( next.x );
	expect( number.width ).toBeGreaterThan( number.height );
} );

/**
 * Where the pictures of a ring stand, from the left to the right.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} The front one, those that are seen and those a key reaches.
 */
const ringOf = ( root ) => {
	const { swiper } = root.querySelector( '.swiper' );
	const middle = root.getBoundingClientRect();
	const slides = swiper.slides.map( ( slide ) => {
		const box = slide
			.querySelector( '.gslider-image-item' )
			.getBoundingClientRect();
		return {
			slide,
			width: box.width,
			height: box.height,
			off: box.x + box.width / 2 - middle.x - middle.width / 2,
			opacity: Number( window.getComputedStyle( slide ).opacity ),
		};
	} );
	const front = slides.find( ( { slide } ) =>
		slide.classList.contains( 'swiper-slide-active' )
	);
	const seen = slides.filter( ( { opacity } ) => opacity > 0 );
	return {
		number: swiper.realIndex % 10,
		centered: Math.abs( front.off ) < 2,
		largest: slides.every( ( { width } ) => width <= front.width + 1 ),
		left: seen.filter( ( { off } ) => off < -2 ).length,
		right: seen.filter( ( { off } ) => off > 2 ).length,
		faint: seen.some( ( { opacity } ) => opacity < 0.5 ),
		hidden: slides.filter(
			( { slide } ) => slide.getAttribute( 'aria-hidden' ) === 'true'
		).length,
		slides: slides.length,
		titles: slides.filter(
			( { slide } ) =>
				window.getComputedStyle(
					slide.querySelector( '.gslider-image-slider-caption' )
				).opacity === '1'
		).length,
	};
};

for ( const width of [ 1280, 390 ] ) {
	test( `orbit: a full ring that turns with 3, 10 and 30 pictures, ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( '/image-ring/' );
		for ( const index of [ 0, 1, 2 ] ) {
			const slider = new Slider( page, 'image-slider' );
			slider.root = page.locator( '.is-preset-orbit' ).nth( index );
			slider.track = slider.root.locator( '.swiper' ).first();
			await slider.ready();
			await slider.root.scrollIntoViewIfNeeded();
			const looks = async ( number ) => {
				await slider.settle();
				await expect
					.poll( () => slider.root.evaluate( ringOf ) )
					.toMatchObject( {
						number,
						centered: true,
						largest: true,
						faint: true,
						titles: 1,
					} );
				const ring = await slider.root.evaluate( ringOf );
				expect( ring.left ).toBeGreaterThan( 2 );
				expect( ring.right ).toBeGreaterThan( 2 );
				// Only the front one can be reached.
				expect( ring.slides - ring.hidden ).toBe( 1 );
			};
			await looks( 0 );
			const next = slider.root.locator( '.swiper-button-next' );
			await next.click();
			await looks( 1 );
			await next.click();
			await looks( 2 );
			const previous = slider.root.locator( '.swiper-button-prev' );
			for ( const number of [ 1, 0 ] ) {
				await previous.click();
				await looks( number );
			}
		}
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			)
		).toBeLessThanOrEqual( 0 );
	} );
}

test( 'orbit: the button with the focus is on the front picture', async ( {
	page,
	browserName,
} ) => {
	// Safari goes to links with the Option key only.
	const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
	await page.goto( '/image-ring/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.is-preset-orbit' ).nth( 3 );
	slider.track = slider.root.locator( '.swiper' ).first();
	await slider.ready();
	await slider.root.locator( '.gslider-play-pause' ).focus();
	const front = slider.root.locator( '.swiper-slide-active' );
	for ( let index = 0; index < 10; index++ ) {
		await page.keyboard.press( tab );
		await expect( front ).toHaveAttribute(
			'data-swiper-slide-index',
			String( index )
		);
		await expect(
			front.locator( '.gslider-image-slider-button:focus' )
		).toHaveCount( 1 );
		await expect(
			front.locator( '.gslider-image-slider-caption' )
		).toHaveCSS( 'opacity', '1' );
	}
} );

test( 'orbit: the whole button of a slide can be pressed', async ( {
	page,
} ) => {
	const slider = await open( page, 'image-ring-buttons', 'orbit' );
	await slider.root
		.locator( '.gslider-image-slider-button' )
		.first()
		.scrollIntoViewIfNeeded();
	const reached = await slider.root
		.locator( '.swiper-slide-active .gslider-image-slider-button' )
		.evaluate( ( button ) => {
			const { x, y, width, height } = button.getBoundingClientRect();
			return [ 0.1, 0.5, 0.9 ].map( ( part ) =>
				button.contains(
					document.elementFromPoint(
						x + width * part,
						y + height / 2
					)
				)
			);
		} );
	expect( reached ).toEqual( [ true, true, true ] );
	const next = slider.root.locator( '.swiper-button-next' );
	await next.click( { trial: true } );
} );

test( 'orbit: the front picture can be read after a full turn', async ( {
	page,
} ) => {
	await page.goto( '/image-ring/' );
	const root = page.locator( '.is-preset-orbit' ).nth( 1 );
	await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
	const front = root.locator( '.swiper-slide-active' );
	for ( const [ button, step ] of [
		[ '.swiper-button-next', 1 ],
		[ '.swiper-button-prev', -1 ],
	] ) {
		for ( let index = 1; index <= 11; index++ ) {
			await root.locator( button ).click();
			const at = step > 0 ? index : 11 - index;
			await expect( front ).toHaveAttribute(
				'data-swiper-slide-index',
				String( at % 10 )
			);
			// The others are hidden when the ring stands still.
			await expect(
				root.locator( '.swiper-slide:not([aria-hidden])' )
			).toHaveAttribute( 'data-swiper-slide-index', String( at % 10 ) );
		}
	}
} );

test( 'orbit: large arrows stay beside the title on a small phone', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 320, height: 800 } );
	await page.goto( '/image-ring/' );
	const root = page.locator( '.is-preset-orbit' ).nth( 4 );
	await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
	const [ previous, title, next ] = await Promise.all(
		[
			'.swiper-button-prev',
			'.swiper-slide-active .gslider-image-slider-caption',
			'.swiper-button-next',
		].map( ( selector ) => root.locator( selector ).boundingBox() )
	);
	expect( previous.x ).toBeGreaterThanOrEqual( 0 );
	expect( previous.x + previous.width ).toBeLessThanOrEqual( title.x + 1 );
	expect( title.x + title.width ).toBeLessThanOrEqual( next.x + 1 );
	expect( next.x + next.width ).toBeLessThanOrEqual( 320 );
} );

test( 'orbit: nothing turns with reduced motion', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/image-ring/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.is-preset-orbit' ).nth( 1 );
	slider.track = slider.root.locator( '.swiper' ).first();
	await slider.ready();
	await slider.root.locator( '.swiper-button-next' ).click();
	const ring = await slider.root.evaluate( ringOf );
	expect( [ ring.number, ring.centered ] ).toEqual( [ 1, true ] );
} );

test( 'filmstrip: a long title ends in the slider on a phone', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 390, height: 900 } );
	// A picture that is wider than the slider.
	await page.route( '**/*.svg', ( route ) =>
		route.fulfill( {
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="900"/>',
		} )
	);
	const slider = await open(
		page,
		'image-filmstrip-long-caption',
		'filmstrip'
	);
	const [ picture, caption, track ] = await Promise.all(
		[
			slider.root.locator( '.gslider-image-item' ).first(),
			slider.root.locator( '.gslider-image-slider-caption' ).first(),
			slider.track,
		].map( ( element ) => element.boundingBox() )
	);
	expect( picture.width ).toBeGreaterThan( track.width );
	expect( caption.width ).toBeGreaterThan( track.width / 2 );
	expect( caption.x + caption.width ).toBeLessThanOrEqual(
		track.x + track.width + 1
	);
} );

for ( const width of [ 390, 820 ] ) {
	test( `texts and pictures of an unusual size, ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		// One picture three times as high as wide.
		await page.route( '**/product-4.svg', ( route ) =>
			route.fulfill( {
				contentType: 'image/svg+xml',
				body: '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="1500"/>',
			} )
		);
		const hero = await open( page, 'image-odd-content', 'hero' );
		// Goes to a slide, and reads which part of its text is outside its box.
		const outside = async ( slider, index, box ) => {
			await slider.track.evaluate(
				( { swiper }, to ) => swiper.slideTo( to, 0 ),
				index
			);
			return slider.root.evaluate( ( root, selector ) => {
				const slide = root.querySelector( '.swiper-slide-active' );
				const range = document.createRange();
				range.selectNodeContents(
					slide.querySelector( '.gslider-image-slider-caption' )
				);
				const text = range.getBoundingClientRect();
				const edge = slide
					.querySelector( selector )
					.getBoundingClientRect();
				return {
					top: Math.max( 0, Math.round( edge.top - text.top ) ),
					bottom: Math.max(
						0,
						Math.round( text.bottom - edge.bottom )
					),
					end: Math.max( 0, Math.round( text.right - edge.right ) ),
				};
			}, box );
		};
		const picture = '.gslider-image-slider-content-wrapper';
		const inside = { top: 0, bottom: 0, end: 0 };
		expect( await outside( hero, 1, picture ) ).toEqual( inside );
		expect( await outside( hero, 2, picture ) ).toEqual( inside );

		const unfold = await open( page, 'image-odd-content', 'unfold' );
		// It begins at the top, and the rest can be scrolled to.
		expect( ( await outside( unfold, 1, picture ) ).top ).toBe( 0 );
		await expect(
			unfold.root.locator(
				'.swiper-slide-active .gslider-image-slider-caption'
			)
		).toHaveCSS( 'overflow-y', 'auto' );

		const framed = await open( page, 'image-odd-content', 'framed' );
		expect(
			( await outside( framed, 2, '.gslider-image-slider-caption' ) ).end
		).toBe( 0 );

		const arches = await open( page, 'image-odd-content', 'arches' );
		const heights = await arches.track
			.locator( '.gslider-image-item' )
			.evaluateAll( ( items ) => items.map( ( el ) => el.offsetHeight ) );
		expect( new Set( heights ).size ).toBe( 1 );
	} );
}

test( 'gallery-grid: no room is kept for arrows that are not there', async ( {
	page,
} ) => {
	await page.goto( '/image-grid-one-page/' );
	const roomBelow = ( index ) =>
		page
			.locator( '.is-preset-gallery-grid' )
			.nth( index )
			.evaluate(
				( root ) =>
					root.getBoundingClientRect().bottom -
					root.querySelector( '.swiper' ).getBoundingClientRect()
						.bottom
			);
	await new Slider( page, 'image-slider' ).ready();
	await expect.poll( () => roomBelow( 0 ) ).toBeLessThan( 1 );
	await expect( page.locator( '.swiper-button-next' ).last() ).toBeVisible();
	expect( await roomBelow( 1 ) ).toBeGreaterThan( 60 );

	// Two columns on a phone: eight pictures are two pages.
	await page.setViewportSize( { width: 390, height: 900 } );
	await expect( page.locator( '.swiper-button-next' ).first() ).toBeVisible();
	expect( await roomBelow( 0 ) ).toBeGreaterThan( 50 );
} );

/** What a classic theme does to every button, also in a colored group. */
const THEME_BUTTONS = `
	button:not(:hover):not(:active):not(.has-text-color),
	.has-background button:not(:hover):not(:active):not(.has-text-color) {
		background-color: rgb(1, 2, 3);
		color: rgb(209, 228, 221);
	}
	button:hover { background-color: rgb(1, 2, 3); color: rgb(209, 228, 221); }
	button { padding: 15px 30px; border: 3px solid; }
	* { transition: none !important; }
`;

/**
 * Color, background, padding and border of an element.
 *
 * @param {Object} locator Locator of the element.
 * @return {Promise<string[]>} Computed values.
 */
const lookOf = ( locator ) =>
	locator.evaluate( ( element ) => {
		const style = window.getComputedStyle( element );
		return [
			style.color,
			style.backgroundColor,
			style.padding,
			style.borderInlineWidth,
		];
	} );

test( 'the names and the pause button do not look like the buttons of a theme', async ( {
	page,
} ) => {
	const looks = async () => {
		const result = {};
		for ( const [ index, name ] of [ 'inherited', 'chosen' ].entries() ) {
			const names = page
				.locator( '.has-names' )
				.nth( index )
				.locator( '.swiper-pagination-bullet' );
			for ( const place of [ 0, 1 ] ) {
				await page.mouse.move( 0, 0 );
				result[ `${ name } ${ place }` ] = await lookOf(
					names.nth( place )
				);
				await names.nth( place ).focus();
				result[ `${ name } ${ place } focus` ] = await lookOf(
					names.nth( place )
				);
				await names.nth( place ).hover();
				result[ `${ name } ${ place } hover` ] = await lookOf(
					names.nth( place )
				);
			}
		}
		for ( const [ name, root ] of Object.entries( {
			hero: '.is-preset-hero',
			panorama: '.is-preset-panorama',
			plain: '.gslider-image-slider-wrapper:not( [class*="is-preset-"] )',
		} ) ) {
			const button = page.locator( `${ root } .gslider-play-pause` );
			await page.mouse.move( 0, 0 );
			result[ name ] = await lookOf( button );
			await button.hover();
			result[ `${ name } hover` ] = await lookOf( button );
		}
		return result;
	};
	await page.goto( '/image-in-colored-group/' );
	await new Slider( page, 'image-slider' ).ready();
	await page.addStyleTag( {
		content: '* { transition: none !important; }',
	} );
	const before = await looks();
	expect( before[ 'inherited 0' ][ 0 ] ).toBe( 'rgb(40, 48, 61)' );
	expect( before[ 'chosen 0' ][ 0 ] ).toBe( 'rgb(170, 0, 0)' );
	expect( before[ 'chosen 1 hover' ][ 0 ] ).toBe( 'rgb(0, 0, 204)' );
	expect( before.panorama.slice( 0, 2 ) ).toEqual( [
		'rgb(22, 24, 29)',
		'rgb(255, 255, 255)',
	] );
	expect( before.plain.slice( 0, 2 ) ).toEqual( [
		'rgb(255, 255, 255)',
		'rgba(17, 28, 45, 0.75)',
	] );

	await page.addStyleTag( { content: THEME_BUTTONS } );
	expect( await looks() ).toEqual( before );
} );

test( 'panorama: the curve cuts off neither the button nor a text', async ( {
	page,
} ) => {
	await page.goto( '/image-in-colored-group/' );
	await new Slider( page, 'image-slider' ).ready();
	const slider = page.locator( '.is-preset-panorama' );
	const found = () =>
		slider.evaluate( ( wrapper ) => {
			wrapper.scrollIntoView( { block: 'center', behavior: 'instant' } );
			const row = wrapper
				.querySelector( '.swiper' )
				.getBoundingClientRect();
			const middle = row.left + row.width / 2;
			const at = ( x, y ) => {
				const element = document.elementFromPoint( x, y );
				return (
					[ 'gslider-play-pause', 'swiper-slide' ].find( ( name ) =>
						element?.closest( `.${ name }` )
					) ?? 'nothing'
				);
			};
			const button = wrapper
				.querySelector( '.gslider-play-pause' )
				.getBoundingClientRect();
			const y = button.top + button.height / 2;
			const caption = document.createElement( 'div' );
			caption.className = 'gslider-image-slider-caption';
			caption.style.cssText = 'display: block; position: absolute;';
			wrapper
				.querySelector( '.gslider-image-slider-content-wrapper' )
				.append( caption );
			const textEnd = caption.getBoundingClientRect().bottom;
			caption.remove();
			return {
				button: [ button.left + 3, middle, button.right - 3 ].map(
					( x ) => at( x, y )
				),
				beside: at( button.right + 4, y ),
				top: at( middle, row.top + 4 ),
				middle: at( row.left + 20, row.top + row.height / 2 ),
				textAboveCurve: textEnd <= row.top + row.height * 0.811,
			};
		} );
	for ( const width of [ 1280, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		await expect.poll( found ).toEqual( {
			button: Array( 3 ).fill( 'gslider-play-pause' ),
			beside: 'nothing',
			top: 'nothing',
			middle: 'swiper-slide',
			textAboveCurve: true,
		} );
	}
} );

/**
 * Rules of themes for buttons and links under the pointer, in focus and after a
 * click, in a file that loads after those of the block.
 */
const THEME_STATES = `
	button:hover, button:focus, button:active {
		color: #fff;
		box-shadow: 0 15px 25px -7px rgba(0, 0, 0, 0.5);
	}
	[type="button"]:hover, [type="button"]:focus { color: #fff; }
	[tabindex]:not([tabindex="-1"]):not([contenteditable]):focus:not(:focus-visible) {
		box-shadow: none;
		outline: none;
	}
	.wp-block-group.has-background a {
		box-shadow: inset 0 -1px 0 #0f0f0f;
		text-decoration: underline;
	}
	.has-background a:hover {
		box-shadow: 0 3px 0 #000;
		text-decoration: none;
	}
`;

test( 'the controls stay as they are under the pointer and after a click', async ( {
	page,
} ) => {
	const look = ( locator ) =>
		locator.evaluate( ( element ) => {
			const style = window.getComputedStyle( element );
			return [ style.color, style.boxShadow, style.textDecorationLine ];
		} );
	const looksWith = async ( content ) => {
		await page.goto( '/image-theme-states/' );
		await new Slider( page, 'image-slider' ).ready();
		await page.addStyleTag( {
			content: `* { transition: none !important; } ${ content }`,
		} );
		const result = {};
		const pause = page.locator(
			'.gslider-image-slider-wrapper:not( [class*="is-preset-"], .has-names ) .gslider-play-pause'
		);
		const states = async ( name, control ) => {
			await control.hover();
			result[ `${ name } hover` ] = await look( control );
			await page.mouse.down();
			result[ `${ name } pressed` ] = await look( control );
			await page.mouse.up();
			result[ `${ name } clicked, hover` ] = await look( control );
			await page.mouse.move( 0, 0 );
			result[ `${ name } clicked` ] = await look( control );
		};
		await states( 'pause', pause );
		for ( const [ index, name ] of [ 'inherited', 'chosen' ].entries() ) {
			await states(
				`name, ${ name }`,
				page
					.locator( '.has-names' )
					.nth( index )
					.locator( '.swiper-pagination-bullet' )
					.nth( 1 )
			);
		}
		for ( const [ name, index ] of [
			[ 'orbit', 0 ],
			[ 'framed', 0 ],
			[ 'orbit', 1 ],
			[ 'next-up', 0 ],
		] ) {
			await states(
				`arrow, ${ name } ${ index }`,
				page
					.locator( `.is-preset-${ name }` )
					.nth( index )
					.locator( '.swiper-button-next' )
			);
		}
		const button = page
			.locator(
				'.is-preset-hero .swiper-slide-active .gslider-image-slider-button'
			)
			.first();
		result[ 'hero button' ] = await look( button );
		await button.hover();
		result[ 'hero button hover' ] = await look( button );
		// The ring of the keyboard, which is a shadow too.
		await page.keyboard.press( 'Tab' );
		await pause.focus();
		result[ 'pause ring' ] = await look( pause );
		return result;
	};
	const before = await looksWith( '' );
	expect( before[ 'name, chosen hover' ][ 0 ] ).toBe( 'rgb(0, 0, 204)' );
	expect( before[ 'pause ring' ][ 1 ] ).toContain( '0px 0px 0px 4px' );
	for ( const name of [ 'orbit', 'framed', 'next-up' ] ) {
		expect( before[ `arrow, ${ name } 0 clicked` ][ 1 ] ).toContain(
			'inset'
		);
	}
	expect( before[ 'arrow, orbit 1 clicked' ][ 1 ] ).toBe(
		'rgb(204, 0, 0) 0px 4px 12px 0px'
	);
	expect( before[ 'hero button' ][ 2 ] ).toBe( 'underline' );

	expect( await looksWith( THEME_STATES ) ).toEqual( before );
} );

for ( const dir of [ 'ltr', 'rtl' ] ) {
	test( `coverflow: the line fills from the start of the row, ${ dir }`, async ( {
		page,
	} ) => {
		if ( dir === 'rtl' ) {
			// As WordPress prints a page in such a language.
			await page.route( '**/image-presets-narrow/', async ( route ) => {
				const response = await route.fetch();
				await route.fulfill( {
					response,
					body: ( await response.text() )
						.replace( '<html ', '<html dir="rtl" ' )
						.replace(
							/\/image-slider\/([\w-]+)\.css/g,
							'/image-slider/$1-rtl.css'
						),
				} );
			} );
		}
		const slider = await open( page, 'image-presets-narrow', 'coverflow' );
		await expect( slider.root ).toHaveCSS( 'direction', dir );
		// The room of the line before and after its filled part.
		const room = () =>
			slider.root
				.locator( '.swiper-pagination-progressbar' )
				.evaluate( ( line, isRtl ) => {
					const all = line.getBoundingClientRect();
					const fill = line.firstElementChild.getBoundingClientRect();
					const sides = [
						fill.left - all.left,
						all.right - fill.right,
					];
					return isRtl ? sides.reverse() : sides;
				}, dir === 'rtl' );
		await expect
			.poll( async () => ( await room() )[ 1 ] )
			.toBeGreaterThan( 20 );
		expect( Math.abs( ( await room() )[ 0 ] ) ).toBeLessThan( 1 );
	} );
}

for ( const width of [ 1280, 390 ] ) {
	test( `thumbnails: the arrows stand on the bar of a short text, ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const slider = await open(
			page,
			'image-thumbnails-long-caption',
			'thumbnails'
		);
		const { bar, arrow } = await slider.root.evaluate( ( root ) => {
			const box = ( selector ) => {
				const { top, bottom } = root
					.querySelector( selector )
					.getBoundingClientRect();
				return { top, bottom };
			};
			return {
				bar: box(
					'.swiper-slide-active .gslider-image-slider-caption'
				),
				arrow: box( '.swiper-button-next' ),
			};
		} );
		expect( arrow.top ).toBeGreaterThan( bar.top );
		expect( arrow.bottom ).toBeLessThan( bar.bottom );
	} );
}

test.describe( 'a long caption on a touch screen', () => {
	test.use( { viewport: { width: 390, height: 844 }, hasTouch: true } );

	test( 'gallery-grid: two lines, and the picture stays in sight', async ( {
		page,
		browserName,
	} ) => {
		test.skip(
			browserName === 'firefox',
			'Firefox has no touch screen without a hover here.'
		);
		const slider = await open(
			page,
			'image-long-captions',
			'gallery-grid'
		);
		const caption = slider.root
			.locator( '.swiper-slide-active .gslider-image-slider-caption' )
			.first();
		await expect( caption ).toHaveCSS( 'opacity', '1' );
		const part = await caption.evaluate( ( box ) => {
			const picture = box.parentElement.getBoundingClientRect().height;
			const { paddingTop, paddingBottom, lineHeight } =
				window.getComputedStyle( box );
			const strip = window.getComputedStyle( box, '::after' );
			return {
				lines:
					( box.clientHeight -
						parseFloat( paddingTop ) -
						parseFloat( paddingBottom ) ) /
					parseFloat( lineHeight ),
				ofPicture: box.offsetHeight / picture,
				// What hides the third line.
				strip: strip.paddingBottom === paddingBottom,
				sameColor:
					strip.backgroundColor ===
					window.getComputedStyle( box ).backgroundColor,
			};
		} );
		expect( part.lines ).toBeCloseTo( 2, 0 );
		expect( part.ofPicture ).toBeLessThan( 0.5 );
		expect( part ).toMatchObject( { strip: true, sameColor: true } );
	} );

	test( 'next-up: the text fades out and can be scrolled to its end', async ( {
		page,
	} ) => {
		const slider = await open( page, 'image-long-captions', 'next-up' );
		const caption = slider.root.locator(
			'.swiper-slide-active .gslider-image-slider-caption'
		);
		await expect( caption ).toHaveCSS( 'mask-image', /linear-gradient/ );
		const room = await caption.evaluate( ( box ) => {
			box.scrollTop = box.scrollHeight;
			const range = document.createRange();
			range.selectNodeContents( box );
			return (
				box.getBoundingClientRect().bottom -
				range.getBoundingClientRect().bottom
			);
		} );
		expect( room ).toBeGreaterThan( 48 );
	} );
} );

/**
 * What a visitor sees of the layout Chapters.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} Places, relative to the slider, and the parts of the lines.
 */
const chapters = ( root ) => {
	const frame = root.getBoundingClientRect();
	const box = ( element ) => {
		const { left, right, top, bottom } = element.getBoundingClientRect();
		return {
			left: left - frame.left,
			right: right - frame.left,
			top: top - frame.top,
			bottom: bottom - frame.top,
		};
	};
	const names = [ ...root.querySelectorAll( '.swiper-pagination-bullet' ) ];
	const range = document.createRange();
	range.selectNodeContents(
		root.querySelector(
			'.swiper-slide-active .gslider-image-slider-caption'
		)
	);
	return {
		width: frame.width,
		height: frame.height,
		list: box( root.querySelector( '.swiper-pagination' ) ),
		headline: box( range ),
		controls: [ '.gslider-play-pause', '.swiper-button-next' ].map(
			( selector ) => box( root.querySelector( selector ) )
		),
		done: names.map( ( name ) =>
			parseFloat(
				window
					.getComputedStyle( name, '::after' )
					.backgroundSize.split( ' ' )[ 0 ]
			)
		),
		active: names.findIndex( ( name ) =>
			name.classList.contains( 'swiper-pagination-bullet-active' )
		),
	};
};

const meet = ( a, b ) =>
	a.left < b.right &&
	a.right > b.left &&
	a.top < b.bottom &&
	a.bottom > b.top;

/**
 * Whether everything of the layout Notch has its place.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} True for each part that is where it belongs.
 */
const notch = ( root ) => {
	const box = ( selector ) =>
		root.querySelector( selector ).getBoundingClientRect();
	const read = ( name ) =>
		parseFloat(
			root
				.querySelector( '.swiper' )
				.style.getPropertyValue( `--gslider-notch-${ name }` )
		);
	const frame = box( '.swiper-slide-active .gslider-image-item' );
	const text = box( '.swiper-slide-active .gslider-image-slider-caption' );
	const button = box( '.gslider-play-pause' );
	const next = box( '.swiper-button-next' );
	return {
		text:
			text.height <= read( 'text' ) &&
			Math.abs( frame.bottom - 40 - text.bottom ) < 2 &&
			text.left >= frame.left &&
			text.right < frame.right - 50,
		controls:
			Math.abs( next.right - frame.right ) < 2 &&
			Math.abs( next.top - frame.top ) < 2 &&
			button.right < frame.right - read( 'nav' ),
		// The text leaves a part of the picture above it.
		picture: text.top > frame.top + next.height + 30,
	};
};

const openHero = async ( page, index ) => {
	await page.goto( '/image-hero-layouts/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.is-preset-hero' ).nth( index );
	slider.track = slider.root.locator( '.swiper' ).first();
	return slider.ready();
};

test( 'hero, chapters: a name goes to its slide, and its line fills with the time', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { root } = await openHero( page, 0 );
	await root.locator( '.swiper-pagination-bullet' ).nth( 2 ).click();
	await expect
		.poll( async () => ( await root.evaluate( chapters ) ).active )
		.toBe( 2 );
	await expect
		.poll( () =>
			root.evaluate( ( element ) => {
				const picture = element.querySelector( '.swiper-slide-active' );
				return Math.round(
					picture.getBoundingClientRect().left -
						element.getBoundingClientRect().left
				);
			} )
		)
		.toBe( 0 );
	// The pointer on the slider can hold the autoplay.
	await page.mouse.move( 0, 0 );
	const { done } = await root.evaluate( chapters );
	expect( done.slice( 0, 2 ) ).toEqual( [ 100, 100 ] );
	expect( done.slice( 3 ) ).toEqual( [ 0, 0, 0 ] );
	await expect
		.poll( async () => ( await root.evaluate( chapters ) ).done[ 2 ] )
		.toBeGreaterThan( done[ 2 ] );
} );

for ( const [ name, width, index ] of [
	[ 'computer', 1280, 0 ],
	[ 'phone', 390, 0 ],
	[ 'narrow column', 1280, 1 ],
] ) {
	test( `hero, chapters: headline, names and controls have their own place, ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { root } = await openHero( page, index );
		const places = await root.evaluate( chapters );
		expect( places.width ).toBeGreaterThan( 300 );
		const parts = [ places.headline, places.list, ...places.controls ];
		parts.forEach( ( part, at ) => {
			expect( part.left ).toBeGreaterThanOrEqual( 0 );
			expect( part.right ).toBeLessThanOrEqual( places.width );
			expect( part.top ).toBeGreaterThanOrEqual( 0 );
			expect( part.bottom ).toBeLessThanOrEqual( places.height );
			parts
				.slice( at + 1 )
				.forEach( ( other ) =>
					expect( meet( part, other ) ).toBe( false )
				);
		} );
	} );
}

test( 'hero, chapters: a slide without a caption shows its number alone', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { root } = await openHero( page, 3 );
	const names = root.locator( '.swiper-pagination-bullet' );
	const widths = await names.evaluateAll( ( buttons ) =>
		buttons.map(
			( button ) =>
				button.querySelector( 'span' ).getBoundingClientRect().width
		)
	);
	expect( widths[ 0 ] ).toBeGreaterThan( 20 );
	expect( Math.max( ...widths.slice( 1 ) ) ).toBeLessThanOrEqual( 1 );
	// Its description is still read out.
	await expect( names.nth( 1 ) ).toHaveAccessibleName( /\S{2,}/ );
} );

for ( const [ name, width, index ] of [
	[ 'computer', 1280, 4 ],
	[ 'phone', 390, 4 ],
	[ 'narrow column', 1280, 2 ],
] ) {
	test( `hero, notch: the text and the controls stand in the corners, ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { root } = await openHero( page, index );
		await expect( root ).toHaveClass( /has-layout-notch/ );
		expect( await root.evaluate( lostWords ) ).toEqual( [] );
		await expect
			.poll( () => root.evaluate( notch ) )
			.toEqual( { text: true, controls: true, picture: true } );
	} );
}

test( 'hero, notch: the next picture rises in its frame, and the text changes in its place', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const slider = await openHero( page, 4 );
	const { root } = slider;
	const look = () =>
		root.evaluate( ( element ) => {
			const { slides, activeIndex } =
				element.querySelector( '.swiper' ).swiper;
			const top = ( node ) =>
				Math.round( node.getBoundingClientRect().top );
			const active = slides[ activeIndex ];
			const frame = active.querySelector( '.gslider-image-item' );
			return {
				text: active.querySelector( '.gslider-image-slider-caption' )
					.textContent,
				isInFrame: top( frame.firstElementChild ) === top( frame ),
				// The frames never move, and only one text shows.
				frames: new Set( Array.from( slides, top ) ).size,
				texts: Array.from( slides ).filter(
					( slide ) =>
						window.getComputedStyle(
							slide.querySelector(
								'.gslider-image-slider-caption'
							)
						).opacity !== '0'
				).length,
			};
		} );
	await root.locator( '.gslider-play-pause' ).click();
	await expect
		.poll( look )
		.toMatchObject( { isInFrame: true, frames: 1, texts: 1 } );
	const { text } = await look();
	await root.locator( '.swiper-button-next' ).click();
	await expect
		.poll( look )
		.toMatchObject( { isInFrame: true, frames: 1, texts: 1 } );
	expect( ( await look() ).text ).not.toBe( text );

	// Every press takes it one further, and not the first one alone.
	const at = () =>
		root.evaluate(
			( element ) => element.querySelector( '.swiper' ).swiper.realIndex
		);
	await expect.poll( at ).toBe( 1 );
	for ( const [ button, index ] of [
		[ 'next', 2 ],
		[ 'next', 3 ],
		[ 'prev', 2 ],
	] ) {
		// A loop takes no press while it moves.
		await expect
			.poll( () =>
				root.evaluate(
					( element ) =>
						element.querySelector( '.swiper' ).swiper.animating
				)
			)
			.toBe( false );
		await root.locator( `.swiper-button-${ button }` ).click();
		await expect.poll( at ).toBe( index );
	}
} );

/**
 * What shows of the pictures of the layout Slices.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} The pictures in view, the tops of the panels of each, and faults.
 */
const slices = ( root ) => {
	const track = root.querySelector( ':scope > .swiper' );
	const frame = track.getBoundingClientRect();
	const faults = [];
	const shown = Array.from( track.swiper.slides ).filter(
		( slide ) => window.getComputedStyle( slide ).visibility !== 'hidden'
	);
	const tops = shown.map( ( slide ) => {
		const box = slide.getBoundingClientRect();
		if ( Math.abs( box.left - frame.left ) > 1 ) {
			faults.push( 'a slide is not in its place' );
		}
		return ( slide.style.clipPath.match( /M[^Z]*Z/g ) ?? [] ).map(
			( part ) => Number( part.match( /-?[\d.]+/g )[ 1 ] )
		);
	} );
	const text = track.swiper.slides[ track.swiper.activeIndex ].querySelector(
		'.gslider-image-slider-caption'
	);
	const words = document.createRange();
	words.selectNodeContents( text );
	const wide =
		text.closest( '.gslider-image-slider-caption' ).getBoundingClientRect()
			.width / frame.width;
	if ( wide > 0.57 ) {
		faults.push( 'the text is wider than its panel' );
	}
	const button = track
		.querySelector( '.swiper-button-next' )
		.getBoundingClientRect();
	if ( words.getBoundingClientRect().right > button.left ) {
		faults.push( 'the text runs under the buttons' );
	}
	return {
		pictures: shown.map( ( slide ) => slide.querySelector( 'img' ).alt ),
		tops,
		faults,
	};
};

const openSlices = async ( page, index ) => {
	await page.goto( '/image-hero-slices/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.has-layout-slices' ).nth( index );
	slider.track = slider.root.locator( '.swiper' ).first();
	slider.next = slider.root.locator( '.swiper-button-next' );
	slider.prev = slider.root.locator( '.swiper-button-prev' );
	await slider.ready();
	await slider.root.locator( '.gslider-play-pause' ).click();
	// Rests with this picture alone, in all of its panels.
	const rests = async ( number ) => {
		await expect
			.poll( () => slider.root.evaluate( slices ) )
			.toMatchObject( {
				pictures: [ `Image ${ number + 1 }` ],
				faults: [],
			} );
		await slider.settle();
		const { tops } = await slider.root.evaluate( slices );
		expect( tops ).toHaveLength( 1 );
		expect( tops[ 0 ].every( ( top ) => top === 0 ) ).toBe( true );
		return tops[ 0 ].length;
	};
	const swipe = async ( by ) => {
		const box = await slider.track.boundingBox();
		const x = box.x + box.width / 2;
		await page.mouse.move( x, box.y + 200 );
		await page.mouse.down();
		for ( const part of [ 0.25, 0.5, 0.75, 1 ] ) {
			await page.mouse.move( x + by * part, box.y + 200 );
		}
		await page.mouse.up();
	};
	return { slider, rests, swipe };
};

for ( const [ name, width, index, panels ] of [
	[ '1280px', 1280, 0, 4 ],
	[ '820px', 820, 0, 4 ],
	[ '390px', 390, 0, 3 ],
	[ 'narrow column', 1280, 2, 3 ],
] ) {
	test( `hero, slices: one picture over the panels, and the text on the wide one, ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { slider, rests, swipe } = await openSlices( page, index );
		expect( await rests( 0 ) ).toBe( panels );
		await slider.next.click();
		await rests( 1 );
		await slider.prev.click();
		await rests( 0 );
		await slider.prev.click();
		await rests( 5 );
		await swipe( -120 );
		await rests( 0 );
		expect( await slider.root.evaluate( lostWords ) ).toEqual( [] );
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			)
		).toBeLessThanOrEqual( 0 );
	} );
}

test( 'hero, slices: the panels change one after another, and a finger takes them where they are', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openSlices( page, 0 );
	await rests( 0 );
	await slider.root.evaluate( ( root ) =>
		root.querySelector( '.swiper' ).swiper.slideNext( 6000 )
	);
	await page.waitForTimeout( 1500 );
	const before = await slider.root.evaluate( slices );
	expect( before.pictures ).toHaveLength( 2 );
	const coming = before.tops.at( -1 );
	coming
		.slice( 1 )
		.forEach( ( top, index ) =>
			expect( top ).toBeGreaterThan( coming[ index ] )
		);
	const box = await slider.track.boundingBox();
	const x = box.x + box.width / 2;
	await page.mouse.move( x, box.y + 200 );
	await page.mouse.down();
	await page.mouse.move( x - 8, box.y + 200 );
	await page.mouse.move( x - 12, box.y + 200 );
	const taken = await slider.root.evaluate( slices );
	expect( taken.pictures ).toEqual( before.pictures );
	expect( Math.abs( taken.tops.at( -1 )[ 0 ] - coming[ 0 ] ) ).toBeLessThan(
		120
	);
	await page.mouse.up();
	await rests( 1 );
} );

test( 'hero, slices: a short touch does not stop the move', async ( {
	page,
} ) => {
	const { slider, rests } = await openSlices( page, 0 );
	await slider.next.click();
	await page.waitForTimeout( 200 );
	const box = await slider.track.boundingBox();
	await page.mouse.move( box.x + box.width / 2, box.y + 100 );
	await page.mouse.down();
	await page.mouse.up();
	await rests( 1 );
} );

test( 'hero, slices: without a loop it ends at both sides', async ( {
	page,
} ) => {
	const { slider, rests } = await openSlices( page, 1 );
	await rests( 0 );
	await expect( slider.prev ).toHaveClass( /swiper-button-disabled/ );
	// Straight to the last one, not through the others.
	await slider.root.evaluate( ( root ) =>
		root.querySelector( '.swiper' ).swiper.slideTo( 5 )
	);
	await rests( 5 );
	await expect( slider.next ).toHaveClass( /swiper-button-disabled/ );
	await slider.prev.click();
	await rests( 4 );
} );

test( 'hero, slices: nothing moves with reduced motion', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/image-hero-slices/' );
	const root = page.locator( '.has-layout-slices' ).first();
	await expect( root.locator( '.swiper-initialized' ).first() ).toBeVisible();
	await root.locator( '.swiper-button-next' ).click();
	const { pictures, tops } = await root.evaluate( slices );
	expect( pictures ).toEqual( [ 'Image 2' ] );
	expect( tops[ 0 ].every( ( top ) => top === 0 ) ).toBe( true );
} );

test( 'hero, slices: the panels stand before the script runs', async ( {
	browser,
} ) => {
	const context = await browser.newContext( {
		javaScriptEnabled: false,
	} );
	const page = await context.newPage();
	await page.goto( '/image-hero-slices/' );
	const slides = page
		.locator( '.has-layout-slices' )
		.first()
		.locator( '.swiper-slide' );
	await expect( slides.first() ).toBeVisible();
	await expect( slides.nth( 1 ) ).toBeHidden();
	await expect( slides.first() ).toHaveCSS( 'mask-image', /gradient/ );
	await context.close();
} );

/**
 * What shows of the pictures of the layout Lineup, from the left to the right.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} The front one, and the faults of the line.
 */
const lineup = ( root ) => {
	const { swiper } = root.querySelector( '.swiper' );
	const frame = root.querySelector( '.swiper' ).getBoundingClientRect();
	const pictures = Array.from( swiper.slides, ( slide ) => {
		const item = slide.querySelector( '.gslider-image-item' );
		const box = item.getBoundingClientRect();
		const cut = window
			.getComputedStyle( item )
			.clipPath.match( /^inset\(([^)]*?)(?: round .*)?\)$/ )[ 1 ]
			.split( ' ' )
			.map( ( part ) => parseFloat( part ) / 100 );
		const [ top, right = top, bottom = top, left = right ] = cut;
		return {
			slide,
			left: box.left + left * box.width - frame.left,
			right: box.right - right * box.width - frame.left,
			height: ( 1 - top - bottom ) * box.height,
			floor: box.bottom - bottom * box.height,
			whole: box.height,
		};
	} ).sort( ( one, other ) => one.left - other.left );
	const at = pictures.findIndex( ( { slide } ) =>
		slide.classList.contains( 'swiper-slide-active' )
	);
	const front = pictures[ at ];
	const gap = swiper.params.spaceBetween;
	const text = front.slide
		.querySelector( '.gslider-image-slider-caption' )
		.getBoundingClientRect();
	const faults = [];
	const check = ( isRight, fault ) => isRight || faults.push( fault );
	pictures.forEach( ( picture, index ) => {
		const next = pictures[ index + 1 ];
		check( Math.abs( picture.floor - front.floor ) < 1, 'floor' );
		if ( next ) {
			check( Math.abs( next.left - picture.right - gap ) < 1.5, 'gap' );
			check(
				index < at
					? next.height > picture.height - 1
					: next.height < picture.height + 1,
				'heights'
			);
		}
	} );
	check( Math.abs( front.height - front.whole ) < 1, 'front is cut' );
	[ at - 1, at + 1 ].forEach( ( index ) =>
		check(
			! pictures[ index ] ||
				pictures[ index ].height < front.height * 0.9,
			'front is not the highest'
		)
	);
	check(
		front.left >= -1 && front.right <= frame.width + 1,
		'front is outside'
	);
	check( Math.abs( text.left - frame.left - front.left ) < 1.5, 'title' );
	check( text.right <= frame.right + 1, 'title is outside' );
	check(
		pictures.every(
			( { slide } ) =>
				slide === front.slide ||
				window.getComputedStyle(
					slide.querySelector( '.gslider-image-slider-caption' )
				).opacity === '0'
		),
		'more than one title'
	);
	return {
		front: swiper.realIndex,
		image: front.slide.querySelector( 'img' ).alt,
		left: Math.round( front.left ),
		// Pictures that a visitor sees at each side.
		before: pictures.slice( 0, at ).filter( ( { right } ) => right > 1 )
			.length,
		after: pictures
			.slice( at + 1 )
			.filter( ( { left } ) => left < frame.width - 1 ).length,
		// The middle of what shows of each picture, in the window.
		middles: Object.fromEntries(
			pictures
				.filter(
					( { left, right } ) => right > 1 && left < frame.width
				)
				.map( ( { slide, left, right, floor } ) => [
					slide.querySelector( 'img' ).alt,
					[
						frame.left +
							( Math.max( left, 0 ) +
								Math.min( right, frame.width ) ) /
								2,
						floor - 40,
					],
				] )
		),
		faults: [ ...new Set( faults ) ],
	};
};

const openLineup = async ( page, index ) => {
	await page.goto( '/image-lineup/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.has-layout-lineup' ).nth( index );
	slider.track = slider.root.locator( '.swiper' ).first();
	slider.next = slider.root.locator( '.swiper-button-next' );
	slider.prev = slider.root.locator( '.swiper-button-prev' );
	await slider.ready();
	// Rests with the picture of this number in front.
	const rests = async ( front ) => {
		await expect
			.poll( () => slider.root.evaluate( lineup ) )
			.toMatchObject( {
				front,
				image: `Image ${ front + 1 }`,
				faults: [],
			} );
		await slider.settle();
		const line = await slider.root.evaluate( lineup );
		expect( line ).toMatchObject( { front, faults: [] } );
		return line;
	};
	return { slider, rests };
};

for ( const [ name, width, index ] of [
	[ '1280px', 1280, 0 ],
	[ '820px', 820, 0 ],
	[ '390px', 390, 0 ],
	[ 'narrow column', 1280, 3 ],
] ) {
	test( `coverflow, lineup: the pictures stand on one line and the title at the front one, ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { slider, rests } = await openLineup( page, index );
		const { left } = await rests( 0 );
		for ( const front of [ 1, 2, 3 ] ) {
			await slider.next.click();
			const line = await rests( front );
			expect( line.left ).toBe( left );
			expect( line.before ).toBeGreaterThan( 0 );
			expect( line.after ).toBeGreaterThan( 0 );
			await expect(
				slider.root.locator(
					'.swiper-slide-active .gslider-image-slider-caption'
				)
			).toHaveCSS( 'opacity', '1' );
			expect( await slider.root.evaluate( lostWords ) ).toEqual( [] );
		}
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			)
		).toBeLessThanOrEqual( 0 );
	} );
}

test( 'coverflow, lineup: arrows, a press on a picture and a swipe go to the right one', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openLineup( page, 0 );
	await rests( 0 );
	await slider.prev.click();
	await rests( 5 );
	await slider.next.click();
	await rests( 0 );

	const press = async ( number ) => {
		const { middles } = await slider.root.evaluate( lineup );
		await page.mouse.click( ...middles[ `Image ${ number + 1 }` ] );
	};
	await press( 1 );
	await rests( 1 );
	await press( 3 );
	await rests( 3 );
	await press( 2 );
	await rests( 2 );

	const swipe = async ( by ) => {
		const box = await slider.track.boundingBox();
		const x = box.x + box.width / 2;
		const y = box.y + 200;
		await page.mouse.move( x, y );
		await page.mouse.down();
		for ( const part of [ 0.25, 0.5, 0.75, 1 ] ) {
			await page.mouse.move( x + by * part, y );
		}
		await page.mouse.up();
	};
	await swipe( -300 );
	await rests( 3 );
	await swipe( 300 );
	await rests( 2 );
} );

test( 'coverflow, lineup: three pictures fill a loop', async ( { page } ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openLineup( page, 2 );
	for ( const front of [ 0, 1, 2, 0 ] ) {
		const { before, after } = await rests( front );
		expect( before ).toBeGreaterThan( 0 );
		expect( after ).toBeGreaterThan( 0 );
		await slider.next.click();
	}
} );

for ( const [ count, index ] of [
	[ 3, 4 ],
	[ 4, 5 ],
] ) {
	test( `coverflow, lineup: ${ count } pictures that are not repeated stand in their place before the script runs`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 1280, height: 900 } );
		const root = page.locator( '.has-layout-lineup' ).nth( index );
		const script = /\/image-slider\/view\.js/;
		await page.route( script, ( route ) => route.abort() );
		await page.goto( '/image-lineup/' );
		const lefts = [
			( await root.locator( '.swiper-slide' ).first().boundingBox() ).x,
		];
		await page.unroute( script );
		await page.goto( '/image-lineup/' );
		const front = root.locator(
			'.swiper-initialized .swiper-slide-active'
		);
		await expect( front ).toBeVisible();
		lefts.push( ( await front.boundingBox() ).x );
		expect( Math.abs( lefts[ 0 ] - lefts[ 1 ] ) ).toBeLessThan( 4 );
	} );
}

for ( const width of [ 1280, 390 ] ) {
	test( `coverflow, lineup: without a loop the first and the last one come to the front, ${ width }px`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { slider, rests } = await openLineup( page, 1 );
		const first = await rests( 0 );
		expect( first.before ).toBe( 0 );
		await expect( slider.prev ).toHaveClass( /swiper-button-disabled/ );
		for ( const front of [ 1, 2, 3, 4, 5 ] ) {
			await slider.next.click();
			await rests( front );
		}
		const last = await rests( 5 );
		expect( last.after ).toBe( 0 );
		expect( last.left ).toBeGreaterThan( first.left );
		await expect( slider.next ).toHaveClass( /swiper-button-disabled/ );
		await slider.prev.click();
		await rests( 4 );
	} );
}

for ( const [ name, index ] of [
	[ 'with copies', 0 ],
	[ 'without a loop', 1 ],
] ) {
	test( `coverflow, lineup: a finger takes the pictures where they are, ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 1280, height: 900 } );
		const { slider, rests } = await openLineup( page, index );
		await rests( 0 );
		// The second picture on its way to the front.
		const place = () =>
			slider.root.evaluate( ( root ) => {
				const item = root.querySelector(
					'.swiper-slide-active .gslider-image-item'
				);
				const { left } = item.getBoundingClientRect();
				const { visibility } = window.getComputedStyle( item );
				return {
					left,
					visibility,
					alt: item.querySelector( 'img' ).alt,
				};
			} );
		await slider.root.evaluate( ( root ) =>
			root.querySelector( '.swiper' ).swiper.slideNext( 6000 )
		);
		await page.waitForTimeout( 2000 );
		const before = await place();
		expect( before ).toMatchObject( {
			alt: 'Image 2',
			visibility: 'visible',
		} );
		const box = await slider.track.boundingBox();
		const x = box.x + box.width / 2;
		await page.mouse.move( x, box.y + 200 );
		await page.mouse.down();
		await page.mouse.move( x - 8, box.y + 200 );
		await page.mouse.move( x - 12, box.y + 200 );
		const taken = await place();
		expect( taken.alt ).toBe( 'Image 2' );
		// It has far more than this to go.
		expect( Math.abs( taken.left - before.left ) ).toBeLessThan( 90 );
		await page.mouse.up();
		await rests( 1 );
	} );
}

test( 'coverflow, lineup: nothing moves with reduced motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const { slider } = await openLineup( page, 0 );
	await slider.next.click();
	expect( await slider.root.evaluate( lineup ) ).toMatchObject( {
		front: 1,
		faults: [],
	} );
} );

/**
 * What shows of the pictures of the layout Mosaic.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} The front one, and the faults of the wall.
 */
const mosaic = ( root ) => {
	const { swiper } = root.querySelector( '.swiper' );
	const frame = root.querySelector( '.swiper-wrapper' );
	const { left, top, width, height } = frame.getBoundingClientRect();
	const { spaceBetween } = swiper.params;
	const pictures = Array.from( swiper.slides, ( slide ) => {
		const item = slide.querySelector( '.gslider-image-item' );
		const style = window.getComputedStyle( item );
		const box = item.getBoundingClientRect();
		const scale = parseFloat( style.scale ) || 1;
		// Out of sight it can have none.
		const [ , sides = '0px' ] =
			style.clipPath.match( /^inset\(([^)]*?)(?: round .*)?\)$/ ) ?? [];
		const cut = sides
			.split( ' ' )
			.map( ( part ) => parseFloat( part ) * scale );
		const [ above, after = above, below = above, before = after ] = cut;
		return {
			isShown: style.visibility === 'visible',
			left: box.left + before - left,
			right: box.right - after - left,
			top: box.top + above - top,
			bottom: box.bottom - below - top,
		};
	} );
	const front = pictures[ swiper.activeIndex ];
	const seen = pictures.filter( ( { isShown } ) => isShown );
	const faults = [];
	const check = ( isRight, fault ) => isRight || faults.push( fault );
	const isNear = ( one, other ) => Math.abs( one - other ) < 1.5;
	const area = ( one ) => ( one.right - one.left ) * ( one.bottom - one.top );
	seen.forEach( ( one, index ) => {
		check( area( one ) <= area( front ) + 1, 'front is not the largest' );
		seen.slice( index + 1 ).forEach( ( other ) => {
			const away = Math.max(
				other.left - one.right,
				one.left - other.right,
				other.top - one.bottom,
				one.top - other.bottom
			);
			check( away > spaceBetween - 1, 'gap' );
		} );
	} );
	check(
		isNear( Math.min( ...seen.map( ( one ) => one.left ) ), 0 ),
		'start'
	);
	check(
		isNear( Math.max( ...seen.map( ( one ) => one.right ) ), width ),
		'end'
	);
	const texts = Array.from(
		root.querySelectorAll( '.gslider-image-slider-caption' )
	).filter( ( text ) => {
		const { opacity, visibility } = window.getComputedStyle( text );
		return visibility === 'visible' && opacity !== '0';
	} );
	check( texts.length === 1, 'one title' );
	const text = texts[ 0 ]?.getBoundingClientRect();
	check( text && isNear( text.left - left, front.left ), 'title' );
	check(
		! text ||
			seen.every(
				( one ) =>
					text.left - left >= one.right ||
					text.right - left <= one.left ||
					text.top - top + 8 >= one.bottom ||
					text.bottom - top - 8 <= one.top
			),
		'title on a picture'
	);
	check(
		! text || ( text.top >= top - 8 && text.bottom <= top + height + 8 ),
		'title is outside'
	);
	return {
		front: swiper.activeIndex,
		columns: new Set( seen.map( ( one ) => Math.round( one.right ) ) ).size,
		readable: Array.from( swiper.slides ).filter(
			( slide ) => ! slide.hasAttribute( 'data-gslider-behind' )
		).length,
		// The middle of each picture in the window.
		middles: pictures.map( ( one ) => [
			left + ( one.left + one.right ) / 2,
			top + ( one.top + one.bottom ) / 2,
		] ),
		edges: pictures.map( ( one ) => [
			one.left,
			one.top,
			one.right,
			one.bottom,
		] ),
		faults: [ ...new Set( faults ) ],
	};
};

const openMosaic = async ( page, index ) => {
	await page.goto( '/image-mosaic/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.has-layout-mosaic' ).nth( index );
	slider.track = slider.root.locator( '.swiper' ).first();
	slider.next = slider.root.locator( '.swiper-button-next' );
	slider.prev = slider.root.locator( '.swiper-button-prev' );
	await slider.ready();
	// Rests with the picture of this number in front.
	const rests = async ( front ) => {
		await expect( slider.root.locator( '.is-mosaic-moving' ) ).toHaveCount(
			0
		);
		await expect
			.poll( () => slider.root.evaluate( mosaic ) )
			.toMatchObject( { front, readable: 1, faults: [] } );
		return slider.root.evaluate( mosaic );
	};
	return { slider, rests };
};

for ( const [ name, width, index, columns ] of [
	[ '1280px', 1280, 0, 4 ],
	[ '820px', 820, 0, 3 ],
	[ '390px', 390, 0, 2 ],
	[ 'narrow column', 1280, 3, 2 ],
] ) {
	test( `gallery grid, mosaic: the wall is full and the title in its corner, ${ name }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { slider, rests } = await openMosaic( page, index );
		expect( ( await rests( 0 ) ).columns ).toBe( columns );
		await expect( slider.prev ).toHaveClass( /swiper-button-disabled/ );
		for ( const front of [ 1, 2, 3, 4, 5, 6, 7, 8 ] ) {
			await slider.next.click();
			expect( ( await rests( front ) ).columns ).toBe( columns );
			expect( await slider.root.evaluate( lostWords ) ).toEqual( [] );
		}
		await expect( slider.next ).toHaveClass( /swiper-button-disabled/ );
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			)
		).toBeLessThanOrEqual( 0 );
	} );
}

test( 'gallery grid, mosaic: a press on a picture and a swipe go to the right one', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openMosaic( page, 0 );
	let { middles } = await rests( 0 );
	for ( const front of [ 1, 4, 3, 0 ] ) {
		await page.mouse.click( ...middles[ front ] );
		( { middles } = await rests( front ) );
	}

	const swipe = async ( by ) => {
		const box = await slider.track.boundingBox();
		const x = box.x + box.width / 2;
		const y = box.y + 200;
		await page.mouse.move( x, y );
		await page.mouse.down();
		for ( const part of [ 0.25, 0.5, 0.75, 1 ] ) {
			await page.mouse.move( x + by * part, y );
		}
		await page.mouse.up();
	};
	await swipe( -300 );
	await rests( 1 );
	await swipe( 300 );
	await rests( 0 );
} );

test( 'gallery grid, mosaic: three pictures rewind in place of a loop, and one stands alone', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openMosaic( page, 1 );
	for ( const front of [ 0, 1, 2, 0 ] ) {
		expect( ( await rests( front ) ).columns ).toBe( 2 );
		await slider.next.click();
	}
	const one = page.locator( '.has-layout-mosaic' ).nth( 2 );
	expect( await one.evaluate( mosaic ) ).toMatchObject( {
		columns: 1,
		faults: [],
	} );
} );

test( 'gallery grid, mosaic: a title on the picture stands at its lower edge', async ( {
	page,
} ) => {
	for ( const width of [ 1280, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		const { slider } = await openMosaic( page, 4 );
		for ( const front of [ 0, 1, 2 ] ) {
			await slider.root.evaluate(
				( root, index ) =>
					root.querySelector( '.swiper' ).swiper.slideTo( index, 0 ),
				front
			);
			await expect
				.poll( () =>
					slider.root.evaluate( ( root, index ) => {
						const { swiper } = root.querySelector( '.swiper' );
						const { top, height } = swiper.slides[ index ]
							.querySelector( '.gslider-image-item' )
							.getBoundingClientRect();
						const text = swiper.slides[ index ]
							.querySelector( '.gslider-image-slider-caption' )
							.getBoundingClientRect();
						return Math.round( top + height - text.bottom );
					}, front )
				)
				.toBe( 20 );
		}
	}
} );

test( 'gallery grid, mosaic: a finger takes the pictures where they are', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openMosaic( page, 0 );
	await rests( 0 );
	await slider.root.evaluate( ( root ) =>
		root.querySelector( '.swiper' ).swiper.slideNext( 6000 )
	);
	await page.waitForTimeout( 2000 );
	const before = await slider.root.evaluate( mosaic );
	expect( before.faults ).not.toContain( 'gap' );
	const box = await slider.track.boundingBox();
	const x = box.x + box.width / 2;
	await page.mouse.move( x, box.y + 200 );
	await page.mouse.down();
	await page.mouse.move( x - 8, box.y + 200 );
	await page.mouse.move( x - 12, box.y + 200 );
	const taken = await slider.root.evaluate( mosaic );
	expect( taken.faults ).not.toContain( 'gap' );
	taken.edges
		.flat()
		.forEach( ( edge, index ) =>
			expect(
				Math.abs( edge - before.edges.flat()[ index ] )
			).toBeLessThan( 120 )
		);
	await page.mouse.up();
	await rests( 1 );
} );

test( 'gallery grid, mosaic: the wall stands before the slider runs', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	let start;
	const held = new Promise( ( resolve ) => ( start = resolve ) );
	await page.route( /image-slider\/view\.js/, async ( route ) => {
		await held;
		await route.continue();
	} );
	await page.goto( '/image-mosaic/', { waitUntil: 'commit' } );
	const root = page.locator( '.has-layout-mosaic' ).first();
	const track = root.locator( '.swiper' ).first();
	const places = ( selector ) =>
		root.evaluate(
			( element, name ) => [
				Math.round( element.getBoundingClientRect().height / 2 ),
				...[ ...element.querySelectorAll( name ) ]
					.slice( 0, 1 )
					.map( ( item ) => {
						const { width, height } = item.getBoundingClientRect();
						return [ width, height ].map( ( size ) =>
							Math.round( size / 2 )
						);
					} ),
			],
			selector
		);
	await expect( root.locator( 'img' ).first() ).toBeVisible();
	await expect( track ).not.toHaveClass( /swiper-initialized/ );
	const before = await places( '.gslider-image-item > *' );
	start();
	await expect( track ).toHaveClass( /swiper-initialized/ );
	expect( await places( '.gslider-image-item' ) ).toEqual( before );
} );

test( 'gallery grid, mosaic: nothing moves with reduced motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const { slider } = await openMosaic( page, 0 );
	await slider.next.click();
	expect( await slider.root.evaluate( mosaic ) ).toMatchObject( {
		front: 1,
		faults: [],
	} );
} );

/**
 * What shows of the pictures of the layouts Taper and Steps.
 *
 * @param {Element} root Wrapper of the slider.
 * @return {Object} The front one, and the faults of the row.
 */
const taper = ( root ) => {
	const { swiper } = root.querySelector( '.swiper' );
	const frame = root.querySelector( '.swiper-wrapper' );
	const { left, top, width } = frame.getBoundingClientRect();
	const gap = parseFloat(
		frame.style.getPropertyValue( '--gslider-taper-gap' )
	);
	const pictures = Array.from( swiper.slides, ( slide ) => {
		const item = slide.querySelector( '.gslider-image-item' );
		const style = window.getComputedStyle( item );
		const box = item.getBoundingClientRect();
		const [ , side = 0 ] =
			style.clipPath.match( /^inset\(0(?:px)? ([\d.]+)px/ ) ?? [];
		const cut = side * ( parseFloat( style.scale ) || 1 );
		return {
			slide,
			isShown: style.visibility === 'visible',
			left: box.left + cut - left,
			right: box.right - cut - left,
			top: box.top - top,
			bottom: box.bottom - top,
		};
	} )
		.filter( ( { isShown } ) => isShown )
		.sort( ( one, other ) => one.left - other.left );
	const faults = [];
	const check = ( isRight, fault ) => isRight || faults.push( fault );
	const isNear = ( one, other ) => Math.abs( one - other ) < 1.5;
	const [ front ] = pictures;
	const isSteps = root.classList.contains( 'has-layout-steps' );
	pictures.slice( 1 ).forEach( ( one, index ) => {
		const before = pictures[ index ];
		check( isNear( one.left - before.right, gap ), 'gap' );
		check(
			one.bottom - one.top < before.bottom - before.top,
			'not lower than the one before'
		);
		check(
			isSteps
				? isNear( one.bottom, front.bottom )
				: isNear( one.top, front.top ),
			'not on one line'
		);
	} );
	check( isNear( front.left, 0 ), 'start' );
	const isIn = ( box ) => ( one ) =>
		box.left - left < one.right - 1 &&
		box.right - left > one.left + 1 &&
		box.top - top < one.bottom - 1 &&
		box.bottom - top > one.top + 1;
	const texts = Array.from(
		root.querySelectorAll( '.gslider-image-slider-caption' )
	).filter( ( text ) => {
		const { opacity, visibility } = window.getComputedStyle( text );
		return visibility === 'visible' && opacity !== '0';
	} );
	check( texts.length === 1, 'one title' );
	const boxes = [
		// None in the middle of a move.
		...texts,
		...root.querySelectorAll(
			'.swiper-button-prev, .swiper-button-next, .swiper-pagination-fraction'
		),
	].map( ( element ) => element.getBoundingClientRect() );
	boxes.forEach( ( box, index ) => {
		check( ! pictures.some( isIn( box ) ), `on a picture: ${ index }` );
		check(
			box.width === 0 || box.right - left <= width + 1,
			`outside: ${ index }`
		);
		boxes
			.slice( index + 1 )
			.forEach( ( other ) =>
				check(
					box.width === 0 ||
						other.width === 0 ||
						box.right <= other.left + 1 ||
						other.right <= box.left + 1 ||
						box.bottom <= other.top + 1 ||
						other.bottom <= box.top + 1,
					`on each other: ${ index }`
				)
			);
	} );
	return {
		front: swiper.realIndex,
		isInFront: front.slide === swiper.slides[ swiper.activeIndex ],
		// Swiper takes no press on a slide of a loop before this.
		isMoving: swiper.animating,
		columns: pictures.length,
		isFull: isNear( pictures[ pictures.length - 1 ].right, width ),
		readable: Array.from( swiper.slides ).filter(
			( slide ) => ! slide.hasAttribute( 'data-gslider-behind' )
		).length,
		// The middle of each picture in the window.
		middles: pictures.map( ( one ) => [
			left + ( one.left + one.right ) / 2,
			top + ( one.top + one.bottom ) / 2,
		] ),
		edges: pictures.map( ( one ) => [
			Math.round( one.left ),
			Math.round( one.right ),
			Math.round( one.top ),
			Math.round( one.bottom ),
		] ),
		faults: [ ...new Set( faults ) ],
	};
};

const openTaper = async ( page, index ) => {
	await page.goto( '/image-taper/' );
	const slider = new Slider( page, 'image-slider' );
	slider.root = page.locator( '.is-effect-taper' ).nth( index );
	slider.track = slider.root.locator( '.swiper' ).first();
	slider.next = slider.root.locator( '.swiper-button-next' );
	slider.prev = slider.root.locator( '.swiper-button-prev' );
	await slider.ready();
	// Rests with the picture of this number in front.
	const rests = async ( front ) => {
		await expect( slider.root.locator( '.is-taper-moving' ) ).toHaveCount(
			0
		);
		await expect
			.poll( () => slider.root.evaluate( taper ) )
			.toMatchObject( {
				front,
				isInFront: true,
				isMoving: false,
				readable: 1,
				faults: [],
			} );
		return slider.root.evaluate( taper );
	};
	return { slider, rests };
};

for ( const [ name, width, index, columns ] of [
	[ 'taper, 1280px', 1280, 0, 5 ],
	[ 'taper, 820px', 820, 0, 4 ],
	[ 'taper, 390px', 390, 0, 3 ],
	[ 'steps, 1280px', 1280, 1, 5 ],
	[ 'steps, 820px', 820, 1, 4 ],
	[ 'steps, 390px', 390, 1, 3 ],
	[ 'steps, narrow column', 1280, 3, 3 ],
	[ 'taper, three pictures that are repeated', 1280, 4, 3 ],
] ) {
	test( `unfold, ${ name }: the row is full and goes around`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 900 } );
		const { slider, rests } = await openTaper( page, index );
		const count = index === 4 ? 3 : 6;
		for ( let front = 0; front <= count; front++ ) {
			expect( await rests( front % count ) ).toMatchObject( {
				columns,
				isFull: true,
			} );
			expect( await slider.root.evaluate( lostWords ) ).toEqual( [] );
			await slider.next.click();
		}
		await rests( 1 );
		await slider.prev.click();
		await rests( 0 );
		await slider.prev.click();
		await rests( count - 1 );
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			)
		).toBeLessThanOrEqual( 0 );
	} );
}

test( 'unfold, taper: a press on a picture and a swipe go to the right one', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openTaper( page, 0 );
	let { middles } = await rests( 0 );
	for ( const [ place, front ] of [
		[ 1, 1 ],
		[ 3, 4 ],
		[ 2, 0 ],
	] ) {
		await page.mouse.click( ...middles[ place ] );
		( { middles } = await rests( front ) );
	}

	const swipe = async ( by ) => {
		const box = await slider.track.boundingBox();
		const x = box.x + 400;
		const y = box.y + 200;
		await page.mouse.move( x, y );
		await page.mouse.down();
		for ( const part of [ 0.25, 0.5, 0.75, 1 ] ) {
			await page.mouse.move( x + by * part, y );
		}
		await page.mouse.up();
	};
	await swipe( -300 );
	await rests( 1 );
	await swipe( 300 );
	await rests( 0 );
} );

test( 'unfold, taper: without a loop the row ends with its last picture', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openTaper( page, 2 );
	await rests( 0 );
	await expect( slider.prev ).toHaveClass( /swiper-button-disabled/ );
	for ( const front of [ 1, 2, 3, 4, 5 ] ) {
		await slider.next.click();
		expect( ( await rests( front ) ).columns ).toBe(
			Math.min( 5, 6 - front )
		);
	}
	await expect( slider.next ).toHaveClass( /swiper-button-disabled/ );
} );

test( 'unfold, taper: two pictures fill the row, and one stands beside its title', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { rests } = await openTaper( page, 5 );
	expect( await rests( 0 ) ).toMatchObject( { columns: 2, isFull: true } );
	const one = page.locator( '.is-effect-taper' ).nth( 6 );
	expect( await one.evaluate( taper ) ).toMatchObject( {
		columns: 1,
		faults: [],
	} );
} );

test( 'unfold, taper: a finger takes the pictures where they are', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	const { slider, rests } = await openTaper( page, 0 );
	await rests( 0 );
	await slider.root.evaluate( ( root ) =>
		root.querySelector( '.swiper' ).swiper.slideNext( 6000 )
	);
	await page.waitForTimeout( 2000 );
	const box = await slider.track.boundingBox();
	const x = box.x + 300;
	await page.mouse.move( x, box.y + 200 );
	const before = await slider.root.evaluate( taper );
	expect( before.faults ).not.toContain( 'gap' );
	await page.mouse.down();
	await page.mouse.move( x - 8, box.y + 200 );
	await page.mouse.move( x - 12, box.y + 200 );
	const taken = await slider.root.evaluate( taper );
	expect( taken.faults ).not.toContain( 'gap' );
	taken.edges
		.flat()
		.forEach( ( edge, index ) =>
			expect(
				Math.abs( edge - before.edges.flat()[ index ] )
			).toBeLessThan( 120 )
		);
	await page.mouse.up();
	await rests( 1 );
} );

test( 'unfold, taper: the row stands before the slider runs', async ( {
	page,
} ) => {
	for ( const width of [ 1280, 820, 390 ] ) {
		await page.setViewportSize( { width, height: 900 } );
		let start;
		const held = new Promise( ( resolve ) => ( start = resolve ) );
		await page.route( /image-slider\/view\.js/, async ( route ) => {
			await held;
			await route.continue();
		} );
		await page.goto( '/image-taper/', { waitUntil: 'commit' } );
		const places = ( root ) => [
			root.getBoundingClientRect().height,
			...[ ...root.querySelectorAll( '.gslider-image-item' ) ]
				.filter(
					( item ) =>
						window.getComputedStyle( item ).visibility === 'visible'
				)
				.map( ( item ) => item.getBoundingClientRect() )
				.filter(
					( { left, right } ) =>
						( left + right ) / 2 < window.innerWidth
				)
				.sort( ( one, other ) => other.height - one.height )
				.flatMap( ( box ) => [
					( box.left + box.right ) / 2,
					box.top + window.scrollY,
					box.height,
				] ),
		];
		for ( const index of [ 0, 1 ] ) {
			const root = page.locator( '.is-effect-taper' ).nth( index );
			await expect( root.locator( 'img' ).first() ).toBeVisible();
			await expect( root.locator( '.swiper' ).first() ).not.toHaveClass(
				/swiper-initialized/
			);
		}
		const all = () =>
			page.evaluate(
				( read ) =>
					[ ...document.querySelectorAll( '.is-effect-taper' ) ]
						.slice( 0, 2 )
						// eslint-disable-next-line no-eval
						.flatMap( ( 0, window.eval )( read ) ),
				`(${ places })`
			);
		const before = await all();
		expect( before.length ).toBeGreaterThan( 18 );
		start();
		await expect(
			page.locator( '.is-effect-taper > .swiper-initialized' ).nth( 1 )
		).toBeVisible();
		const after = await all();
		expect( after ).toHaveLength( before.length );
		after.forEach( ( value, index ) =>
			expect( Math.abs( value - before[ index ] ) ).toBeLessThan( 2 )
		);
		await page.unrouteAll( { behavior: 'wait' } );
	}
} );

test( 'unfold, taper: nothing moves with reduced motion', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const { slider } = await openTaper( page, 0 );
	await slider.next.click();
	expect( await slider.root.evaluate( taper ) ).toMatchObject( {
		front: 1,
		isInFront: true,
		faults: [],
	} );
} );
