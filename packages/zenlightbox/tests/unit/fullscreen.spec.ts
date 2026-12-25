import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	createLightbox,
	createSvg,
	type ZenLightboxOptions,
} from '../../src/index.js';
import { fullscreen } from '../../src/modules/fullscreen.js';
import { dialogs, pressEscape, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';
import { createProbe } from './helpers/probeModule.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;

/** A stand-in for what jsdom lacks. The answer comes later, as in a browser. */
let current: Element | null = null;
let isEnabled = true;
let isRefused = false;
const change = ( element: Element | null ) => {
	current = element;
	document.dispatchEvent( new Event( 'fullscreenchange' ) );
};
const answer = async ( element: Element | null ) => {
	await null;
	if ( isRefused ) {
		document.dispatchEvent( new Event( 'fullscreenerror' ) );
		throw new TypeError( 'Refused' );
	}
	change( element );
};
const request = vi.fn( function ( this: Element ) {
	return answer( this );
} );
const exit = vi.fn( () => answer( null ) );
const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );

beforeEach( () => {
	errors.mockReset();
	warnings.mockReset();
	request.mockClear();
	exit.mockClear();
	current = null;
	isEnabled = true;
	isRefused = false;
	Object.defineProperties( Document.prototype, {
		fullscreenElement: { configurable: true, get: () => current },
		fullscreenEnabled: { configurable: true, get: () => isEnabled },
		exitFullscreen: { configurable: true, value: exit },
	} );
	Object.defineProperty( Element.prototype, 'requestFullscreen', {
		configurable: true,
		value: request,
	} );
	leaks = watchLeaks();
} );
afterEach( async () => {
	await later();
	leaks.check();
	leaks.restore();
	expect( current ).toBeNull();
	for ( const name of [
		'fullscreenElement',
		'fullscreenEnabled',
		'exitFullscreen',
	] ) {
		Reflect.deleteProperty( Document.prototype, name );
	}
	Reflect.deleteProperty( Element.prototype, 'requestFullscreen' );
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
} );

const find = () =>
	document.querySelector< HTMLButtonElement >(
		'[data-zenlightbox-button="fullscreen"]'
	);
const name = () => find()!.getAttribute( 'aria-label' );
const drawing = () =>
	find()!.querySelector( 'path' )!.getAttribute( 'd' )!.slice( 0, 4 );
const hasState = () => dialogs()[ 0 ]!.classList.contains( 'is-fullscreen' );
const wrapper = () => document.querySelector( '.zenlightbox-wrapper' )!;

function open( options: object = {} ) {
	const lightbox = createLightbox( {
		items: [ { src: '/a.jpg' }, { src: '/b.jpg' } ],
		engine: createFakeEngine().factory,
		modules: [ fullscreen ],
		...options,
	} as ZenLightboxOptions );
	const log: string[] = [];
	lightbox.on( 'fullscreen', ( { detail, cancelable } ) => {
		log.push( `${ detail.active } ${ cancelable }` );
	} );
	lightbox.on( 'close', () => void log.push( 'close' ) );
	expect( lightbox.open() ).toBe( true );
	return { lightbox, log };
}

