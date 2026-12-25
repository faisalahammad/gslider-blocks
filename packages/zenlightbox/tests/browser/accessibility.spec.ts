/**
 * The dialog with every module on, for somebody who does not see it, uses the
 * keyboard alone, or has one pointer and cannot drag. A rule engine looks at
 * every state; what it cannot judge has a test of its own.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { DEFAULT_LABELS } from '../../src/core/labels.js';
import { expect, test } from './helpers/base.js';
import {
	contrast,
	blend,
	BLACK,
	readColour,
	WHITE,
	worstContrast,
} from './helpers/contrast.js';
import { answerPlayers, PLAYERS } from './helpers/players.js';
import {
	readRules,
	RULES,
	scan,
	scanDemo,
	scanDialog,
} from './helpers/scan.js';
import {
	AT,
	current,
	DIALOG_STATES,
	type DialogState,
	goTo,
	hasModule,
	ITEMS,
	loadDemo,
	openGallery,
	openLoaded,
	openState,
	readIndex,
	readLog,
	readSaid,
	tool,
} from './helpers/states.js';
import { findUnwalked, STATES as WALK, walkState } from './helpers/walk.js';

const ALL_ZOOM = [
	'zoom-out',
	'zoom-reset',
	'zoom-in',
	'slideshow',
	'thumbnails',
	'fullscreen',
];
const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );
const part = ( page: Page, name: string ) =>
	dialog( page ).locator( `.zenlightbox-${ name }` );
const isGone = ( page: Page ) => expect( dialog( page ) ).toHaveCount( 0 );
const isAt = ( page: Page, index: number ) =>
	expect.poll( () => readIndex( page ) ).toBe( index );

/** Labels of the library as they are now, also those of a later module. */
const LABELS: Readonly< Record< string, string > > = DEFAULT_LABELS;
/** Fills a label the way the library does. */
const text = (
	name: string,
	values: Readonly< Record< string, string | number > > = {}
) =>
	LABELS[ name ]!.replace( /\{([a-z]+)\}/gi, ( _, key: string ) =>
		String( values[ key ] )
	);
/** What is said on the way to an item of the list. */
function position( index: number, extra?: string ) {
	const { type = 'image', alt, caption } = ITEMS[ index ]!;
	const name =
		{ image: 'imagePosition', element: 'itemPosition' }[ type as string ] ??
		'videoPosition';
	const place = text( name, { current: index + 1, total: ITEMS.length } );
	const more = extra ?? caption ?? alt;
	return more
		? text( 'positionWithText', { position: place, text: more } )
		: place;
}

test.describe( 'the rules', () => {
	for ( const name of DIALOG_STATES ) {
		test( `find no fault: ${ name }`, async ( { page, baseURL } ) => {
			await loadDemo( page, baseURL! );
			await openState( page, name );
			await scanDialog( page, name );
		} );
	}

	test( 'find no fault on a page from right to left', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.goto( '/demo/rtl.html' );
		await page.locator( '#open' ).click();
		await expect( dialog( page ) ).toHaveCSS( 'direction', 'rtl' );
		await expect( current( page ) ).toHaveClass( /\bis-loaded\b/ );
		await scanDialog( page, 'right to left' );
	} );

	test( 'find no fault on the page of the three ways', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.goto( '/demo/calls.html' );
		await scanDemo( page, 'the page with the lightbox closed' );
		await page.locator( '#gallery a' ).first().click();
		await expect( current( page ) ).toHaveClass( /\bis-loaded\b/ );
		await scanDialog( page, 'open from a link of that page' );
	} );

	test( 'are the ones listed, and see a button without a name', async ( {
		page,
		baseURL,
	} ) => {
		await loadDemo( page, baseURL! );
		await openState( page, 'image with a caption' );
		await part( page, 'close' ).evaluate( ( node ) =>
			node.removeAttribute( 'aria-label' )
		);
		expect( await scan( page, 'a button without a name' ) ).toEqual( [
			expect.stringMatching( /^button-name: .*zenlightbox-close/ ),
		] );
		expect( await readRules( page ) ).toEqual( RULES );
	} );
} );

/*
 * The walk of the strict policy, with a scan wherever it stands still. A module
 * needs a state there, so a later one is scanned with no change here.
 */
