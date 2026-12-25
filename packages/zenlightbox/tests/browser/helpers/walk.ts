/**
 * Every state of the lightbox on demo/csp.html, one after the other. Each step
 * waits until its state is there: a walk that does nothing fails.
 *
 * It uses locators only and reads what the page wrote about itself, because a
 * strict policy may stop a script of the test. A state whose module is not in
 * the built file fails.
 */
import type { Page } from '@playwright/test';
import { expect } from './base.js';
import { PLAYERS } from './players.js';

/** The gallery of the page: what each item is, by its place. */
export const ITEMS = {
	image: 0,
	captionElement: 1,
	broken: 2,
	video: 3,
	youtube: 4,
	vimeo: 5,
	element: 6,
} as const;
const LAST = ITEMS.element;

/** Looks at a state while the lightbox is open and stands still. */
export type Look = ( page: Page ) => Promise< void >;
const looks = new WeakMap< Page, Look >();
const look = async ( page: Page ) => looks.get( page )?.( page );

/** Beside an image, where a press closes. */
const BESIDE = { x: 60, y: 600 };

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );
const button = ( page: Page, id: string ) =>
	dialog( page ).locator( `[data-zenlightbox-button="${ id }"]` );
const arrow = ( page: Page, name: 'next' | 'previous' ) =>
	dialog( page ).locator( `.zenlightbox-arrow--${ name }` );
const media = ( page: Page ) =>
	dialog( page ).locator( '.is-current .zenlightbox-media' );

/** Waits until the page has written this event since the last opening. */
const happens = ( page: Page, line: string, count = 1 ) =>
	expect(
		page.locator( '#demo-log' ).getByText( line, { exact: true } )
	).toHaveCount( count, { timeout: 10000 } );

async function open( page: Page, at: number = ITEMS.image ) {
	await page.locator( `[data-demo-open="${ at }"]` ).click();
	await expect( dialog( page ) ).toHaveClass( /\bis-open\b/ );
	await happens( page, `open ${ at }` );
}

async function isClosed( page: Page ) {
	await expect( dialog( page ) ).toHaveCount( 0 );
	await happens( page, 'close' );
}

async function close( page: Page ) {
	await look( page );
	await dialog( page ).locator( '.zenlightbox-close' ).click();
	await isClosed( page );
}

/** Opens an item and waits for its media. */
async function openLoaded( page: Page, at: number ) {
	await open( page, at );
	await happens( page, `load ${ at }` );
	await look( page );
}

/** Waits for the end of a move: a second one may be lost amid it. */
async function moves( page: Page, line: string ) {
	await happens( page, `change ${ line }` );
	await expect(
		page.locator( '#demo-log li', { hasText: /^settle / } ).last()
	).toHaveText( `settle ${ line.split( ' ' )[ 0 ] }` );
	await look( page );
}

async function drag( page: Page, from: number, to: number ) {
	await page.mouse.move( from, 400 );
	await page.mouse.down();
	await page.mouse.move( to, 400, { steps: 10 } );
	await page.mouse.up();
}

async function playInFrame( page: Page, name: keyof typeof PLAYERS ) {
	const at = ITEMS[ name ];
	const frame = dialog( page ).locator( 'iframe' );
	await openLoaded( page, at );
	await expect( frame ).toHaveCount( 0 );
	await dialog( page )
		.locator( '.is-current .zenlightbox-embed-play' )
		.click();
	await expect( frame ).toHaveAttribute(
		'src',
		new RegExp( `^${ PLAYERS[ name ] }/` )
	);
	await expect( frame.contentFrame().locator( 'p' ) ).toHaveText( 'Player' );
	await happens( page, `video ${ at } true` );
	await arrow( page, 'next' ).click();
	await moves( page, `${ at + 1 } button` );
	await happens( page, `video ${ at } false` );
	await expect( frame ).toHaveCount( 0 );
	await close( page );
}

interface State {
	/** The module that has to be in the built file. */
	readonly module?: string;
	/** The function that `window.ZenLightbox` has to have. */
	readonly needs?: string;
	run( page: Page ): Promise< void >;
}