describe( 'the button', () => {
	it( 'enters and leaves, and follows the browser', async () => {
		const { lightbox, log } = open();
		expect( [ name(), drawing() ] ).toEqual( [
			'Enter fullscreen',
			'M4 4',
		] );
		expect( find()!.hasAttribute( 'aria-pressed' ) ).toBe( false );
		find()!.click();
		// Only what the browser says counts.
		expect( [ name(), hasState() ] ).toEqual( [
			'Enter fullscreen',
			false,
		] );
		expect( request.mock.contexts ).toEqual( [ wrapper() ] );
		await later();
		expect( [ name(), drawing(), hasState() ] ).toEqual( [
			'Exit fullscreen',
			'M8 4',
			true,
		] );
		find()!.click();
		await later();
		expect( [ name(), drawing(), hasState() ] ).toEqual( [
			'Enter fullscreen',
			'M4 4',
			false,
		] );
		expect( log ).toEqual( [ 'true false', 'false false' ] );
		lightbox.destroy();
		expect( exit ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'notices when it is left from outside', async () => {
		const { lightbox, log } = open();
		find()!.click();
		await later();
		change( null );
		expect( [ name(), hasState() ] ).toEqual( [
			'Enter fullscreen',
			false,
		] );
		expect( log ).toEqual( [ 'true false', 'false false' ] );
		expect( lightbox.isOpen ).toBe( true );
		lightbox.destroy();
	} );

	it( 'hears the browser when a form hides the method', async () => {
		// As `<form name="addEventListener">` does.
		Object.defineProperty( document, 'addEventListener', {
			configurable: true,
			value: document.createElement( 'form' ),
		} );
		try {
			const { lightbox } = open();
			find()!.click();
			await later();
			expect( name() ).toBe( 'Exit fullscreen' );
			lightbox.destroy();
		} finally {
			Reflect.deleteProperty( document, 'addEventListener' );
		}
	} );

	it( 'has the words and icons of the page', async () => {
		const exitFullscreen = createSvg( '0 0 9 9', [ 'M1 1' ] );
		const { lightbox } = open( {
			labels: { enterFullscreen: 'Vollbild' },
			icons: { exitFullscreen },
		} );
		expect( name() ).toBe( 'Vollbild' );
		find()!.click();
		await later();
		expect( drawing() ).toBe( 'M1 1' );
		lightbox.destroy();
	} );

	it( 'is absent where the browser has no fullscreen', () => {
		for ( const remove of [
			() => void ( isEnabled = false ),
			() => {
				isEnabled = true;
				Object.defineProperty( Element.prototype, 'requestFullscreen', {
					configurable: true,
					value: undefined,
				} );
			},
			() =>
				Reflect.deleteProperty(
					Document.prototype,
					'fullscreenEnabled'
				),
		] ) {
			remove();
			const { lightbox } = open();
			expect( find() ).toBeNull();
			expect( lightbox.toggleFullscreen() ).toBe( false );
			expect( lightbox.toggleFullscreen( true ) ).toBe( false );
			lightbox.destroy();
		}
		expect( request ).not.toHaveBeenCalled();
	} );
} );

describe( 'toggleFullscreen()', () => {
	it( 'says whether it asked', async () => {
		const { lightbox } = open( { toolbar: [] } );
		expect( find() ).toBeNull();
		expect( lightbox.toggleFullscreen( false ) ).toBe( false );
		expect( lightbox.toggleFullscreen( true ) ).toBe( true );
		await later();
		expect( hasState() ).toBe( true );
		expect( lightbox.toggleFullscreen( true ) ).toBe( false );
		expect( lightbox.toggleFullscreen() ).toBe( true );
		await later();
		expect( hasState() ).toBe( false );
		lightbox.close();
		expect( lightbox.toggleFullscreen() ).toBe( false );
	} );

	it( 'changes nothing when the browser refuses', async () => {
		const { lightbox, log } = open();
		isRefused = true;
		// Not through the spy: it hears the rejection, and nobody would tell.
		const unheard = vi.fn();
		process.on( 'unhandledRejection', unheard );
		Object.defineProperty( Element.prototype, 'requestFullscreen', {
			configurable: true,
			value: () => answer( null ),
		} );
		expect( lightbox.toggleFullscreen() ).toBe( true );
		await later();
		process.off( 'unhandledRejection', unheard );
		expect( unheard ).not.toHaveBeenCalled();
		Object.defineProperty( Element.prototype, 'requestFullscreen', {
			configurable: true,
			value() {
				throw new TypeError( 'No' );
			},
		} );
		expect( lightbox.toggleFullscreen() ).toBe( false );
		expect( [ name(), hasState(), log ] ).toEqual( [
			'Enter fullscreen',
			false,
			[],
		] );
		lightbox.destroy();
	} );
} );

it( 'leaves the fullscreen of something else alone', () => {
	const { lightbox, log } = open();
	change( document.body );
	expect( [ name(), hasState() ] ).toEqual( [ 'Enter fullscreen', false ] );
	lightbox.close();
	expect( log ).toEqual( [ 'close' ] );
	expect( exit ).not.toHaveBeenCalled();
	current = null;
} );

it( 'leaves fullscreen when the lightbox closes', async () => {
	for ( const way of [ 'close', 'destroy' ] as const ) {
		exit.mockClear();
		const { lightbox, log } = open();
		find()!.click();
		await later();
		lightbox[ way ]();
		expect( log ).toEqual( [ 'true false', 'false false', 'close' ] );
		expect( exit ).toHaveBeenCalledTimes( 1 );
		await later();
		expect( log ).toHaveLength( 3 );
	}
} );

describe( 'the keys', () => {
	const press = ( key: string, repeat = false ) => {
		const event = new KeyboardEvent( 'keydown', {
			key,
			repeat,
			bubbles: true,
			cancelable: true,
		} );
		dialogs()[ 0 ]!.dispatchEvent( event );
		return event.defaultPrevented;
	};

	it( 'leave fullscreen with one Escape and close with the next', async () => {
		const { lightbox, log } = open();
		find()!.click();
		await later();
		// A browser that asks the dialog although it is in fullscreen.
		pressEscape( dialogs()[ 0 ]! );
		expect( lightbox.isOpen ).toBe( true );
		await later();
		expect( current ).toBeNull();
		expect( log ).toEqual( [ 'true false', 'false false' ] );
		pressEscape( dialogs()[ 0 ]! );
		expect( lightbox.isOpen ).toBe( false );
	} );

	it( 'do not close with an Escape that stays down', async () => {
		const { lightbox } = open();
		expect( press( 'Escape', true ) ).toBe( false );
		find()!.click();
		await later();
		// The browser takes the press itself. Only the repeats come here.
		change( null );
		expect( press( 'Escape', true ) ).toBe( true );
		expect( press( 'Escape', true ) ).toBe( true );
		expect( press( 'Escape' ) ).toBe( false );
		expect( press( 'Escape', true ) ).toBe( false );
		lightbox.destroy();
	} );

	it( 'do not close with one that stays down after the fullscreen of a video', async () => {
		const { lightbox, log } = open();
		const video = document.createElement( 'video' );
		wrapper().append( video );
		// Alone, and out of the fullscreen of the lightbox.
		for ( const isInside of [ false, true ] ) {
			if ( isInside ) {
				find()!.click();
				await later();
			}
			change( video );
			expect( [ name(), hasState() ] ).toEqual( [
				'Enter fullscreen',
				false,
			] );
			// The browser leaves both with one press.
			change( null );
			expect( press( 'Escape', true ) ).toBe( true );
			expect( press( 'Escape' ) ).toBe( false );
			expect( press( 'Escape', true ) ).toBe( false );
		}
		expect( log ).toEqual( [ 'true false', 'false false' ] );
		// Out of the video with its own button: the lightbox still fills it.
		find()!.click();
		await later();
		change( video );
		change( wrapper() );
		expect( [ name(), hasState() ] ).toEqual( [ 'Exit fullscreen', true ] );
		lightbox.destroy();
	} );

	it( 'keep an Escape that stays down from the other modules', async () => {
		const asked: boolean[] = [];
		const { module } = createProbe( 'probe', {
			setup: ( { onKey } ) =>
				onKey( ( { repeat } ) => {
					asked.push( repeat );
					return false;
				} ),
		} );
		const { lightbox } = open( {
			modules: [ module, fullscreen ],
			probe: true,
		} );
		find()!.click();
		await later();
		change( null );
		press( 'Escape', true );
		expect( asked ).toEqual( [] );
		press( 'Escape' );
		press( 'Escape', true );
		expect( asked ).toEqual( [ false, true ] );
		lightbox.destroy();
	} );

	it( 'leave F11 to the browser, and other ways to close alone', async () => {
		const { lightbox } = open();
		expect( press( 'F11' ) ).toBe( false );
		find()!.click();
		await later();
		expect( press( 'F11' ) ).toBe( false );
		document.querySelector< HTMLElement >( '.zenlightbox-close' )!.click();
		expect( lightbox.isOpen ).toBe( false );
	} );
} );

describe( 'the option `fullscreen`', () => {
	it( 'turns it off', () => {
		const { lightbox } = open( { fullscreen: false } );
		expect( find() ).toBeNull();
		expect( lightbox.toggleFullscreen() ).toBe( false );
		lightbox.destroy();
	} );

	it( 'is unknown without the module', () => {
		const { lightbox } = open( { modules: [], fullscreen: true } );
		expect( warnings ).toHaveBeenCalledOnce();
		warnings.mockReset();
		expect( find() ).toBeNull();
		lightbox.destroy();
	} );
} );
