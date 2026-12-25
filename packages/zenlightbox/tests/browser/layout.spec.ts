/**
 * The layout of the open dialog with every module on: small windows, large text,
 * wide spacing and both directions. The same rules hold in every cell of the
 * grid. A module that comes later is measured with no change here.
 */
import type { Page } from '@playwright/test';
import { expect, test } from './helpers/base.js';
import {
	controlBoxes,
	expectInsideViewport,
	expectNoOverlap,
	meet,
	setTextSize,
} from './helpers/layout.js';
import {
	current,
	type DialogState,
	loadDemo,
	openState,
	tool,
} from './helpers/states.js';

const VIEWPORTS = [
	[ 1280, 900 ],
	[ 768, 1024 ],
	[ 320, 480 ],
	[ 568, 320 ],
] as const;
/** The first one also has the thumbnails, as soon as there are some. */
const STATES = [
	'image with a caption',
	'long caption',
	'zoomed',
	'video file',
	'YouTube before the press',
	'element',
	'error',
] as const satisfies readonly DialogState[];
/** The page from right to left has images only. */
const IMAGE_STATES: readonly DialogState[] = STATES.slice( 0, 3 );

/** The values of WCAG 1.4.12. */
const SPACING =
	'.zenlightbox * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important }';
const TARGET = 44;
const MIN_STAGE_HEIGHT = 120;

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );
const part = ( page: Page, name: string ) =>
	dialog( page ).locator( `.zenlightbox-${ name }` );

/** The size of the text of the counter and of the caption, where there is one. */
const readTextSizes = ( page: Page ) =>
	dialog( page )
		.locator( '.zenlightbox-counter, .zenlightbox-caption' )
		.evaluateAll( ( nodes ) =>
			nodes.map( ( node ) =>
				parseFloat( getComputedStyle( node ).fontSize )
			)
		);

/** What the text and the stage have for themselves. */
const readRoom = ( page: Page ) =>
	dialog( page ).evaluate( ( node ) => {
		const find = ( name: string ) =>
			node.querySelector< HTMLElement >( `.zenlightbox-${ name }` );
		const counter = find( 'counter' );
		const caption = find( 'caption' );
		const media = node
			.querySelector(
				'.is-current :is(.zenlightbox-video, .zenlightbox-embed)'
			)
			?.getBoundingClientRect()
			.toJSON();
		return {
			counter: counter && counter.scrollWidth - counter.clientWidth,
			caption: caption?.checkVisibility()
				? {
						isWide: caption.scrollWidth > caption.clientWidth + 1,
						isLong: caption.scrollHeight > caption.clientHeight + 1,
						overflow: getComputedStyle( caption ).overflowY,
						tabIndex: caption.getAttribute( 'tabindex' ),
						name: caption.getAttribute( 'aria-label' ),
				  }
				: null,
			stage: find( 'stage' )!.getBoundingClientRect().height,
			media: media as
				| { x: number; y: number; width: number; height: number }
				| undefined,
		};
	} );

/** The arrows that lie over a line of the message of an error. */
const readTextUnderArrows = ( page: Page ) =>
	dialog( page ).evaluate( ( node ) => {
		const text = node.querySelector(
			'.is-current .zenlightbox-error-text'
		);
		if ( ! text ) {
			return [];
		}
		// The lines themselves: the box of the text may be wider.
		const range = document.createRange();
		range.selectNodeContents( text );
		const lines = [ ...range.getClientRects() ];
		return [ ...node.querySelectorAll( '.zenlightbox-arrow' ) ]
			.filter( ( arrow ) => {
				const box = arrow.getBoundingClientRect();
				return lines.some(
					( line ) =>
						line.right > box.left + 0.5 &&
						line.left < box.right - 0.5 &&
						line.bottom > box.top + 0.5 &&
						line.top < box.bottom - 0.5
				);
			} )
			.map( ( arrow ) => arrow.getAttribute( 'aria-label' ) );
	} );

/**
 * The player before the press and the message of an error stay inside the stage,
 * and their button and text inside them. What does not fit scrolls: focus brings
 * the button into sight, and the arrow keys the text, from its first line to its
 * last.
 */