/** Each one starts and ends with the lightbox closed. A new module adds its own. */
export const STATES: Readonly< Record< string, State > > = {
	'open from code and close in three ways': {
		async run( page ) {
			await openLoaded( page, ITEMS.image );
			await close( page );
			await open( page );
			await page.keyboard.press( 'Escape' );
			await isClosed( page );
			await openLoaded( page, ITEMS.image );
			await page.mouse.click( BESIDE.x, BESIDE.y );
			await isClosed( page );
		},
	},
	'open from a link': {
		needs: 'bindGallery',
		async run( page ) {
			await page.locator( '#demo-links a' ).last().click();
			await expect( dialog( page ) ).toHaveClass( /\bis-open\b/ );
			await happens( page, 'load 1' );
			await close( page );
		},
	},
	'next and previous by button, key and drag, around the ends': {
		async run( page ) {
			await openLoaded( page, ITEMS.image );
			await arrow( page, 'next' ).click();
			await moves( page, '1 button' );
			await arrow( page, 'previous' ).click();
			await moves( page, '0 button' );
			await page.keyboard.press( 'ArrowRight' );
			await moves( page, '1 key' );
			await page.keyboard.press( 'Home' );
			await moves( page, '0 key' );
			await page.keyboard.press( 'ArrowLeft' );
			await moves( page, `${ LAST } key` );
			await arrow( page, 'next' ).click();
			await happens( page, 'change 0 button', 2 );
			await expect(
				dialog( page ).locator(
					'.is-current[data-zenlightbox-index="0"]'
				)
			).toBeInViewport( { ratio: 0.99 } );
			// Over more than half of the stage, so a slow one moves too.
			await drag( page, 1040, 140 );
			await moves( page, '1 drag' );
			await close( page );
		},
	},
	'another list while it is open': {
		async run( page ) {
			await openLoaded( page, ITEMS.image );
			const slides = dialog( page ).locator( '.zenlightbox-slide' );
			await expect( slides ).toHaveCount( LAST + 1 );
			await page.keyboard.press( 'F8' );
			await expect( slides ).toHaveCount( 2 );
			await page.keyboard.press( 'ArrowRight' );
			await moves( page, '1 key' );
			await close( page );
			// The next state wants the first list back.
			await page.keyboard.press( 'F9' );
		},
	},
	'a broken image and another try': {
		async run( page ) {
			await open( page, ITEMS.broken );
			const line = `error ${ ITEMS.broken } network`;
			await happens( page, line );
			await dialog( page )
				.locator( '.is-current .zenlightbox-error-retry' )
				.click();
			await happens( page, line, 2 );
			await expect(
				dialog( page ).locator( '.is-current .zenlightbox-error-text' )
			).toBeVisible();
			await close( page );
		},
	},
	'an element of the page': {
		async run( page ) {
			await open( page, ITEMS.element );
			await happens( page, `load ${ ITEMS.element }` );
			await expect(
				dialog( page ).locator( '.is-current .demo-element' )
			).toBeVisible();
			await close( page );
		},
	},
	'destroy() while it is open': {
		async run( page ) {
			await open( page );
			await page.keyboard.press( 'F9' );
			await expect( dialog( page ) ).toHaveCount( 0 );
			await happens( page, 'destroy' );
			// Another one works.
			await openLoaded( page, ITEMS.image );
			await close( page );
		},
	},
	'a button of the page in the toolbar': {
		needs: 'createSvg',
		async run( page ) {
			await open( page );
			await expect(
				button( page, 'mark' ).locator( 'svg' )
			).toBeVisible();
			await button( page, 'mark' ).click();
			await happens( page, 'mark' );
			await close( page );
		},
	},
	counter: {
		module: 'counter',
		async run( page ) {
			await open( page );
			await expect(
				dialog( page ).locator( '.zenlightbox-counter' )
			).toContainText( String( LAST + 1 ) );
			await close( page );
		},
	},
	'a caption as text and as an element': {
		module: 'caption',
		async run( page ) {
			await open( page );
			const caption = dialog( page ).locator( '.zenlightbox-caption' );
			await expect( caption ).toHaveText( '<b>Text</b> and no markup' );
			await arrow( page, 'next' ).click();
			await moves( page, '1 button' );
			await expect( caption.locator( 'em' ) ).toHaveText(
				'the demo page'
			);
			await close( page );
		},
	},
	thumbnails: {
		module: 'thumbnails',
		async run( page ) {
			await open( page );
			const thumbnail = dialog( page ).locator(
				'.zenlightbox-thumbnail'
			);
			await expect( thumbnail ).toHaveCount( LAST + 1 );
			await thumbnail.nth( 1 ).click();
			await moves( page, '1 thumbnail' );
			await expect( thumbnail.nth( 1 ) ).toHaveAttribute(
				'aria-current',
				'true'
			);
			await close( page );
		},
	},
	'zoom by button, key, click and wheel, and pan': {
		module: 'zoom',
		async run( page ) {
			await openLoaded( page, ITEMS.image );
			const isZoomed = () =>
				expect( dialog( page ) ).toHaveClass( /\bis-zoomed\b/ );
			const isFitted = async () => {
				await expect( dialog( page ) ).not.toHaveClass(
					/\bis-zoomed\b/
				);
				await expect( media( page ) ).toHaveCSS( 'transform', 'none' );
			};
			await isFitted();
			await button( page, 'zoom-in' ).click();
			await isZoomed();
			// The value came through a custom property.
			await expect( media( page ) ).toHaveCSS( 'transform', /^matrix/ );
			// One of the four has room to go.
			await dialog( page )
				.locator( '.zenlightbox-pan-button:enabled' )
				.first()
				.click();
			await page.keyboard.press( 'ArrowRight' );
			await page.keyboard.press( '0' );
			await isFitted();
			await page.keyboard.press( '+' );
			await isZoomed();
			await button( page, 'zoom-out' ).click();
			await isFitted();
			await media( page ).click();
			await isZoomed();
			await media( page ).click();
			await isFitted();
			await media( page ).hover();
			await page.keyboard.down( 'Control' );
			await page.mouse.wheel( 0, -200 );
			await page.keyboard.up( 'Control' );
			await isZoomed();
			await close( page );
		},
	},
	slideshow: {
		module: 'slideshow',
		async run( page ) {
			await openLoaded( page, ITEMS.image );
			await button( page, 'slideshow' ).click();
			await expect( dialog( page ) ).toHaveClass( /\bis-playing\b/ );
			await happens( page, 'change 1 slideshow' );
			await button( page, 'slideshow' ).click();
			await expect( dialog( page ) ).not.toHaveClass( /\bis-playing\b/ );
			await close( page );
		},
	},
	fullscreen: {
		module: 'fullscreen',
		async run( page ) {
			await open( page );
			await button( page, 'fullscreen' ).click();
			await expect( dialog( page ) ).toHaveClass( /\bis-fullscreen\b/ );
			await button( page, 'fullscreen' ).click();
			await expect( dialog( page ) ).not.toHaveClass(
				/\bis-fullscreen\b/
			);
			await close( page );
		},
	},
	'controls that fade': {
		module: 'idle',
		async run( page ) {
			await open( page );
			await page.mouse.move( 640, 400 );
			await expect( dialog( page ) ).toHaveClass( /\bis-idle\b/, {
				timeout: 10000,
			} );
			await page.mouse.move( 600, 400 );
			await expect( dialog( page ) ).not.toHaveClass( /\bis-idle\b/ );
			await close( page );
		},
	},
	'a video file': {
		module: 'video',
		async run( page ) {
			await openLoaded( page, ITEMS.video );
			await page.keyboard.press( 'F7' );
			await happens( page, `video ${ ITEMS.video } true` );
			await arrow( page, 'next' ).click();
			await moves( page, `${ ITEMS.video + 1 } button` );
			await expect(
				page
					.locator( '#demo-log' )
					.getByText( `video ${ ITEMS.video } false`, {
						exact: true,
					} )
			).not.toHaveCount( 0 );
			await close( page );
		},
	},
	'both video hosts': {
		module: 'embed',
		async run( page ) {
			await playInFrame( page, 'youtube' );
			await playInFrame( page, 'vimeo' );
		},
	},
};