test.describe( 'the rules on the way', () => {
	// The engine is a script of the test.
	test.use( { bypassCSP: true } );
	test.beforeEach( async ( { page, baseURL } ) => {
		await answerPlayers( page, baseURL! );
		await page.goto( '/demo/csp.html' );
	} );

	test( 'come by every module', async ( { page } ) => {
		expect( await findUnwalked( page ) ).toEqual( [] );
	} );

	for ( const name of Object.keys( WALK ) ) {
		test( `find no fault: ${ name }`, async ( { page } ) => {
			test.slow();
			let count = 0;
			await walkState( page, name, async () => {
				await scanDialog( page, `${ name }, look ${ ++count }` );
			} );
			expect( count ).toBeGreaterThan( 0 );
		} );
	}
} );

/** Where the focus is: a name for each stop, and what is wrong with it. */
const readFocus = ( page: Page ) =>
	page.evaluate( () => {
		const node = document.activeElement!;
		const slide = node.closest( '.zenlightbox-slide' );
		const { outlineWidth, outlineStyle } = getComputedStyle( node );
		return {
			name: node.getAttribute( 'aria-label' ) ?? node.localName,
			isInside: node.matches( 'body, dialog, dialog *' ),
			isStop: node.matches( 'dialog *' ),
			isHidden:
				( !! slide && ! slide.matches( '.is-current' ) ) ||
				! node.checkVisibility( { visibilityProperty: true } ),
			hasOutline: outlineStyle !== 'none' && outlineWidth !== '0px',
			// The browser or the provider draws what is inside.
			isForeign: node.matches( 'iframe, video' ),
		};
	} );

/** The stops in the order of the tree, by the kind the issue names. */
const readStops = ( page: Page ) =>
	dialog( page ).evaluate( ( node ) => {
		const kinds = [
			'.zenlightbox-slide *',
			'.zenlightbox-close',
			'.zenlightbox-toolbar *',
			'.zenlightbox-arrow--previous',
			'.zenlightbox-arrow--next',
			'.zenlightbox-pan *',
			'.zenlightbox-caption, .zenlightbox-caption *',
			'.zenlightbox-thumbnails, .zenlightbox-thumbnails *',
		];
		return [
			...node.querySelectorAll< HTMLElement >(
				'a[href], button, iframe, video[controls], [tabindex]'
			),
		]
			.filter(
				( stop ) =>
					// WebKit gives a video with controls -1, and stops there.
					( stop.tabIndex >= 0 || stop.localName === 'video' ) &&
					! stop.matches( ':disabled' ) &&
					! stop.closest( '[inert]' ) &&
					stop.checkVisibility( { visibilityProperty: true } )
			)
			.map( ( stop ) => ( {
				name: stop.getAttribute( 'aria-label' ) ?? stop.localName,
				kind: kinds.findIndex( ( kind ) => stop.matches( kind ) ),
			} ) );
	} );

/** Focuses the last element with this name. */
const focusStop = ( page: Page, name: string ) =>
	dialog( page ).evaluate(
		( node, wanted ) =>
			[ ...node.querySelectorAll< HTMLElement >( '*' ) ]
				.reverse()
				.find(
					( stop ) =>
						stop.getAttribute( 'aria-label' ) === wanted ||
						stop.localName === wanted
				)!
				.focus(),
		name
	);

/**
 * Presses a key and gives the stops that focus came to. More than one press
 * inside a player or the controls of a video counts once.
 */
async function pressThrough( page: Page, key: string, presses: number ) {
	const names: string[] = [];
	for ( let count = 0; count < presses; count++ ) {
		await page.keyboard.press( key );
		const focus = await readFocus( page );
		expect( focus.isInside, `inside: ${ focus.name }` ).toBe( true );
		if ( ! focus.isStop ) {
			names.push( '' );
			continue;
		}
		expect( focus.isHidden, `hidden: ${ focus.name }` ).toBe( false );
		if ( ! focus.isForeign ) {
			expect( focus.hasOutline, `outline: ${ focus.name }` ).toBe( true );
		}
		if ( names.at( -1 ) !== focus.name ) {
			names.push( focus.name );
		}
	}
	return names;
}