async function expectTextInReach( page: Page ) {
	const block = dialog( page ).locator(
		'.is-current :is(.zenlightbox-embed, .zenlightbox-error)'
	);
	if ( ! ( await block.count() ) ) {
		return;
	}
	const read = () =>
		block.evaluate( ( node ) => {
			const rect = ( of: Element ) => of.getBoundingClientRect();
			const stage = rect( node.closest( '.zenlightbox-stage' )! );
			const box = rect( node );
			const button = rect( node.querySelector( 'button' )! );
			const text = rect( node.querySelector( 'p' )! );
			const isIn = ( edge: number ) =>
				edge >= box.top - 0.5 && edge <= box.bottom + 0.5;
			return {
				block:
					box.top >= stage.top - 0.5 &&
					box.bottom <= stage.bottom + 0.5,
				button: isIn( button.top ) && isIn( button.bottom ),
				start: isIn( text.top ),
				end: isIn( text.bottom ),
			};
		} );
	const parts = await read();
	expect( parts.block, 'the block is inside the stage' ).toBe( true );
	if ( parts.button && parts.start && parts.end ) {
		return;
	}
	const isSeen = ( name: 'button' | 'start' | 'end' ) =>
		expect
			.poll( async () => ( await read() )[ name ], `sees the ${ name }` )
			.toBe( true );
	await expect( block ).toHaveCSS( 'touch-action', 'pan-y' );
	await dialog( page ).focus();
	await page.keyboard.press( 'Tab' );
	if ( page.context().browser()!.browserType().name() === 'firefox' ) {
		// Every box that scrolls is a stop of its own there.
		await expect( block ).toBeFocused();
		await page.keyboard.press( 'Tab' );
	}
	await expect( block.locator( 'button' ) ).toBeFocused();
	await isSeen( 'button' );
	const press = async ( key: string ) => {
		for ( let count = 0; count < 10; count++ ) {
			await page.keyboard.press( key );
		}
	};
	await press( 'ArrowDown' );
	await isSeen( 'end' );
	await press( 'ArrowUp' );
	await isSeen( 'button' );
	await isSeen( 'start' );
}

/** Every stop, reached with Tab, can be seen where its middle is. */
async function expectFocusInSight( page: Page ) {
	await dialog( page ).focus();
	const hidden: string[] = [];
	let count = 0;
	for ( ; count < 40; count++ ) {
		await page.keyboard.press( 'Tab' );
		const stop = await page.evaluate( () => {
			const node = document.activeElement!;
			if ( ! node.matches( 'dialog *' ) ) {
				return null;
			}
			const { x, y, width, height } = node.getBoundingClientRect();
			const top = document.elementFromPoint(
				x + width / 2,
				y + height / 2
			);
			return {
				name: node.getAttribute( 'aria-label' ) ?? node.localName,
				isSeen: node.contains( top ),
			};
		} );
		if ( ! stop ) {
			break;
		}
		if ( ! stop.isSeen ) {
			hidden.push( stop.name );
		}
	}
	expect( count, 'stops' ).toBeGreaterThan( 1 );
	expect( hidden, 'stops that something covers' ).toEqual( [] );
}