/** Words that the page wrote into an output. */
const words = async ( page: Page, id: string ) =>
	( ( await page.locator( `#${ id }` ).textContent() ) ?? '' )
		.split( ' ' )
		.filter( Boolean );

/** The modules of the built file that no state walks. */
export async function findUnwalked( page: Page ) {
	const walked = Object.values( STATES ).map( ( { module } ) => module );
	return ( await words( page, 'demo-modules' ) ).filter(
		( name ) => ! walked.includes( name )
	);
}

/**
 * Walks one state. `onLook` is called after each opening and move and before each
 * closing, so a check that runs there also sees what a later module adds with its
 * state.
 */
export async function walkState( page: Page, name: string, onLook?: Look ) {
	const { module, needs, run } = STATES[ name ]!;
	if ( module ) {
		expect( await words( page, 'demo-modules' ) ).toContain( module );
	}
	if ( needs ) {
		expect( await words( page, 'demo-functions' ) ).toContain( needs );
	}
	if ( onLook ) {
		looks.set( page, onLook );
	}
	try {
		await run( page );
	} finally {
		looks.delete( page );
	}
}

/** Walks them all on one page, or some. */
export async function walkEveryState(
	page: Page,
	names: readonly string[] = Object.keys( STATES )
) {
	for ( const name of names ) {
		await walkState( page, name );
	}
}
