/**
 * The states of the open dialog that the accessibility and the layout tests look
 * at. Each stays open and has asserted that it is there.
 *
 * Every module of the built file is on, so a later one is in every state. A
 * state whose own module is missing fails.
 */
import type { Page } from '@playwright/test';
import type {} from '../../../src/global.js';
import type {
	ZenLightboxInstance,
	ZenLightboxOptions,
} from '../../../src/index.js';
import { expect, expectFailures } from './base.js';
import { opened } from './layout.js';
import { answerPlayers, BROKEN, PLAYERS } from './players.js';

const FILES = '/tests/fixtures/';
/** Gets no answer before releaseHeld(). */
const HELD = `${ FILES }held.png`;

const grid = ( number: number ) => ( {
	src: `${ FILES }grid-${ number }.png`,
	thumb: `${ FILES }grid-${ number }-small.png`,
	width: 1600,
	height: 1200,
} );

/** The place of each item in ITEMS. */
export const AT = {
	image: 0,
	altOnly: 1,
	bare: 2,
	longCaption: 3,
	video: 4,
	youtube: 5,
	vimeo: 6,
	element: 7,
	held: 8,
	broken: 9,
} as const;

interface Item {
	readonly type?: 'image' | 'video' | 'youtube' | 'vimeo' | 'element';
	readonly src?: string;
	readonly videoId?: string;
	readonly alt?: string;
	readonly caption?: string;
	readonly [ key: string ]: unknown;
}
export const ITEMS: readonly Item[] = [
	{ ...grid( 1 ), alt: 'Grid 1', caption: 'Twelve numbered cells' },
	{ ...grid( 2 ), alt: 'Grid 2' },
	grid( 3 ),
	{
		...grid( 4 ),
		alt: 'Grid 4',
		caption: 'A caption that is much longer than its place. '
			.repeat( 60 )
			.trim(),
	},
	{
		type: 'video',
		src: `${ FILES }clip.webm`,
		width: 320,
		height: 180,
		alt: 'A yellow bar that moves',
		caption: 'A short clip',
		tracks: [
			{
				src: `${ FILES }captions.vtt`,
				srclang: 'en',
				label: 'English',
				default: true,
			},
		],
	},
	{
		type: 'youtube',
		videoId: 'aB3_-xYz901',
		alt: 'First film',
		poster: `${ FILES }wide.png`,
	},
	{ type: 'vimeo', videoId: '76979871', alt: 'Second film' },
	{ type: 'element', alt: 'A tall card' },
	{ src: HELD, alt: 'Held' },
	{ src: BROKEN, alt: 'Broken' },
];

/** What openGallery() leaves on the page. */
interface Opened {
	readonly state: {
		readonly lightbox: ZenLightboxInstance;
		/** Events, such as "load 0" or "change 1 button". */
		readonly log: string[];
		/** Every text that came into the live region. */
		readonly said: string[];
	};
}

/** Options that can be sent to the page. */
type Given = Pick<
	ZenLightboxOptions,
	'dir' | 'labels' | 'loop' | 'preload'
> & {
	readonly toolbar?: readonly string[];
	// Of modules that come later.
	readonly slideshowInterval?: number;
	readonly idle?: boolean;
	readonly idleDelay?: number;
};

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );
/** The item that is shown, or a part of it. */
export const current = ( page: Page, name = '' ) =>
	dialog( page ).locator( `.zenlightbox-slide.is-current ${ name }`.trim() );
/** A button of the toolbar, by its ID. */
export const tool = ( page: Page, id: string ) =>
	dialog( page ).locator( `[data-zenlightbox-button="${ id }"]` );

export const readLog = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Opened ).state.log );
export const readSaid = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Opened ).state.said );
export const goTo = ( page: Page, index: number ) =>
	page.evaluate(
		( at ) => ( window as unknown as Opened ).state.lightbox.goTo( at ),
		index
	);
export const readIndex = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Opened ).state.lightbox.index );

/** Whether the built file has a module. */
export const hasModule = ( page: Page, name: string ) =>
	page.evaluate(
		( wanted ) =>
			window.ZenLightbox.allModules.some(
				( { name: found } ) => found === wanted
			),
		name
	);

