import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	createLightbox,
	type ZenLightboxInstance,
	type ZenLightboxOptions,
} from '../../src/index.js';
import { hasKeyboardFocus } from '../../src/core/focus.js';
import type { ModuleApi } from '../../src/core/module.js';
import { slideshow } from '../../src/modules/slideshow.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

// No browser tells jsdom where focus came from.
vi.mock( '../../src/core/focus.js', async ( load ) => ( {
	...( await load< object >() ),
	hasKeyboardFocus: vi.fn(),
} ) );
const isKeyboard = vi.mocked( hasKeyboardFocus );

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;
let isHidden = false;

beforeEach( () => {
	vi.useFakeTimers( { toFake: [ 'setTimeout', 'clearTimeout' ] } );
	errors.mockReset();
	warnings.mockReset();
	isKeyboard.mockReset().mockReturnValue( false );
	isHidden = false;
	Object.defineProperty( Document.prototype, 'hidden', {
		configurable: true,
		get: () => isHidden,
	} );
	leaks = watchLeaks();
} );
afterEach( () => {
	// The stand-in of the dialog sends `close` later, and jsdom has a timer of
	// its own after a change of focus. Less than any interval.
	vi.advanceTimersByTime( 40 );
	leaks.check();
	leaks.restore();
	vi.useRealTimers();
	vi.unstubAllGlobals();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
} );

const find = () =>
	document.querySelector< HTMLButtonElement >(
		'[data-zenlightbox-button="slideshow"]'
	)!;
const name = () => find().getAttribute( 'aria-label' );
const hasState = () => dialogs()[ 0 ]!.classList.contains( 'is-playing' );
const said = () => document.querySelector( '.zenlightbox-live' )!.textContent;
const wait = ( ms: number ) => vi.advanceTimersByTime( ms );

/** Ends the load of the image at an index. */
async function finishLoad( index: number, type = 'load' ) {
	const slide = document.querySelectorAll( '.zenlightbox-slide' )[ index ]!;
	slide.querySelector( 'img' )!.dispatchEvent( new Event( type ) );
	for ( let turn = 0; turn < 9; turn++ ) {
		await null;
	}
}

const LIST = [ '/a.jpg', '/b.jpg', '/c.jpg' ].map( ( src ) => ( { src } ) );

async function open( {
	engine = createFakeEngine(),
	at = 0,
	isLoaded = true,
	...options
}: {
	engine?: ReturnType< typeof createFakeEngine >;
	at?: number;
	isLoaded?: boolean;
	[ key: string ]: unknown;
} = {} ) {
	const lightbox = createLightbox( {
		items: LIST,
		engine: engine.factory,
		modules: [ slideshow ],
		slideshow: true,
		// So that only the current item loads.
		preload: 0,
		...options,
	} as ZenLightboxOptions );
	const log: string[] = [];
	lightbox.on( 'change', ( { detail } ) => {
		log.push( `${ detail.index } ${ detail.cause }` );
	} );
	lightbox.on( 'slideshow', ( { detail, cancelable } ) => {
		log.push( `${ detail.playing ? 'play' : 'pause' } ${ cancelable }` );
	} );
	expect( lightbox.open( at ) ).toBe( true );
	if ( isLoaded ) {
		await finishLoad( at );
	}
	return { lightbox, log, engine };
}

/** Waits one interval and loads what came. */
async function step( lightbox: ZenLightboxInstance, ms = 4000 ) {
	wait( ms );
	await finishLoad( lightbox.index );
}