test.describe( 'name and focus', () => {
	test.beforeEach( ( { page, baseURL } ) => loadDemo( page, baseURL! ) );

	test( 'the dialog has a name, is modal and takes focus', async ( {
		page,
	} ) => {
		await openLoaded( page, AT.image );
		const box = page.getByRole( 'dialog', {
			name: LABELS.dialog!,
			exact: true,
		} );
		await expect( box ).toHaveCount( 1 );
		await expect( box ).toBeFocused();
		await expect( box ).not.toHaveAttribute( 'aria-describedby' );
		expect(
			await box.evaluate( ( node ) => node.matches( ':modal' ) )
		).toBe( true );
		await page.keyboard.press( 'Tab' );
		await expect( part( page, 'close' ) ).toBeFocused();
		await page.keyboard.press( 'Escape' );
		await isGone( page );
		await expect( page.locator( '#open' ) ).toBeFocused();
	} );

	test( 'the dialog has the name of the caller', async ( { page } ) => {
		await openGallery( page, AT.image, {
			labels: { dialog: 'Pictures of the lake' },
		} );
		await expect(
			page.getByRole( 'dialog', {
				name: 'Pictures of the lake',
				exact: true,
			} )
		).toBeFocused();
	} );

	for ( const name of [
		'video file',
		'YouTube before the press',
		'Vimeo before the press',
		'element',
	] as const ) {
		test( `the first stop is the media: ${ name }`, async ( { page } ) => {
			await openState( page, name );
			await page.keyboard.press( 'Tab' );
			expect(
				await page.evaluate( () =>
					document.activeElement!.matches( '.is-current *' )
				)
			).toBe( true );
		} );
	}

	for ( const name of DIALOG_STATES ) {
		test( `Tab goes in the order of the tree: ${ name }`, async ( {
			page,
			browserName,
		} ) => {
			// Chrome passes a frame that has nothing to stop at. A player has.
			await page.route(
				( { origin } ) =>
					Object.values< string >( PLAYERS ).includes( origin ),
				( route ) =>
					route.fulfill( {
						contentType: 'text/html',
						body: '<!DOCTYPE html><title>Player</title><p>Player</p><button>Play</button>',
					} )
			);
			// The controls come back at the first key.
			await openState( page, name, {
				toolbar: ALL_ZOOM,
			} );
			if ( name === 'zoomed' ) {
				// Away from the corner, so all four can act.
				await expect(
					part( page, 'pan-button' ).and( page.locator( ':enabled' ) )
				).toHaveCount( 4 );
			}
			if ( browserName === 'firefox' && name === 'fullscreen' ) {
				// The dialog takes no focus there, not even a plain one. The library
				// gives lost focus to what fills the screen.
				await page.evaluate( () =>
					( document.activeElement as HTMLElement ).blur()
				);
				await expect( part( page, 'wrapper' ) ).toBeFocused();
			} else {
				await dialog( page ).focus();
			}
			const visited = await pressThrough( page, 'Tab', 40 );
			const stops = await readStops( page );
			const names = stops.map( ( stop ) => stop.name );
			const kinds = stops.map( ( { kind } ) => kind );
			expect( kinds ).not.toContain( -1 );
			expect( kinds ).toEqual( [ ...kinds ].sort( ( a, b ) => a - b ) );
			expect( visited.slice( 0, names.length ) ).toEqual( names );
			// And back, from behind the last one.
			const way = [ ...names ].reverse();
			await dialog( page ).focus();
			if ( browserName === 'firefox' ) {
				// Back from a dialog it goes nowhere, also from a plain one. So the
				// way begins on the last stop.
				await focusStop( page, way.shift()! );
			}
			const back = ( await pressThrough( page, 'Shift+Tab', 40 ) ).filter(
				Boolean
			);
			expect( back.slice( 0, way.length ) ).toEqual( way );
		} );
	}

	for ( const name of DIALOG_STATES ) {
		test( `each button has a name of its own: ${ name }`, async ( {
			page,
		} ) => {
			await openState( page, name, {
				toolbar: ALL_ZOOM,
			} );
			const buttons = await dialog( page )
				// Not of the neighbours, which nobody can reach.
				.locator( 'button:visible:not([inert] *)' )
				.evaluateAll( ( nodes ) =>
					nodes.map( ( node ) => ( {
						name:
							node.getAttribute( 'aria-label' ) ||
							node.textContent!,
						isPressed: node.hasAttribute( 'aria-pressed' ),
					} ) )
				);
			expect( buttons.length ).toBeGreaterThan( 0 );
			const names = buttons.map( ( button ) => button.name );
			expect( new Set( names ).size, names.join() ).toBe( names.length );
			// Each name tells the state, so a second word for it would be wrong.
			expect( buttons.filter( ( { isPressed } ) => isPressed ) ).toEqual(
				[]
			);
			const place = '(?:Image|Video|Item) \\d+ of \\d+';
			const known = Object.values( LABELS ).map(
				( label ) =>
					new RegExp(
						`^${ label
							.replace( /[.*+?^$()|[\]\\]/g, '\\$&' )
							.replace( '{position}', place )
							.replace( /\{[a-z]+\}/gi, '.+' ) }$`
					)
			);
			expect(
				names.filter(
					( label ) => ! known.some( ( like ) => like.test( label ) )
				)
			).toEqual( [] );
		} );
	}

	test( 'one thumbnail is the current one, also with focus on another', async ( {
		page,
	} ) => {
		await openState( page, 'thumbnails' );
		const marked = dialog( page ).locator( '[aria-current]' );
		const is = async ( index: number ) => {
			await expect( marked ).toHaveCount( 1 );
			await expect( marked ).toHaveAttribute( 'aria-current', 'true' );
			await expect( marked ).toHaveAccessibleName(
				new RegExp( ` ${ index + 1 } of ` )
			);
		};
		await is( AT.image );
		await part( page, 'thumbnail' ).nth( 1 ).focus();
		await page.waitForTimeout( 500 );
		expect( await readIndex( page ) ).toBe( AT.image );
		await is( AT.image );
		await part( page, 'arrow--next' ).click();
		await isAt( page, 1 );
		await is( 1 );
	} );
} );