const releases = new WeakMap< Page, () => void >();
/** Answers the held image, with a 404. */
export const releaseHeld = ( page: Page ) => releases.get( page )?.();

/** Loads a page of the demo, with an answer for each address of the items. */
export async function loadDemo(
	page: Page,
	baseURL: string,
	path = '/demo/index.html'
) {
	await answerPlayers( page, baseURL );
	expectFailures( HELD );
	const released = new Promise< void >( ( done ) => {
		releases.set( page, done );
	} );
	await page.route( `**${ HELD }`, async ( route ) => {
		await released;
		await route.fulfill( { status: 404, body: 'No' } );
	} );
	// Every box and colour is at its end at once.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( path );
}

/** Opens items of the list, all of them unless `items` says which. */
export async function openGallery(
	page: Page,
	at: number,
	options: Given = {},
	items: readonly Item[] = ITEMS
) {
	await page.evaluate(
		( [ list, index, more ] ) => {
			const { allModules, createLightbox } = window.ZenLightbox;
			// Higher than every window, so its box scrolls.
			const card = document.createElement( 'div' );
			card.className = 'demo-card';
			card.style.height = '3000px';
			card.textContent = 'An element of the page';
			const lightbox = createLightbox( {
				...Object.fromEntries(
					allModules.map( ( { name } ) => [ name, true ] )
				),
				// The controls would go while a test looks at them.
				idle: false,
				...more,
				items: list.map( ( item ) =>
					item.type === 'element' ? { ...item, element: card } : item
				),
			} as unknown as ZenLightboxOptions );
			const log: string[] = [];
			const said: string[] = [];
			Object.assign( window, { state: { lightbox, log, said } } );
			lightbox.on( 'load', ( { detail } ) => {
				log.push( `load ${ detail.index }` );
			} );
			lightbox.on( 'error', ( { detail } ) => {
				log.push( `error ${ detail.index } ${ detail.reason }` );
			} );
			lightbox.on( 'change', ( { detail } ) => {
				log.push( `change ${ detail.index } ${ detail.cause }` );
			} );
			lightbox.on( 'open', () => {
				const region = document.querySelector( '.zenlightbox-live' )!;
				new MutationObserver( () =>
					said.push( region.textContent! )
				).observe( region, {
					characterData: true,
					childList: true,
					subtree: true,
				} );
			} );
			const opener = document.getElementById( 'open' )!;
			opener.focus();
			lightbox.open( index, { opener } );
		},
		[ items, at, options ] as const
	);
	await expect( dialog( page ) ).toHaveClass( /\bis-open\b/ );
	await opened( page );
}

const isLoaded = ( page: Page ) =>
	expect( current( page ) ).toHaveClass( /\bis-loaded\b/, {
		timeout: 10000,
	} );

/** Opens an item and waits until it is shown. */
export async function openLoaded(
	page: Page,
	at: number,
	options: Given = {}
) {
	await openGallery( page, at, options );
	await isLoaded( page );
}

async function openPlayer(
	page: Page,
	name: keyof typeof PLAYERS,
	options: Given,
	isPlaying: boolean
) {
	await openLoaded( page, AT[ name ], options );
	const play = current( page, '.zenlightbox-embed-play' );
	await expect( play ).toBeVisible();
	if ( isPlaying ) {
		await play.click();
		await expect(
			current( page, 'iframe' ).contentFrame().locator( 'p' )
		).toHaveText( 'Player' );
	}
}

interface State {
	/** The module that has to be in the built file. */
	readonly module?: string;
	open( page: Page, options: Given ): Promise< void >;
}

const hasClass = ( page: Page, name: string ) =>
	expect( dialog( page ) ).toHaveClass( new RegExp( `\\b${ name }\\b` ) );