/** The rules of every cell. */
async function checkLayout( page: Page ) {
	const boxes = await controlBoxes( page );
	const small = boxes.filter(
		( { isButton, width, height } ) =>
			isButton && Math.min( width, height ) < TARGET - 0.01
	);
	expect( small, 'targets that are too small' ).toEqual( [] );
	expectNoOverlap( boxes );
	await expectInsideViewport( page, boxes );

	const room = await readRoom( page );
	if ( room.counter !== null ) {
		expect( room.counter, 'what the counter hides' ).toBeLessThanOrEqual(
			0
		);
	}
	if ( room.caption ) {
		expect( room.caption.isWide, 'a caption that is cut off' ).toBe(
			false
		);
		if ( room.caption.isLong ) {
			expect( room.caption ).toMatchObject( {
				overflow: expect.stringMatching( /auto|scroll/ ),
				tabIndex: '0',
				name: 'Caption',
			} );
		}
	}
	expect( room.stage, 'height of the stage' ).toBeGreaterThanOrEqual(
		MIN_STAGE_HEIGHT
	);
	// On a stage below 600 pixels the arrows lie over the middle of the sides of
	// a video file. That is meant: beside it the video would be too small, and the
	// controls of the browser at its lower edge stay free (#1583).
	const isOverMeant =
		page.viewportSize()!.width < 600 &&
		( await part( page, 'video' )
			.and( page.locator( '.is-current *' ) )
			.count() ) > 0;
	const isArrow = ( name: string ) => name === 'Previous' || name === 'Next';
	if ( room.media ) {
		const media = { ...room.media, name: 'media', isButton: false };
		// The play button belongs to the player.
		const own = await dialog( page )
			.locator( '.is-current button:visible' )
			.evaluateAll( ( nodes ) =>
				nodes.map( ( node ) => node.getAttribute( 'aria-label' ) )
			);
		expect(
			boxes.filter(
				( box ) =>
					! own.includes( box.name ) &&
					! ( isOverMeant && isArrow( box.name ) ) &&
					meet( box, media )
			),
			'controls over the media'
		).toEqual( [] );
	}

	expect(
		await readTextUnderArrows( page ),
		'arrows over the message of an error'
	).toEqual( [] );
	await expectTextInReach( page );

	const row = part( page, 'thumbnails' );
	if ( await row.isVisible() ) {
		const thumbnails = await row
			.locator( 'button' )
			.evaluateAll( ( nodes ) =>
				nodes.map( ( node ) => {
					const { width, height } = node.getBoundingClientRect();
					return Math.min( width, height );
				} )
			);
		expect( Math.min( ...thumbnails ) ).toBeGreaterThanOrEqual(
			TARGET - 0.01
		);
		const place = ( await row.boundingBox() )!;
		await expect
			.poll( async () => {
				const box = ( await row
					.locator( '[aria-current="true"]' )
					.boundingBox() )!;
				return (
					box.x >= place.x - 1 &&
					box.y >= place.y - 1 &&
					box.x + box.width <= place.x + place.width + 1 &&
					box.y + box.height <= place.y + place.height + 1
				);
			} )
			.toBe( true );
	}
	await expectFocusInSight( page );
}

interface Cell {
	readonly viewport: ( typeof VIEWPORTS )[ number ];
	readonly percent: 100 | 200;
	readonly isSpaced: boolean;
	readonly dir: 'ltr' | 'rtl';
	readonly state: DialogState;
	readonly path?: string;
}

function measure( cell: Cell ) {
	const { viewport, percent, isSpaced, dir, state, path } = cell;
	const title = [
		viewport.join( 'x' ),
		`${ percent }%`,
		...( isSpaced ? [ 'spaced' ] : [] ),
		dir,
		state,
	].join( ', ' );
	test( title, async ( { page, baseURL } ) => {
		const [ width, height ] = viewport;
		await page.setViewportSize( { width, height } );
		await loadDemo( page, baseURL!, path );
		await setTextSize( page, percent );
		if ( isSpaced ) {
			await page.addStyleTag( { content: SPACING } );
		}
		await openState( page, state, { dir } );
		await expect( dialog( page ) ).toHaveCSS( 'direction', dir );
		if ( percent === 200 ) {
			const large = await readTextSizes( page );
			await setTextSize( page, 100 );
			const normal = await readTextSizes( page );
			await setTextSize( page, percent );
			expect( normal.length ).toBeGreaterThan( 0 );
			expect( large ).toEqual( normal.map( ( size ) => size * 2 ) );
		}
		await checkLayout( page );
		// The row starts hidden in a low window.
		const toggle = tool( page, 'thumbnails' );
		const row = part( page, 'thumbnails' );
		if ( ( await toggle.count() ) && ! ( await row.isVisible() ) ) {
			expect( height ).toBeLessThan( 480 );
			if ( state === 'YouTube before the press' ) {
				// The player needs the room of the row.
				await expect( toggle ).toBeDisabled();
				return;
			}
			await toggle.click();
			await expect( toggle ).toHaveAccessibleName( 'Hide thumbnails' );
			if ( state === 'zoomed' ) {
				// The new size of the stage ended the zoom.
				await expect( dialog( page ) ).not.toHaveClass(
					/\bis-zoomed\b/
				);
				await tool( page, 'zoom-in' ).click();
				await expect( part( page, 'pan' ) ).toBeVisible();
			}
			await checkLayout( page );
		}
	} );
}