test.describe( 'the live region', () => {
	test.beforeEach( ( { page, baseURL } ) => loadDemo( page, baseURL! ) );
	const says = ( page: Page, ...texts: string[] ) =>
		expect.poll( () => readSaid( page ) ).toEqual( texts );
	const logs = ( page: Page, line: string, count = 1 ) =>
		expect
			.poll(
				async () =>
					( await readLog( page ) ).filter( ( row ) => row === line )
						.length
			)
			.toBeGreaterThanOrEqual( count );

	for ( const name of DIALOG_STATES ) {
		test( `is the only one: ${ name }`, async ( { page } ) => {
			await openState( page, name );
			const regions = dialog( page ).locator(
				'[aria-live], [role="status"], [role="alert"], [role="log"]'
			);
			await expect( regions ).toHaveCount( 1 );
			await expect( regions ).toHaveClass( 'zenlightbox-live' );
		} );
	}

	test( 'is empty at first and tells each item once', async ( { page } ) => {
		await openLoaded( page, AT.image );
		// The one before the first is broken. Nobody has come to it yet.
		await logs( page, `error ${ AT.broken } network` );
		await page.waitForTimeout( 500 );
		await says( page );
		const said: string[] = [];
		for ( const [ way, index ] of [
			[ 'next', AT.altOnly ],
			[ 'next', AT.bare ],
			[ 'previous', AT.altOnly ],
			[ 'previous', AT.image ],
		] as const ) {
			await part( page, `arrow--${ way }` ).click();
			await isAt( page, index );
			said.push( position( index ) );
			await says( page, ...said );
		}
		expect( said[ 1 ] ).toBe(
			text( 'imagePosition', { current: 3, total: ITEMS.length } )
		);
		// Not a second time, late.
		await page.waitForTimeout( 500 );
		await says( page, ...said );
	} );

	test( 'tells the zoom', async ( { page } ) => {
		await openLoaded( page, AT.image );
		await tool( page, 'zoom-in' ).click();
		await says( page, text( 'zoomLevel', { percent: 150 } ) );
		await tool( page, 'zoom-out' ).click();
		await says(
			page,
			text( 'zoomLevel', { percent: 150 } ),
			text( 'zoomLevel', { percent: 100 } )
		);
	} );

	test( 'tells an error of the item that is shown', async ( { page } ) => {
		await openState( page, 'error' );
		await says( page, position( AT.held, LABELS.error ) );
	} );

	test( 'tells an error that was there before the visitor', async ( {
		page,
	} ) => {
		await openLoaded( page, AT.image );
		await logs( page, `error ${ AT.broken } network` );
		await part( page, 'arrow--previous' ).click();
		await isAt( page, AT.broken );
		await says( page, position( AT.broken, LABELS.error ) );
	} );

	test( 'tells the slideshow, not its moves, but those of the visitor', async ( {
		page,
	} ) => {
		await openLoaded( page, AT.image, { slideshowInterval: 2000 } );
		await tool( page, 'slideshow' ).click();
		const said = [ text( 'slideshowStarted' ) ];
		await says( page, ...said );
		await logs( page, `change ${ AT.altOnly } slideshow` );
		await page.waitForTimeout( 500 );
		await says( page, ...said );
		await part( page, 'arrow--next' ).click();
		await isAt( page, AT.bare );
		said.push( position( AT.bare ) );
		await says( page, ...said );
		if (
			( await tool( page, 'slideshow' ).getAttribute( 'aria-label' ) ) ===
			LABELS.pauseSlideshow
		) {
			await tool( page, 'slideshow' ).click();
		}
		await says( page, ...said, text( 'slideshowPaused' ) );
	} );
} );