describe( 'the button', () => {
	it( 'plays and pauses', async () => {
		const { lightbox, log } = await open();
		expect( name() ).toBe( 'Play slideshow' );
		expect( find().localName ).toBe( 'button' );
		// Nothing moves before a press.
		wait( 60_000 );
		expect( log ).toEqual( [] );
		const drawing = find().innerHTML;

		find().click();
		expect( [ name(), hasState() ] ).toEqual( [ 'Pause slideshow', true ] );
		expect( find().innerHTML ).not.toBe( drawing );
		expect( find().hasAttribute( 'aria-pressed' ) ).toBe( false );
		wait( 3999 );
		expect( lightbox.index ).toBe( 0 );
		await step( lightbox, 1 );
		expect( lightbox.index ).toBe( 1 );

		find().click();
		expect( [ name(), hasState() ] ).toEqual( [ 'Play slideshow', false ] );
		expect( find().innerHTML ).toBe( drawing );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', '1 slideshow', 'pause false' ] );
		lightbox.destroy();
	} );

	it( 'shows the words of the page as text', async () => {
		const { lightbox } = await open( {
			labels: { playSlideshow: '<b>Los</b>' },
			icons: { play: () => null },
		} );
		expect( name() ).toBe( '<b>Los</b>' );
		expect( find().querySelector( 'b' ) ).toBeNull();
		lightbox.destroy();
	} );

	it.each( [ 0, 2 ] )(
		'stops when one item is left, from item %i',
		async ( at ) => {
			const { lightbox, log } = await open( { at, loop: true } );
			find().click();
			expect( log.splice( 0 ) ).toEqual( [ 'play false' ] );
			lightbox.setItems( LIST.slice( 0, 1 ) );
			await finishLoad( 0 );
			expect(
				log.filter( ( line ) => ! line.includes( 'api' ) )
			).toEqual( [ 'pause false' ] );
			expect( hasState() ).toBe( false );
			wait( 60000 );
			expect( lightbox.index ).toBe( 0 );
			expect( vi.getTimerCount() ).toBe( 0 );
			// Not by itself either when the list grows again.
			lightbox.setItems( LIST );
			await finishLoad( 0 );
			wait( 60000 );
			expect( lightbox.index ).toBe( 0 );
			expect( name() ).toBe( 'Play slideshow' );
			lightbox.destroy();
		}
	);

	it( 'does nothing with one item', async () => {
		const { lightbox, log } = await open( { items: LIST.slice( 1 ) } );
		find().click();
		lightbox.setItems( LIST.slice( 1, 2 ) );
		expect( hasState() ).toBe( false );
		find().click();
		expect( lightbox.toggleSlideshow( true ) ).toBe( false );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		lightbox.destroy();
	} );
} );