const CONDITIONS = VIEWPORTS.flatMap( ( viewport ) =>
	( [ 100, 200 ] as const ).flatMap( ( percent ) =>
		[ false, true ].map( ( isSpaced ) => ( {
			viewport,
			percent,
			isSpaced,
		} ) )
	)
);

test.describe( 'the layout holds:', () => {
	for ( const condition of CONDITIONS ) {
		for ( const dir of [ 'ltr', 'rtl' ] as const ) {
			for ( const state of STATES ) {
				measure( { ...condition, dir, state } );
			}
		}
	}
} );

test.describe( 'the layout holds on a page from right to left:', () => {
	for ( const condition of CONDITIONS ) {
		for ( const state of IMAGE_STATES ) {
			measure( {
				...condition,
				dir: 'rtl',
				state,
				path: '/demo/rtl.html',
			} );
		}
	}
} );

test.describe( 'the helpers see', () => {
	test.beforeEach( async ( { page, baseURL } ) => {
		await loadDemo( page, baseURL! );
		await openState( page, 'image with a caption' );
	} );

	test( 'a button that lies on another', async ( { page } ) => {
		expectNoOverlap( await controlBoxes( page ) );
		await page.addStyleTag( {
			content:
				'.zenlightbox .zenlightbox-close { position: fixed; inset: 16px auto auto 80px }',
		} );
		const boxes = await controlBoxes( page );
		expect( () => expectNoOverlap( boxes ) ).toThrow( 'Close' );
	} );

	test( 'a control that leaves the window', async ( { page } ) => {
		await expectInsideViewport( page, await controlBoxes( page ) );
		await page.addStyleTag( {
			content:
				'.zenlightbox .zenlightbox-counter { flex: none; inline-size: 2000px; max-inline-size: none }',
		} );
		const boxes = await controlBoxes( page );
		await expect( expectInsideViewport( page, boxes ) ).rejects.toThrow(
			'outside the window'
		);
	} );
} );

test( 'a page cannot make a button smaller than 24 pixels', async ( {
	page,
	baseURL,
} ) => {
	await loadDemo( page, baseURL! );
	await page.addStyleTag( {
		content: '.zenlightbox { --zenlightbox-control-size: 10px }',
	} );
	for ( const state of [
		'zoomed',
		'YouTube before the press',
		'error',
	] as const ) {
		await openState( page, state );
		const buttons = ( await controlBoxes( page ) ).filter(
			( { isButton } ) => isButton
		);
		expect(
			buttons.filter(
				( { width, height } ) => Math.min( width, height ) < 23.99
			),
			state
		).toEqual( [] );
		await page.keyboard.press( 'Escape' );
		await expect( dialog( page ) ).toHaveCount( 0 );
	}
} );

for ( const [ width, height ] of VIEWPORTS ) {
	test( `a long message leaves its button in sight: ${ width }x${ height }`, async ( {
		page,
		baseURL,
	} ) => {
		await page.setViewportSize( { width, height } );
		await loadDemo( page, baseURL! );
		await setTextSize( page, 200 );
		// Longer than the English one, as in some languages.
		await openState( page, 'error', {
			labels: { error: 'This item could not be loaded. '.repeat( 4 ) },
		} );
		await checkLayout( page );
		const toggle = tool( page, 'thumbnails' );
		if ( height < 480 ) {
			await toggle.click();
			await expect( part( page, 'thumbnails' ) ).toBeVisible();
			await expect(
				current( page, '.zenlightbox-error-retry' )
			).toBeInViewport( { ratio: 0.99 } );
			await checkLayout( page );
		}
	} );
}

test( 'the toolbar wraps in a narrow window', async ( { page, baseURL } ) => {
	await page.setViewportSize( { width: 320, height: 480 } );
	await loadDemo( page, baseURL! );
	await openState( page, 'image with a caption' );
	// Four of the five default ones are enough for it. The fifth is #1571.
	expect(
		await dialog( page )
			.locator( '[data-zenlightbox-button]:visible' )
			.count()
	).toBeGreaterThan( 3 );
	const tops = await dialog( page )
		.locator( '.zenlightbox-toolbar > :visible' )
		.evaluateAll( ( nodes ) =>
			nodes.map( ( node ) => {
				const { y, height } = node.getBoundingClientRect();
				return Math.round( y + height / 2 );
			} )
		);
	expect( new Set( tops ).size ).toBeGreaterThan( 1 );
} );