test.describe( 'contrast', () => {
	test.beforeEach( ( { page, baseURL } ) => loadDemo( page, baseURL! ) );

	/** The colour of the text and what is behind it, up to the stage. */
	const readPair = ( page: Page, name: string ) =>
		part( page, name )
			.first()
			.evaluate( ( node ) => {
				const style = getComputedStyle( node );
				return [ style.color, style.backgroundColor ] as const;
			} );

	for ( const [ state, name ] of [
		[ 'image with a caption', 'caption' ],
		[ 'long caption', 'caption' ],
		[ 'YouTube before the press', 'embed-notice' ],
		[ 'Vimeo before the press', 'embed-notice' ],
	] as const ) {
		test( `text over a white and a black image: ${ name }, ${ state }`, async ( {
			page,
		} ) => {
			await openState( page, state );
			const [ colour, background ] = await readPair( page, name );
			expect(
				worstContrast( readColour( colour ), readColour( background ) )
			).toBeGreaterThanOrEqual( 4.5 );
		} );
	}

	for ( const state of [
		'zoomed',
		'thumbnails',
		'YouTube before the press',
		'error',
	] as const satisfies readonly DialogState[] ) {
		test( `icons over a white and a black image: ${ state }`, async ( {
			page,
		} ) => {
			await openState( page, state, {
				toolbar: ALL_ZOOM,
			} );
			const icons = await dialog( page )
				.locator( 'button:enabled:visible', {
					has: page.locator( '.zenlightbox-icon' ),
				} )
				.evaluateAll( ( nodes ) =>
					nodes.map( ( node ) => ( {
						name: node.getAttribute( 'aria-label' )!,
						colour: getComputedStyle(
							node.querySelector( '.zenlightbox-icon' )!
						).color,
						background: getComputedStyle( node ).backgroundColor,
					} ) )
				);
			expect( icons.length ).toBeGreaterThan( 2 );
			for ( const { name, colour, background } of icons ) {
				expect(
					worstContrast(
						readColour( colour ),
						readColour( background )
					),
					name
				).toBeGreaterThanOrEqual( 3 );
			}
		} );
	}

	test( 'the focus ring on the face of its button', async ( { page } ) => {
		await openState( page, 'zoomed' );
		await dialog( page ).focus();
		const seen: string[] = [];
		for ( let count = 0; count < 8; count++ ) {
			await page.keyboard.press( 'Tab' );
			const ring = await page.evaluate( () => {
				const node = document.activeElement!;
				const style = getComputedStyle( node );
				return node.matches( 'dialog button' )
					? {
							name: node.getAttribute( 'aria-label' )!,
							colour: style.outlineColor,
							face: style.backgroundColor,
							// Inside the button: nothing else is behind it.
							end:
								parseFloat( style.outlineOffset ) +
								parseFloat( style.outlineWidth ),
					  }
					: null;
			} );
			if ( ! ring ) {
				continue;
			}
			seen.push( ring.name );
			expect( ring.end, ring.name ).toBeLessThanOrEqual( 0 );
			for ( const image of [ WHITE, BLACK ] ) {
				const face = blend( readColour( ring.face ), image );
				expect(
					contrast( blend( readColour( ring.colour ), face ), face ),
					ring.name
				).toBeGreaterThanOrEqual( 3 );
			}
		}
		expect( seen.length ).toBeGreaterThan( 4 );
	} );
} );