const STATES = {
	'image with a caption': {
		async open( page, options ) {
			await openLoaded( page, AT.image, options );
			await expect(
				dialog( page ).locator( '.zenlightbox-caption' )
			).toBeVisible();
		},
	},
	'single item': {
		async open( page, options ) {
			await openGallery( page, 0, options, ITEMS.slice( 0, 1 ) );
			await isLoaded( page );
			await hasClass( page, 'is-single' );
		},
	},
	'long caption': {
		async open( page, options ) {
			await openLoaded( page, AT.longCaption, options );
			await expect(
				dialog( page ).locator( '.zenlightbox-caption' )
			).toHaveAttribute( 'tabindex', '0' );
		},
	},
	zoomed: {
		async open( page, options ) {
			await openLoaded( page, AT.image, options );
			await tool( page, 'zoom-in' ).click();
			await hasClass( page, 'is-zoomed' );
			await expect(
				dialog( page ).locator( '.zenlightbox-pan' )
			).toBeVisible();
		},
	},
	thumbnails: {
		module: 'thumbnails',
		async open( page, options ) {
			await openLoaded( page, AT.image, options );
			const row = dialog( page ).locator( '.zenlightbox-thumbnails' );
			// It starts hidden in a low window.
			if ( ! ( await row.isVisible() ) ) {
				await tool( page, 'thumbnails' ).click();
			}
			await expect( row ).toBeVisible();
		},
	},
	'slideshow playing': {
		module: 'slideshow',
		async open( page, options ) {
			// It stays on this item while a test looks at it.
			await openLoaded( page, AT.image, {
				slideshowInterval: 30000,
				...options,
			} );
			await tool( page, 'slideshow' ).click();
			await hasClass( page, 'is-playing' );
		},
	},
	fullscreen: {
		module: 'fullscreen',
		async open( page, options ) {
			await openLoaded( page, AT.image, options );
			await tool( page, 'fullscreen' ).click();
			await hasClass( page, 'is-fullscreen' );
		},
	},
	'controls faded': {
		module: 'idle',
		async open( page, options ) {
			// Nothing fades for a visitor who asked for less motion.
			await page.emulateMedia( { reducedMotion: 'no-preference' } );
			await openLoaded( page, AT.image, {
				...options,
				idle: true,
				idleDelay: 1000,
			} );
			await page.mouse.move( 200, 200 );
			await hasClass( page, 'is-idle' );
			await expect(
				dialog( page ).locator( '.zenlightbox-toolbar' )
			).toHaveCSS( 'opacity', '0.01' );
		},
	},
	'video file': {
		module: 'video',
		async open( page, options ) {
			await openLoaded( page, AT.video, options );
			await expect( current( page, '.zenlightbox-video' ) ).toBeVisible();
		},
	},
	'YouTube before the press': {
		module: 'embed',
		open: ( page, options ) =>
			openPlayer( page, 'youtube', options, false ),
	},
	'YouTube player': {
		module: 'embed',
		open: ( page, options ) => openPlayer( page, 'youtube', options, true ),
	},
	'Vimeo before the press': {
		module: 'embed',
		open: ( page, options ) => openPlayer( page, 'vimeo', options, false ),
	},
	'Vimeo player': {
		module: 'embed',
		open: ( page, options ) => openPlayer( page, 'vimeo', options, true ),
	},
	element: {
		async open( page, options ) {
			await openLoaded( page, AT.element, options );
			await expect(
				current( page ).getByText( 'An element of the page' )
			).toBeVisible();
			await expect(
				current( page, '.zenlightbox-element' )
			).toHaveAttribute( 'tabindex', '0' );
		},
	},
	loading: {
		async open( page, options ) {
			await openGallery( page, AT.held, options );
			await expect(
				current( page, '.zenlightbox-loader' )
			).toBeVisible();
		},
	},
	error: {
		async open( page, options ) {
			await openGallery( page, AT.held, options );
			releaseHeld( page );
			await expect( current( page ) ).toHaveClass( /\bis-error\b/ );
			await expect(
				current( page, '.zenlightbox-error-retry' )
			).toBeVisible();
		},
	},
} satisfies Readonly< Record< string, State > >;

export type DialogState = keyof typeof STATES;
export const DIALOG_STATES = Object.keys( STATES ) as DialogState[];

/** Opens the dialog in a state. The page comes from loadDemo(). */
export async function openState(
	page: Page,
	name: DialogState,
	options: Given = {}
) {
	const { module, open }: State = STATES[ name ];
	if ( module ) {
		expect( await hasModule( page, module ), `module ${ module }` ).toBe(
			true
		);
	}
	await open( page, options );
}