describe( 'the time of an item', () => {
	it( 'starts again after a move of the visitor', async () => {
		const engine = createFakeEngine();
		const { lightbox, log } = await open( { engine } );
		find().click();
		wait( 3000 );
		engine.userChange( 1 );
		await finishLoad( 1 );
		wait( 3999 );
		expect( log ).toEqual( [ 'play false', '1 drag' ] );
		wait( 1 );
		expect( log.at( -1 ) ).toBe( '2 slideshow' );
		expect( hasState() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'starts when the move is over', async () => {
		const engine = createFakeEngine();
		const { lightbox } = await open( { engine } );
		const count = () =>
			engine.calls.filter( ( [ method ] ) => method === 'next' ).length;
		find().click();
		// The move takes longer than an interval, and the image is there early.
		engine.emit( 'change', { index: 1, previousIndex: 0, byUser: true } );
		await finishLoad( 1 );
		wait( 9000 );
		expect( count() ).toBe( 0 );
		engine.emit( 'settle', { index: 1 } );
		wait( 3999 );
		expect( count() ).toBe( 0 );
		wait( 1 );
		expect( count() ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'starts when the item is loaded', async () => {
		const { lightbox } = await open( { isLoaded: false } );
		find().click();
		// Less than `loadTimeout`, after which it has failed.
		wait( 19_000 );
		expect( lightbox.index ).toBe( 0 );
		await finishLoad( 0 );
		wait( 3999 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'starts when the item has failed', async () => {
		const { lightbox } = await open( { isLoaded: false, preload: 1 } );
		find().click();
		wait( 5000 );
		await finishLoad( 0, 'error' );
		wait( 3000 );
		expect( lightbox.index ).toBe( 0 );
		// A neighbour fails too, which changes nothing here.
		await finishLoad( 1, 'error' );
		wait( 999 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'starts again when the engine drops a move', async () => {
		const engine = createFakeEngine();
		const move = vi.fn();
		const { lightbox } = await open( {
			engine: {
				...engine,
				factory: () => {
					const real = engine.factory();
					move.mockImplementation( real.next ).mockReturnValueOnce(
						undefined
					);
					return Object.create( real, { next: { value: move } } );
				},
			},
		} );
		find().click();
		wait( 4000 );
		expect( move ).toHaveBeenCalledOnce();
		expect( lightbox.index ).toBe( 0 );
		wait( 4000 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'waits while the tab is hidden', async () => {
		const { lightbox, log } = await open();
		const show = ( isShown: boolean ) => {
			isHidden = ! isShown;
			document.dispatchEvent( new Event( 'visibilitychange' ) );
		};
		find().click();
		wait( 3000 );
		show( false );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false' ] );
		expect( hasState() ).toBe( true );
		show( true );
		wait( 3999 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it.each( [
		[ 1000, 1000 ],
		[ 60_000, 60_000 ],
		[ 10, 4000 ],
		[ 'fast', 4000 ],
	] )( 'is, for the option %s, %i ms', async ( given, expected ) => {
		const { lightbox } = await open( { slideshowInterval: given } );
		warnings.mockReset();
		find().click();
		wait( expected - 1 );
		expect( lightbox.index ).toBe( 0 );
		wait( 1 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );
} );

describe( 'the last item', () => {
	it( 'leads to the first with `loop`', async () => {
		const { lightbox, log } = await open( { at: 1 } );
		find().click();
		await step( lightbox );
		await step( lightbox );
		expect( log ).toEqual( [ 'play false', '2 slideshow', '0 slideshow' ] );
		expect( hasState() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'ends it without `loop`, and play begins again', async () => {
		const { lightbox, log } = await open( {
			loop: false,
			at: 1,
		} );
		find().click();
		await step( lightbox );
		expect( name() ).toBe( 'Play slideshow' );
		wait( 60_000 );
		find().click();
		await finishLoad( 0 );
		await step( lightbox );
		expect( log ).toEqual( [
			'play false',
			'2 slideshow',
			'pause false',
			'play false',
			'0 slideshow',
			'1 slideshow',
		] );
		lightbox.destroy();
	} );
} );

describe( 'toggleSlideshow()', () => {
	it( 'says whether the state changed', async () => {
		const { lightbox, log } = await open( { toolbar: [] } );
		expect( lightbox.toggleSlideshow( false ) ).toBe( false );
		expect( lightbox.toggleSlideshow( true ) ).toBe( true );
		expect( lightbox.toggleSlideshow( true ) ).toBe( false );
		expect( lightbox.toggleSlideshow() ).toBe( true );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		lightbox.destroy();
	} );

	it( 'bears a listener that stops it at once', async () => {
		const { lightbox, log } = await open( {
			loop: false,
			at: 2,
		} );
		lightbox.on( 'slideshow', () => {
			lightbox.toggleSlideshow( false );
		} );
		lightbox.toggleSlideshow( true );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		lightbox.destroy();
	} );
} );

it( 'ends with the lightbox, also from a listener', async () => {
	for ( const way of [ 'close', 'destroy' ] as const ) {
		for ( const type of [ undefined, 'change', 'settle' ] as const ) {
			const { lightbox, log } = await open();
			find().click();
			if ( type ) {
				lightbox.on( type, () => void lightbox[ way ]() );
				wait( 4000 );
			} else {
				lightbox[ way ]();
			}
			expect( lightbox.isOpen ).toBe( false );
			const count = log.length;
			expect( log.at( -1 ) ).toBe( 'pause false' );
			wait( 60_000 );
			expect( log ).toHaveLength( count );
			// Forgotten.
			if ( way === 'close' && ! type ) {
				lightbox.open();
				expect( name() ).toBe( 'Play slideshow' );
				lightbox.destroy();
			}
		}
	}
} );

describe( 'Space', () => {
	const press = ( target: Element, init: KeyboardEventInit = {} ) => {
		const event = new KeyboardEvent( 'keydown', {
			key: ' ',
			bubbles: true,
			cancelable: true,
			composed: true,
			...init,
		} );
		target.dispatchEvent( event );
		return event.defaultPrevented;
	};

	it( 'plays and pauses, once for each press', async () => {
		const { lightbox, log } = await open();
		const dialog = dialogs()[ 0 ]!;
		expect( press( dialog ) ).toBe( true );
		expect( press( dialog, { repeat: true } ) ).toBe( true );
		expect( log ).toEqual( [ 'play false' ] );
		press( dialog );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		press( dialog, { ctrlKey: true } );
		press( dialog, { shiftKey: true } );
		press( dialog, { key: 'a' } );
		expect( log ).toHaveLength( 2 );
		lightbox.destroy();
	} );

	it( 'belongs to a control or a text field that has focus', async () => {
		const { lightbox, log } = await open();
		const box = document.createElement( 'div' );
		box.innerHTML =
			'<button><i></i></button><a></a><input><textarea></textarea><p contenteditable></p><p tabindex="0"></p><p class="zenlightbox-no-drag"><b></b></p>';
		dialogs()[ 0 ]!.append( box );
		for ( const target of box.querySelectorAll( '*' ) ) {
			press( target );
			expect( log, target.outerHTML ).toEqual( [] );
		}
		press( box );
		expect( log ).toEqual( [ 'play false' ] );
		lightbox.destroy();
	} );

	it( 'does nothing without `shortcuts`', async () => {
		const { lightbox, log } = await open( {
			shortcuts: false,
		} );
		press( dialogs()[ 0 ]! );
		expect( log ).toEqual( [] );
		lightbox.destroy();
	} );
} );

it( 'is off unless the page asks for it', async () => {
	const { lightbox } = await open( { slideshow: undefined } );
	expect( find() ).toBeNull();
	expect( lightbox.toggleSlideshow( true ) ).toBe( false );
	lightbox.destroy();
} );

describe( 'a hold', () => {
	let api: ModuleApi;
	/** Sends the events of other modules. */
	const sender = {
		name: 'sender',
		options: { sender: { type: 'boolean', default: true } },
		setup( given: ModuleApi ) {
			api = given;
		},
	} as const;
	const zoom = ( ratio: number ) =>
		api.emit( 'zoom', { index: 0, ratio, previousRatio: 1 } );
	const point = ( type: string, pointerType = 'mouse' ) =>
		api.elements.stage.dispatchEvent(
			new PointerEvent( type, { pointerType } )
		);
	const HOLDS: Record<
		string,
		( isOn: boolean, engine: ReturnType< typeof createFakeEngine > ) => void
	> = {
		pointer: ( isOn ) =>
			void point( isOn ? 'pointerenter' : 'pointerleave' ),
		drag: ( isOn, engine ) => engine.drag( isOn ),
		zoom: ( isOn ) => void zoom( isOn ? 2 : 1 ),
		video: ( isOn ) =>
			void api.emit( 'video', {
				index: 0,
				item: api.lightbox.items[ 0 ]!,
				playing: isOn,
			} ),
		hidden: ( isOn ) => {
			isHidden = isOn;
			document.dispatchEvent( new Event( 'visibilitychange' ) );
		},
	};
	const start = () => open( { modules: [ slideshow, sender ] } );

	it.each( Object.keys( HOLDS ) )(
		'of the kind %s waits and then gives the full time',
		async ( kind ) => {
			const { lightbox, log, engine } = await start();
			find().click();
			wait( 3000 );
			HOLDS[ kind ]!( true, engine );
			wait( 60_000 );
			expect( log ).toEqual( [ 'play false' ] );
			expect( [ name(), hasState(), said() ] ).toEqual( [
				'Pause slideshow',
				true,
				'Slideshow started',
			] );
			HOLDS[ kind ]!( false, engine );
			wait( 3999 );
			expect( lightbox.index ).toBe( 0 );
			wait( 1 );
			expect( lightbox.index ).toBe( 1 );
			lightbox.destroy();
		}
	);

	it.each( Object.keys( HOLDS ) )(
		'of the kind %s counts when it began before play',
		async ( kind ) => {
			const { lightbox, engine } = await start();
			HOLDS[ kind ]!( true, engine );
			find().click();
			wait( 60_000 );
			expect( lightbox.index ).toBe( 0 );
			HOLDS[ kind ]!( false, engine );
			wait( 4000 );
			expect( lightbox.index ).toBe( 1 );
			lightbox.destroy();
		}
	);

	it( 'goes on while another one is left', async () => {
		const { lightbox, engine } = await start();
		find().click();
		HOLDS.zoom!( true, engine );
		HOLDS.pointer!( true, engine );
		HOLDS.zoom!( false, engine );
		wait( 60_000 );
		expect( lightbox.index ).toBe( 0 );
		HOLDS.pointer!( false, engine );
		wait( 4000 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'does not begin with a finger, or with news that change nothing', async () => {
		const { lightbox } = await start();
		find().click();
		wait( 3000 );
		point( 'pointerenter', 'touch' );
		point( 'pointerleave', 'touch' );
		zoom( 1 );
		wait( 1000 );
		expect( lightbox.index ).toBe( 1 );
		lightbox.destroy();
	} );

	it.each( [
		[ 'a mouse', true, 0 ],
		[ 'a finger', false, 1 ],
	] )(
		'reads `:hover` of %s when play starts',
		async ( _, canHover, expected ) => {
			vi.stubGlobal( 'matchMedia', ( query: string ) => ( {
				matches: query === '(hover: hover)' && canHover,
			} ) );
			const { lightbox } = await start();
			const { stage } = api.elements;
			Object.assign( stage, {
				matches: ( selector: string ) => selector === ':hover',
			} );
			find().click();
			wait( 4000 );
			expect( lightbox.index ).toBe( expected );
			await finishLoad( expected );
			point( 'pointerleave' );
			wait( 4000 );
			expect( lightbox.index ).toBe( expected + 1 );
			lightbox.destroy();
		}
	);
} );

describe( 'focus on a control', () => {
	const arrive = ( target: Element ) =>
		target.dispatchEvent( new FocusEvent( 'focusin', { bubbles: true } ) );

	it( 'stops it for good when it comes from the keyboard', async () => {
		const { lightbox, log } = await open();
		const close = document.querySelector( '.zenlightbox-close' )!;
		find().click();
		arrive( close );
		expect( hasState() ).toBe( true );
		isKeyboard.mockReturnValue( true );
		arrive( dialogs()[ 0 ]! );
		expect( hasState() ).toBe( true );
		arrive( close );
		expect( [ name(), hasState() ] ).toEqual( [ 'Play slideshow', false ] );
		wait( 60_000 );
		expect( log ).toEqual( [ 'play false', 'pause false' ] );
		expect( said() ).toBe( 'Slideshow paused' );
		lightbox.destroy();
	} );

	it( 'plays on when the visitor comes back from another window', async () => {
		const { lightbox } = await open();
		isKeyboard.mockReturnValue( true );
		find().focus();
		find().click();
		window.dispatchEvent( new Event( 'blur' ) );
		arrive( find() );
		expect( hasState() ).toBe( true );
		// Only that once.
		arrive( find() );
		expect( hasState() ).toBe( false );
		lightbox.destroy();
		wait( 40 );
	} );
} );

describe( '`slideshowAutoStart`', () => {
	const start = ( options: object = {} ) =>
		open( { slideshowAutoStart: true, ...options } );

	it( 'plays from the start', async () => {
		const { lightbox, log } = await start();
		expect( hasState() ).toBe( true );
		wait( 150 );
		expect( said() ).toBe( 'Slideshow started' );
		wait( 3850 );
		expect( log ).toEqual( [ 'play false', '1 slideshow' ] );
		lightbox.destroy();
	} );

	it( 'does nothing with one item, or at the end without `loop`', async () => {
		for ( const options of [
			{ items: LIST.slice( 2 ) },
			{ loop: false, at: 2 },
		] ) {
			const { lightbox, log } = await start( options );
			wait( 60_000 );
			expect( log ).toEqual( [] );
			lightbox.destroy();
			wait( 40 );
		}
	} );

	it( 'does nothing for a visitor who asked for less motion', async () => {
		vi.stubGlobal( 'matchMedia', ( query: string ) => ( {
			matches: query === '(prefers-reduced-motion: reduce)',
		} ) );
		const { lightbox, log } = await start();
		wait( 60_000 );
		expect( log ).toEqual( [] );
		find().click();
		wait( 4000 );
		expect( log ).toEqual( [ 'play false', '1 slideshow' ] );
		lightbox.destroy();
	} );

	it( 'bears a listener that closes at once', () => {
		const states: boolean[] = [];
		const lightbox = createLightbox( {
			items: LIST,
			engine: createFakeEngine().factory,
			modules: [ slideshow ],
			slideshow: true,
			slideshowAutoStart: true,
			on: {
				open: () => lightbox.destroy(),
				slideshow: ( { detail } ) => states.push( detail.playing ),
			},
		} );
		lightbox.open();
		expect( states ).toEqual( [] );
	} );
} );

describe( 'the live region', () => {
	it( 'is quiet while the items change by themselves', async () => {
		const engine = createFakeEngine();
		const { lightbox } = await open( { engine } );
		find().click();
		wait( 150 );
		expect( said() ).toBe( 'Slideshow started' );
		for ( let turn = 0; turn < 3; turn++ ) {
			await step( lightbox, 4000 );
			wait( 150 );
			expect( said() ).toBe( 'Slideshow started' );
		}
		expect( lightbox.index ).toBe( 0 );

		dialogs()[ 0 ]!.dispatchEvent(
			new KeyboardEvent( 'keydown', { key: 'ArrowRight', bubbles: true } )
		);
		wait( 150 );
		expect( said() ).toBe( 'Image 2 of 3' );
		await finishLoad( 1 );
		engine.userChange( 2 );
		wait( 150 );
		expect( said() ).toBe( 'Image 3 of 3' );
		expect( hasState() ).toBe( true );

		find().click();
		wait( 150 );
		expect( said() ).toBe( 'Slideshow paused' );
		expect(
			dialogs()[ 0 ]!.querySelectorAll( '[aria-live]' )
		).toHaveLength( 1 );
		lightbox.destroy();
	} );

	it( 'says that it ended without `loop`, in the words of the page', async () => {
		const { lightbox } = await open( {
			loop: false,
			at: 1,
			labels: { slideshowPaused: '<b>Ende</b>' },
		} );
		find().click();
		await step( lightbox );
		wait( 150 );
		expect( said() ).toBe( '<b>Ende</b>' );
		lightbox.destroy();
	} );

	it( 'says where the visitor is who went to the last item', async () => {
		const { lightbox } = await open( { loop: false, at: 1 } );
		find().click();
		wait( 150 );
		// The move and its end come at once, as under reduced motion.
		dialogs()[ 0 ]!.dispatchEvent(
			new KeyboardEvent( 'keydown', { key: 'ArrowRight', bubbles: true } )
		);
		expect( hasState() ).toBe( false );
		wait( 150 );
		expect( said() ).toBe( 'Image 3 of 3: Slideshow paused' );
		lightbox.destroy();
	} );
} );