/** What a press on each button of the toolbar does. */
const EFFECTS: Readonly<
	Record<
		string,
		( page: Page, press: () => Promise< void > ) => Promise< void >
	>
> = {
	'zoom-in': async ( page, press ) => {
		await press();
		await expect( dialog( page ) ).toHaveClass( /\bis-zoomed\b/ );
	},
	'zoom-out': async ( page, press ) => {
		await press();
		await expect( dialog( page ) ).not.toHaveClass( /\bis-zoomed\b/ );
	},
	'zoom-reset': async ( page, press ) => {
		await tool( page, 'zoom-in' ).click();
		await tool( page, 'zoom-in' ).click();
		await press();
		await expect( dialog( page ) ).not.toHaveClass( /\bis-zoomed\b/ );
	},
	slideshow: async ( page, press ) => {
		await press();
		await expect( dialog( page ) ).toHaveClass( /\bis-playing\b/ );
		await press();
		await expect( dialog( page ) ).not.toHaveClass( /\bis-playing\b/ );
	},
	thumbnails: async ( page, press ) => {
		const row = part( page, 'thumbnails' );
		const isShown = await row.isVisible();
		await press();
		await expect( row ).toBeVisible( { visible: ! isShown } );
		await press();
		await expect( row ).toBeVisible( { visible: isShown } );
	},
	fullscreen: async ( page, press ) => {
		await press();
		await expect( dialog( page ) ).toHaveClass( /\bis-fullscreen\b/ );
		await press();
		await expect( dialog( page ) ).not.toHaveClass( /\bis-fullscreen\b/ );
	},
};

/** Presses every button of the toolbar. One without a known effect fails. */
async function pressToolbar(
	page: Page,
	pressOn: ( id: string ) => Promise< void >
) {
	const ids = await dialog( page )
		.locator( '[data-zenlightbox-button]' )
		.evaluateAll( ( nodes ) =>
			nodes.map(
				( node ) => node.getAttribute( 'data-zenlightbox-button' )!
			)
		);
	expect( ids ).toContain( 'zoom-in' );
	// First, so that the way out has something to do.
	for ( const id of [
		'zoom-in',
		...ids.filter( ( name ) => name !== 'zoom-in' ),
	] ) {
		expect( Object.keys( EFFECTS ) ).toContain( id );
		await EFFECTS[ id ]!( page, () => pressOn( id ) );
	}
}

test.describe( 'the keyboard alone', () => {
	test.beforeEach( ( { page, baseURL } ) => loadDemo( page, baseURL! ) );

	test( 'opens, moves, zooms, pans and closes', async ( { page } ) => {
		await page.locator( '#open' ).focus();
		await page.keyboard.press( 'Enter' );
		await expect( dialog( page ) ).toHaveClass( /\bis-open\b/ );
		const slide = dialog( page ).locator( '.is-current' );
		await page.keyboard.press( 'ArrowRight' );
		await expect( slide ).toHaveAttribute( 'data-zenlightbox-index', '1' );
		await expect( slide ).toHaveClass( /\bis-loaded\b/ );
		await page.keyboard.press( '+' );
		await page.keyboard.press( '+' );
		await expect( dialog( page ) ).toHaveClass( /\bis-zoomed\b/ );
		const media = slide.locator( '.zenlightbox-media' );
		const before = ( await media.boundingBox() )!;
		await page.keyboard.press( 'ArrowRight' );
		await page.keyboard.press( 'ArrowDown' );
		await expect
			.poll( async () => ( await media.boundingBox() )!.x )
			.toBeGreaterThan( before.x );
		await expect
			.poll( async () => ( await media.boundingBox() )!.y )
			.toBeGreaterThan( before.y );
		await expect( slide ).toHaveAttribute( 'data-zenlightbox-index', '1' );
		await page.keyboard.press( 'Escape' );
		await isGone( page );
		await expect( page.locator( '#open' ) ).toBeFocused();
	} );

	for ( const key of [ 'Enter', 'Space' ] ) {
		test( `presses every button with ${ key }`, async ( { page } ) => {
			await openLoaded( page, AT.image, { toolbar: ALL_ZOOM } );
			await pressToolbar( page, async ( id ) => {
				await tool( page, id ).focus();
				await page.keyboard.press( key );
			} );
			await tool( page, 'zoom-in' ).click();
			const pan = part( page, 'pan-button' ).first();
			const media = current( page, '.zenlightbox-media' );
			const { y } = ( await media.boundingBox() )!;
			await pan.focus();
			await page.keyboard.press( key );
			await expect
				.poll( async () => ( await media.boundingBox() )!.y )
				.toBeLessThan( y );
			for ( const [ way, index ] of [
				[ 'next', 1 ],
				[ 'previous', 0 ],
			] as const ) {
				await part( page, `arrow--${ way }` ).focus();
				await page.keyboard.press( key );
				await isAt( page, index );
			}
			await part( page, 'close' ).focus();
			await page.keyboard.press( key );
			await isGone( page );
		} );
	}

	test( 'presses a thumbnail', async ( { page } ) => {
		await openState( page, 'thumbnails' );
		await part( page, 'thumbnail' ).nth( 1 ).focus();
		await page.keyboard.press( 'Enter' );
		await isAt( page, 1 );
	} );

	test( 'tries again after an error', async ( { page } ) => {
		await openState( page, 'error' );
		const count = async () =>
			( await readLog( page ) ).filter(
				( line ) => line === `error ${ AT.held } network`
			).length;
		expect( await count() ).toBe( 1 );
		await current( page, '.zenlightbox-error-retry' ).focus();
		await page.keyboard.press( 'Enter' );
		await expect.poll( count ).toBe( 2 );
	} );

	for ( const name of [ 'YouTube', 'Vimeo' ] as const ) {
		test( `plays ${ name }, and one Tab leaves the player`, async ( {
			page,
		} ) => {
			await openState( page, `${ name } before the press` );
			await page.keyboard.press( 'Tab' );
			await page.keyboard.press( 'Enter' );
			const frame = current( page, 'iframe' );
			await expect( frame.contentFrame().locator( 'p' ) ).toHaveText(
				'Player'
			);
			await frame.focus();
			await page.keyboard.press( 'Tab' );
			await expect( part( page, 'close' ) ).toBeFocused();
		} );
	}

	for ( const name of [ 'zoomed', 'long caption', 'thumbnails' ] as const ) {
		test( `Escape closes from every stop: ${ name }`, async ( {
			page,
		} ) => {
			test.slow();
			await openState( page, name );
			await dialog( page ).focus();
			// Up to one of each kind: the row of thumbnails has many alike.
			const { length } = ( await readStops( page ) ).filter(
				( { kind }, at, all ) =>
					kind < 7 || all[ at - 1 ]?.kind !== kind
			);
			expect( length ).toBeGreaterThan( 3 );
			for ( let stop = 1; stop <= length; stop++ ) {
				if ( stop > 1 ) {
					await openState( page, name );
					await dialog( page ).focus();
				}
				for ( let count = 0; count < stop; count++ ) {
					await page.keyboard.press( 'Tab' );
				}
				expect( ( await readFocus( page ) ).isStop ).toBe( true );
				await page.keyboard.press( 'Escape' );
				await isGone( page );
			}
		} );
	}
} );

test( 'one pointer that never drags does it all', async ( {
	page,
	baseURL,
} ) => {
	await loadDemo( page, baseURL! );
	await openLoaded( page, AT.image, { toolbar: ALL_ZOOM } );
	await part( page, 'arrow--next' ).click();
	await isAt( page, 1 );
	await part( page, 'arrow--previous' ).click();
	await isAt( page, 0 );
	await pressToolbar( page, ( id ) => tool( page, id ).click() );
	await tool( page, 'zoom-in' ).click();
	const media = current( page, '.zenlightbox-media' );
	const { y } = ( await media.boundingBox() )!;
	await part( page, 'pan-button' ).first().click();
	await expect
		.poll( async () => ( await media.boundingBox() )!.y )
		.toBeLessThan( y );
	if ( await hasModule( page, 'thumbnails' ) ) {
		const thumbnail = part( page, 'thumbnail' ).nth( 1 );
		if ( ! ( await thumbnail.isVisible() ) ) {
			await tool( page, 'thumbnails' ).click();
		}
		await thumbnail.click();
		await isAt( page, 1 );
	}
	await goTo( page, AT.image );
	await part( page, 'close' ).click();
	await isGone( page );
} );
