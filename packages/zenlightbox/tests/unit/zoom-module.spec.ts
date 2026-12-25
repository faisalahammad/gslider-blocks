/** The module in a real lightbox. jsdom has no layout: the spec gives sizes. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxModule, ZenLightboxOptions } from '../../src/index.js';
import { zoom } from '../../src/modules/zoom.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );

/** An image is 800 x 600 in a slide of 1000 x 800, unless a test says so. */
const size = { stage: 1000, file: 2400 };
let observers: { targets: Set< Element >; tell: () => void }[] = [];
let observed: Element[] = [];
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	Object.assign( size, { stage: 1000, file: 2400 } );
	observers = [];
	observed = [];
	vi.stubGlobal(
		'ResizeObserver',
		class {
			targets = new Set< Element >();
			constructor( readonly tell: () => void ) {
				observers.push( this );
			}
			observe = ( target: Element ) => {
				observed.push( target );
				this.targets.add( target );
			};
			unobserve = ( target: Element ) =>
				void this.targets.delete( target );
			disconnect = () => this.targets.clear();
		}
	);
	vi.spyOn( Element.prototype, 'clientWidth', 'get' ).mockImplementation(
		() => size.stage
	);
	vi.spyOn( Element.prototype, 'clientHeight', 'get' ).mockReturnValue( 800 );
	const image = HTMLImageElement.prototype;
	vi.spyOn( image, 'naturalWidth', 'get' ).mockImplementation(
		() => size.file
	);
	vi.spyOn( image, 'naturalHeight', 'get' ).mockReturnValue( 1800 );
	const style = document.createElement( 'style' );
	style.textContent = '.zenlightbox-media { width: 800px; height: 600px }';
	document.head.append( style );
	leaks = watchLeaks();
} );
afterEach( async () => {
	dialogs().forEach( ( dialog ) => dialog.close() );
	// The stand-in for the dialog sends `close` in a later task, and jsdom has a
	// timer of one frame after a move of focus.
	await new Promise( ( done ) => setTimeout( done, 30 ) );
	leaks.check();
	leaks.restore();
	expect( observers.flatMap( ( { targets } ) => [ ...targets ] ) ).toEqual(
		[]
	);
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	document.head.replaceChildren();
} );

const list = ( names: string ) =>
	[ ...names ].map( ( name ) => ( { src: `/${ name }.jpg` } ) );

function create( options: ZenLightboxOptions = {} ) {
	const engine = createFakeEngine();
	const zooms: number[][] = [];
	const lightbox = createLightbox( {
		items: list( 'abc' ),
		engine: engine.factory,
		modules: [ zoom ],
		...options,
	} );
	lightbox.on( 'zoom', ( { detail } ) => {
		zooms.push( [ detail.index, detail.previousRatio, detail.ratio ] );
	} );
	return {
		lightbox,
		zooms,
		engine,
		drags: () =>
			engine.calls
				.filter( ( [ name ] ) => name === 'setDragEnabled' )
				.map( ( [ , enabled ] ) => enabled ),
	};
}

/** Every image that is in the page arrives. */
async function load() {
	document
		.querySelectorAll( '.zenlightbox-image' )
		.forEach( ( image ) => image.dispatchEvent( new Event( 'load' ) ) );
	await later();
}
const isZoomed = () => dialogs()[ 0 ]!.classList.contains( 'is-zoomed' );
const scales = () =>
	[ ...document.querySelectorAll< HTMLElement >( '.zenlightbox-media' ) ]
		.map( ( { style } ) =>
			style.getPropertyValue( '--zenlightbox-zoom-scale' )
		)
		.filter( Boolean );

it( 'waits until the image is there', async () => {
	const { lightbox, zooms } = create();
	expect( lightbox.zoomIn() ).toBe( false );
	lightbox.open();
	expect( lightbox.zoomIn() ).toBe( false );
	await load();
	expect( lightbox.zoomIn() ).toBe( true );
	expect( zooms ).toEqual( [ [ 0, 1, 1.5 ] ] );
	lightbox.close();
	expect( lightbox.zoomIn() ).toBe( false );
} );

it( 'has four methods that say whether something changed', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	expect( lightbox.zoomOut() ).toBe( false );
	expect( lightbox.zoomReset() ).toBe( false );
	expect( lightbox.zoomTo( 1 ) ).toBe( false );
	expect( lightbox.zoomTo( NaN ) ).toBe( false );
	expect( lightbox.zoomTo( '2' as never ) ).toBe( false );
	expect( zooms ).toEqual( [] );
	expect( lightbox.zoomTo( 2 ) ).toBe( true );
	expect( lightbox.zoomTo( 2 ) ).toBe( false );
	// 2400 pixels on 800.
	expect( lightbox.zoomTo( 99 ) ).toBe( true );
	expect( lightbox.zoomIn() ).toBe( false );
	expect( lightbox.zoomOut() ).toBe( true );
	expect( lightbox.zoomReset() ).toBe( true );
	expect( zooms ).toEqual( [
		[ 0, 1, 2 ],
		[ 0, 2, 3 ],
		[ 0, 3, 2.5 ],
		[ 0, 2.5, 1 ],
	] );
} );

it( 'reads its options', async () => {
	const { lightbox, zooms } = create( { zoomStep: 0.25, zoomMax: 1.5 } );
	lightbox.open();
	await load();
	lightbox.zoomIn();
	lightbox.zoomTo( 9 );
	expect( zooms ).toEqual( [
		[ 0, 1, 1.25 ],
		[ 0, 1.25, 1.5 ],
	] );
	const off = create( { zoom: false } );
	lightbox.destroy();
	off.lightbox.open();
	await load();
	expect( off.lightbox.zoomIn() ).toBe( false );
} );

it( 'does not zoom an image without more pixels', async () => {
	size.file = 800;
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	expect( lightbox.zoomIn() ).toBe( false );
	expect( lightbox.zoomTo( 2 ) ).toBe( false );
	expect( zooms ).toEqual( [] );
} );

it( 'leaves a video alone, also one with an image in it', async () => {
	const player: ZenLightboxModule = {
		name: 'player',
		options: { player: { type: 'boolean', default: true } },
		setup: ( { registerType } ) =>
			registerType( 'video', {
				render() {
					const element = document.createElement( 'div' );
					element.className = 'zenlightbox-media';
					element.append( document.createElement( 'img' ) );
					return {
						element,
						ready: Promise.resolve(),
						destroy: () => element.remove(),
					};
				},
			} ),
	};
	const { lightbox, zooms } = create( {
		items: [ { type: 'video', src: '/a.mp4' }, ...list( 'b' ) ],
		modules: [ zoom, player ],
	} );
	lightbox.open();
	await later();
	await load();
	expect(
		document.querySelector( '.is-current.is-loaded img' )
	).not.toBeNull();
	expect( lightbox.zoomIn() ).toBe( false );
	expect( lightbox.zoomTo( 2 ) ).toBe( false );
	const picture = document.querySelector( '.is-current img' )!;
	for ( const type of [ 'down', 'up', 'down', 'up' ] ) {
		picture.dispatchEvent(
			new PointerEvent( `pointer${ type }`, {
				bubbles: true,
				pointerType: 'touch',
				isPrimary: true,
			} )
		);
	}
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	expect( isZooming() ).toBe( false );
	await pause( 40 );
	expect( [ scales(), zooms, isZoomed() ] ).toEqual( [ [], [], false ] );
	lightbox.goTo( 1 );
	expect( lightbox.zoomIn() ).toBe( true );
} );

it( 'emits nothing when the image only moves', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	expect( lightbox.zoomTo( 2, { x: 5, y: 5 } ) ).toBe( false );
	expect( zooms ).toHaveLength( 1 );
} );

it( 'stops the drag while zoomed', async () => {
	const { lightbox, drags } = create();
	lightbox.open();
	await load();
	expect( drags() ).toEqual( [] );
	lightbox.zoomIn();
	lightbox.zoomIn();
	expect( isZoomed() ).toBe( true );
	expect( drags() ).toEqual( [ false ] );
	lightbox.zoomReset();
	expect( isZoomed() ).toBe( false );
	expect( drags() ).toEqual( [ false, true ] );
} );

it( 'never turns the drag of a single item on', async () => {
	const { lightbox, drags } = create( { items: list( 'a' ) } );
	lightbox.open();
	await load();
	lightbox.zoomIn();
	lightbox.zoomReset();
	expect( drags() ).not.toContain( true );
} );

it( 'resets on a change, and zooms a neighbour that was there', async () => {
	const { lightbox, zooms } = create();
	// Added before the module's own: with the `change`, not at the end of it.
	const settled: boolean[] = [];
	lightbox.on( 'settle', () => void settled.push( isZoomed() ) );
	lightbox.open();
	await load();
	// The neighbours were asked for after the first one.
	await load();
	lightbox.zoomTo( 2 );
	lightbox.goTo( 1 );
	expect( settled ).toEqual( [ false ] );
	expect( isZoomed() ).toBe( false );
	expect( scales() ).toEqual( [] );
	expect( lightbox.zoomIn() ).toBe( true );
	expect( zooms ).toEqual( [
		[ 0, 1, 2 ],
		[ 0, 2, 1 ],
		[ 1, 1, 1.5 ],
	] );
	expect( scales() ).toEqual( [ '1.5' ] );
} );

it( 'resets on a resize and works out the limit again', async () => {
	const { lightbox, zooms } = create();
	const resize = () => observers.forEach( ( { tell } ) => tell() );
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	resize();
	expect( zooms ).toHaveLength( 1 );
	Object.assign( size, { stage: 900, file: 1200 } );
	resize();
	expect( zooms.at( -1 ) ).toEqual( [ 0, 2, 1 ] );
	lightbox.zoomTo( 9 );
	expect( zooms.at( -1 ) ).toEqual( [ 0, 1, 1.5 ] );
	// Watched anew inside its own call, the browser reports an error.
	expect( new Set( observed ).size ).toBe( observed.length );
	expect( observed ).not.toEqual( [] );
} );

it( 'takes the limit of another file that the browser chose', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	size.file = 1600;
	await load();
	lightbox.zoomTo( 9 );
	expect( zooms ).toEqual( [ [ 0, 1, 2 ] ] );
	// Not while the visitor looks at a part of it.
	await load();
	expect( zooms ).toHaveLength( 1 );
} );

it( 'follows the image into the slide of a new list', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	lightbox.setItems( list( 'ax' ) );
	expect( isZoomed() ).toBe( false );
	expect( zooms.at( -1 ) ).toEqual( [ 0, 2, 1 ] );
	expect( lightbox.zoomTo( 2 ) ).toBe( true );
	expect( scales() ).toEqual( [ '2' ] );
} );

it( 'is gone after close, and starts fitted', async () => {
	const { lightbox, zooms } = create();
	const order: string[] = [];
	lightbox.on( 'zoom', ( { detail } ) => {
		order.push( `zoom ${ detail.ratio }` );
	} );
	lightbox.on( 'close', () => void order.push( 'close' ) );
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	lightbox.close();
	expect( order ).toEqual( [ 'zoom 2', 'zoom 1', 'close' ] );
	lightbox.open();
	expect( isZoomed() ).toBe( false );
	await load();
	lightbox.zoomIn();
	expect( zooms.at( -1 ) ).toEqual( [ 0, 1, 1.5 ] );
} );

it( 'bears a listener that closes or destroys', async () => {
	for ( const method of [ 'close', 'destroy' ] as const ) {
		const { lightbox, zooms } = create();
		lightbox.on( 'zoom', () => void lightbox[ method ]() );
		lightbox.open();
		await load();
		lightbox.zoomTo( 2 );
		expect( dialogs() ).toEqual( [] );
		expect( zooms ).toEqual( [
			[ 0, 1, 2 ],
			[ 0, 2, 1 ],
		] );
	}
} );

const find = < T extends HTMLElement >( name: string ) =>
	document.querySelector< T >( `.zenlightbox-${ name }` )!;
const button = ( id: string ) => find< HTMLButtonElement >( `button--${ id }` );
const property = ( name: string ) =>
	find( 'media' ).style.getPropertyValue( `--zenlightbox-zoom-${ name }` );

/** Presses a key and tells whether the module took it. */
function press( key: string, init: KeyboardEventInit = {}, on?: Element ) {
	const event = new KeyboardEvent( 'keydown', {
		key,
		bubbles: true,
		cancelable: true,
		...init,
	} );
	( on ?? dialogs()[ 0 ]! ).dispatchEvent( event );
	return event.defaultPrevented;
}

const ALL = { toolbar: [ 'zoom-out', 'zoom-reset', 'zoom-in' ] };

it( 'has buttons that are disabled when they do nothing', async () => {
	const { lightbox, zooms } = create( ALL );
	const disabled = () =>
		ALL.toolbar.filter( ( id ) => button( id ).disabled );
	lightbox.open();
	expect( disabled() ).toEqual( ALL.toolbar );
	await load();
	expect( disabled() ).toEqual( [ 'zoom-out', 'zoom-reset' ] );
	expect( button( 'zoom-in' ).getAttribute( 'aria-label' ) ).toBe(
		'Zoom in'
	);
	button( 'zoom-in' ).click();
	expect( disabled() ).toEqual( [] );
	button( 'zoom-out' ).click();
	lightbox.zoomTo( 99 );
	expect( disabled() ).toEqual( [ 'zoom-in' ] );
	button( 'zoom-reset' ).click();
	expect( zooms.map( ( [ , , to ] ) => to ) ).toEqual( [ 1.5, 1, 3, 1 ] );
	// The next item is not there yet.
	lightbox.goTo( 1 );
	expect( disabled() ).toEqual( ALL.toolbar );
} );

it( 'keeps focus on a button when the next image is there', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	await load();
	lightbox.zoomTo( 2 );
	// Or jsdom leaves focus on a button that is disabled for a moment.
	dialogs()[ 0 ]!.tabIndex = -1;
	button( 'zoom-in' ).focus();
	lightbox.goTo( 1 );
	expect( document.activeElement ).toBe( button( 'zoom-in' ) );
	lightbox.close();
} );

it( 'toggles at a click on the image', async () => {
	const { lightbox, engine } = create();
	lightbox.open();
	await load();
	const image = find( 'image' );
	engine.tap( image, { pointerType: 'touch' } );
	engine.tap( button( 'zoom-in' ) );
	expect( isZoomed() ).toBe( false );
	// jsdom puts the slide at 0, 0 and its centre there too.
	engine.tap( image, { x: 100, y: 50, pointerType: 'pen' } );
	expect( [ 'scale', 'x', 'y' ].map( property ) ).toEqual( [
		'2',
		'-100px',
		'-50px',
	] );
	engine.tap( image );
	expect( isZoomed() ).toBe( false );
	lightbox.destroy();

	const off = create( { zoomClick: false } );
	off.lightbox.open();
	await load();
	off.engine.tap( find( 'image' ) );
	expect( isZoomed() ).toBe( false );
} );

it( 'zooms with the keys', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	for ( const key of [ '+', '=', '-', '0' ] ) {
		expect( press( key ) ).toBe( true );
	}
	expect( zooms.map( ( [ , , to ] ) => to ) ).toEqual( [ 1.5, 2, 1.5, 1 ] );
	// `+` is on the key of `=` on many keyboards, and `0` is above another one.
	expect( press( '+', { shiftKey: true } ) ).toBe( true );
	expect( press( '0', { shiftKey: true } ) ).toBe( true );
	zooms.length = 0;
	// Those of the browser.
	for ( const init of [
		{ ctrlKey: true },
		{ metaKey: true },
		{ altKey: true },
	] ) {
		expect( press( '+', init ) ).toBe( false );
	}
	const own = document.createElement( 'div' );
	own.className = 'zenlightbox-no-drag';
	find( 'slide' ).append( own );
	expect( press( '+', {}, own ) ).toBe( false );
	expect( isZoomed() ).toBe( false );
} );

it( 'leaves the keys of the zoom alone without `shortcuts`', async () => {
	const { lightbox } = create( { shortcuts: false } );
	lightbox.open();
	await load();
	for ( const key of [ '+', '=', '-', '0' ] ) {
		expect( press( key ) ).toBe( false );
	}
	expect( isZoomed() ).toBe( false );
	lightbox.zoomTo( 2 );
	expect( press( 'ArrowLeft' ) ).toBe( true );
	expect( property( 'x' ) ).toBe( '-80px' );
} );

it( 'moves the image with the arrows, and the item only when fitted', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	press( 'ArrowRight' );
	press( 'ArrowDown' );
	expect( [ property( 'x' ), property( 'y' ) ] ).toEqual( [
		'80px',
		'80px',
	] );
	press( 'ArrowUp' );
	// With Shift it marks text.
	press( 'ArrowRight', { shiftKey: true } );
	expect( property( 'x' ) ).toBe( '80px' );
	expect( lightbox.index ).toBe( 0 );
	// ( 1600 - 1000 ) / 2, and one more press at the edge.
	for ( let count = 0; count < 5; count++ ) {
		expect( press( 'ArrowRight' ) ).toBe( true );
	}
	expect( [ property( 'x' ), property( 'y' ) ] ).toEqual( [
		'300px',
		'0px',
	] );
	expect( lightbox.index ).toBe( 0 );
	lightbox.zoomReset();
	press( 'ArrowRight' );
	expect( lightbox.index ).toBe( 1 );
} );

it( 'keeps the arrows on their side from right to left while zoomed', async () => {
	const { lightbox } = create( { dir: 'rtl' } );
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	press( 'ArrowLeft' );
	expect( property( 'x' ) ).toBe( '-80px' );
	expect( lightbox.index ).toBe( 0 );
	lightbox.zoomReset();
	press( 'ArrowLeft' );
	expect( lightbox.index ).toBe( 1 );
} );

it( 'moves the image with four buttons', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	const offsets = [ 'up', 'left', 'down', 'right' ].map( ( side ) => {
		const element = find( `pan-button--${ side }` );
		element.click();
		const label = element.getAttribute( 'aria-label' );
		return [ label, property( 'x' ), property( 'y' ) ];
	} );
	expect( offsets ).toEqual( [
		[ 'Move image up', '0px', '-80px' ],
		[ 'Move image left', '-80px', '-80px' ],
		[ 'Move image down', '-80px', '0px' ],
		[ 'Move image right', '0px', '0px' ],
	] );
} );

it( 'brings focus from a pan button to one that stays', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	find( 'pan-button--up' ).focus();
	lightbox.zoomReset();
	expect( document.activeElement ).toBe( button( 'zoom-in' ) );
	lightbox.destroy();

	const bare = create( { toolbar: [] } );
	bare.lightbox.open();
	await load();
	bare.lightbox.zoomTo( 2 );
	// jsdom gives focus to no dialog without it.
	dialogs()[ 0 ]!.tabIndex = -1;
	find( 'pan-button--up' ).focus();
	bare.lightbox.zoomReset();
	expect( document.activeElement ).toBe( dialogs()[ 0 ] );
} );

it( 'says the level once for a run of presses, in the language', async () => {
	const { lightbox } = create( { lang: 'fa' } );
	const wait = () => new Promise( ( done ) => setTimeout( done, 200 ) );
	lightbox.open();
	await load();
	const texts: ( string | null )[] = [];
	const observer = new MutationObserver( () =>
		texts.push( find( 'live' ).textContent )
	);
	observer.observe( find( 'live' ), { childList: true } );
	press( '+' );
	press( '+' );
	press( '+' );
	await wait();
	expect( texts ).toEqual( [ 'Zoom \u06f2\u06f5\u06f0%' ] );
	// The position of the next item is said, and not that the zoom went.
	lightbox.goTo( 1 );
	await wait();
	expect( texts ).toHaveLength( 2 );
	expect( texts[ 1 ] ).not.toContain( 'Zoom' );
	observer.disconnect();
} );

const pause = ( time: number ) =>
	new Promise( ( done ) => setTimeout( done, time ) );
const isZooming = () => dialogs()[ 0 ]!.classList.contains( 'is-zooming' );
const scale = () => Number( property( 'scale' ) || 1 );

/** Turns the wheel over an element and tells whether the module took it. */
function turn( init: WheelEventInit, on = find( 'image' ) ) {
	const event = new WheelEvent( 'wheel', {
		bubbles: true,
		cancelable: true,
		...init,
	} );
	let isTaken = false;
	// The dialog cancels the wheel too, later.
	const wrapper = find( 'wrapper' );
	const look = () => void ( isTaken = event.defaultPrevented );
	wrapper.addEventListener( 'wheel', look );
	on.dispatchEvent( event );
	wrapper.removeEventListener( 'wheel', look );
	return isTaken;
}

/** What Safari on a Mac sends. */
function pinch( type: string, ratio: number ) {
	const event = new MouseEvent( `gesture${ type }`, {
		bubbles: true,
		cancelable: true,
	} );
	Object.assign( event, { scale: ratio } );
	find( 'image' ).dispatchEvent( event );
	return event.defaultPrevented;
}

it( 'zooms with the wheel, around the pointer', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	const init = { clientX: 100, clientY: 50 };
	expect( turn( { deltaY: -100, ...init } ) ).toBe( true );
	expect( turn( { deltaY: -100, ...init } ) ).toBe( true );
	// Once in a frame.
	expect( zooms ).toEqual( [] );
	await pause( 40 );
	expect( zooms ).toHaveLength( 1 );
	expect( scale() ).toBeCloseTo( Math.exp( 0.4 ) );
	expect( parseFloat( property( 'x' ) ) ).toBeLessThan( 0 );
	turn( { deltaY: 200 } );
	await pause( 40 );
	expect( isZoomed() ).toBe( false );
} );

it( 'adds up steps that are too small for the controller', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	for ( let count = 0; count < 5; count++ ) {
		turn( { deltaY: -0.08, ctrlKey: true } );
		await pause( 20 );
	}
	expect( scale() ).toBeGreaterThan( 1.002 );
} );

it( 'takes only a pinch without `zoomWheel`', async () => {
	const { lightbox } = create( { zoomWheel: false } );
	lightbox.open();
	await load();
	expect( turn( { deltaY: -100 } ) ).toBe( false );
	await pause( 40 );
	expect( [ isZoomed(), isZooming() ] ).toEqual( [ false, false ] );
	expect( turn( { deltaY: -10, ctrlKey: true } ) ).toBe( true );
	await pause( 40 );
	expect( scale() ).toBeCloseTo( Math.exp( 0.1 ) );
} );

it( 'leaves the wheel alone where it does not zoom', async () => {
	const { lightbox } = create( {
		items: [ ...list( 'a' ), { element: document.createElement( 'p' ) } ],
	} );
	lightbox.open();
	// The image is not there yet.
	expect( turn( { deltaY: -100 } ) ).toBe( false );
	await load();
	expect( turn( { deltaX: 100, deltaY: -99 } ) ).toBe( false );
	expect( turn( { deltaX: -100, deltaY: 99 } ) ).toBe( false );
	expect( turn( { deltaY: -100, shiftKey: true } ) ).toBe( false );
	expect( turn( { deltaY: -100 }, find( 'toolbar' ) ) ).toBe( false );
	lightbox.goTo( 1 );
	expect( turn( { deltaY: -100 }, find( 'stage' ) ) ).toBe( false );
	expect( turn( { deltaY: -9, ctrlKey: true }, find( 'stage' ) ) ).toBe(
		false
	);
	await pause( 40 );
	expect( isZooming() ).toBe( false );
	lightbox.destroy();

	// An image that shows all it has.
	size.file = 800;
	const small = create();
	small.lightbox.open();
	await load();
	expect( turn( { deltaY: -9, ctrlKey: true } ) ).toBe( false );
	expect( pinch( 'start', 1 ) ).toBe( false );
	expect( pinch( 'change', 2 ) ).toBe( false );
	// The wheel without Ctrl scrolls no page all the same.
	const plain = new WheelEvent( 'wheel', {
		deltaY: 9,
		bubbles: true,
		cancelable: true,
	} );
	find( 'image' ).dispatchEvent( plain );
	expect( plain.defaultPrevented ).toBe( true );
	small.lightbox.destroy();

	size.file = 2400;
	const off = create( { zoom: false } );
	off.lightbox.open();
	await load();
	expect( turn( { deltaY: -9, ctrlKey: true } ) ).toBe( false );
	expect( pinch( 'change', 2 ) ).toBe( false );
} );

it( 'holds the wheel at the limits, and turns back at once', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	expect( turn( { deltaY: 100 } ) ).toBe( true );
	expect( turn( { deltaY: -99999, ctrlKey: true } ) ).toBe( true );
	await pause( 40 );
	expect( scale() ).toBe( 3 );
	expect( turn( { deltaY: -100 } ) ).toBe( true );
	turn( { deltaY: 100 } );
	await pause( 40 );
	expect( scale() ).toBeCloseTo( 3 * Math.exp( -0.2 ) );
} );

it( 'goes on from a button that is pressed during the wheel', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	turn( { deltaY: -100 } );
	await pause( 40 );
	lightbox.zoomTo( 2 );
	turn( { deltaY: -50 } );
	await pause( 40 );
	expect( scale() ).toBeCloseTo( 2 * Math.exp( 0.1 ) );
} );

it( 'marks a run of the wheel, and says the level at its end', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	await pause( 200 );
	const texts: ( string | null )[] = [];
	const observer = new MutationObserver( () =>
		texts.push( find( 'live' ).textContent )
	);
	observer.observe( find( 'live' ), { childList: true } );
	for ( let count = 0; count < 10; count++ ) {
		turn( { deltaY: -20 } );
		expect( isZooming() ).toBe( true );
		await pause( 30 );
	}
	expect( texts ).toEqual( [] );
	expect( isZooming() ).toBe( true );
	await pause( 170 );
	expect( isZooming() ).toBe( false );
	await pause( 200 );
	expect( texts ).toEqual( [ 'Zoom 149%' ] );
	observer.disconnect();
} );

it( 'ends a run with the item, and with the lightbox', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	await load();
	turn( { deltaY: -100 } );
	lightbox.goTo( 1 );
	expect( isZooming() ).toBe( false );
	await pause( 40 );
	expect( isZoomed() ).toBe( false );
	// The leak check sees the timer and the frame of this one.
	turn( { deltaY: -100 } );
	lightbox.destroy();
} );

function touch(
	type: string,
	pointerId: number,
	isPrimary = false,
	[ clientX, clientY ]: readonly number[] = [ 0, 0 ],
	init: PointerEventInit = {}
) {
	const event = new PointerEvent( `pointer${ type }`, {
		bubbles: true,
		pointerType: 'touch',
		pointerId,
		isPrimary,
		clientX: clientX!,
		clientY: clientY!,
		...init,
	} );
	document.querySelector( '.is-current' )!.dispatchEvent( event );
}

it( 'follows a pinch of Safari, but not that of two fingers', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	touch( 'down', 1, true );
	touch( 'down', 2 );
	touch( 'up', 1 );
	pinch( 'start', 1 );
	pinch( 'change', 2 );
	await pause( 40 );
	expect( isZoomed() ).toBe( false );
	touch( 'cancel', 2 );
	pinch( 'end', 2 );

	expect( pinch( 'start', 1 ) ).toBe( true );
	expect( pinch( 'change', 1.5 ) ).toBe( true );
	await pause( 40 );
	pinch( 'change', 2 );
	pinch( 'change', NaN );
	await pause( 40 );
	expect( scale() ).toBeCloseTo( 2 );
	pinch( 'end', 2 );
	// The next one begins at 1 again.
	pinch( 'start', 1 );
	pinch( 'change', 0.75 );
	await pause( 40 );
	expect( scale() ).toBeCloseTo( 1.5 );
} );

/** Two fingers land 100 pixels apart, around 150, 100 from the centre. */
function land() {
	touch( 'down', 1, true, [ 100, 100 ] );
	touch( 'down', 2, false, [ 200, 100 ] );
}

it( 'zooms with two fingers around the middle between them', async () => {
	const { lightbox, zooms, drags } = create();
	lightbox.open();
	await load();
	await pause( 200 );
	const texts: ( string | null )[] = [];
	const observer = new MutationObserver( () =>
		texts.push( find( 'live' ).textContent )
	);
	observer.observe( find( 'live' ), { childList: true } );
	touch( 'down', 1, true, [ 100, 100 ] );
	expect( [ isZooming(), drags() ] ).toEqual( [ false, [] ] );
	touch( 'down', 2, false, [ 200, 100 ] );
	expect( [ isZooming(), drags() ] ).toEqual( [ true, [ false ] ] );
	// Two moves in one frame are one step.
	touch( 'move', 2, false, [ 250, 100 ] );
	touch( 'move', 2, false, [ 300, 100 ] );
	expect( zooms ).toEqual( [] );
	await pause( 40 );
	expect( zooms ).toEqual( [ [ 0, 1, 2 ] ] );
	expect( [ property( 'x' ), property( 'y' ) ] ).toEqual( [
		'-100px',
		'-100px',
	] );
	touch( 'move', 2, false, [ 350, 100 ] );
	expect( texts ).toEqual( [] );
	// The last move counts, also when no frame came after it.
	touch( 'up', 2 );
	expect( scale() ).toBe( 2.5 );
	// The other finger holds it, and moves it from where it is.
	expect( isZooming() ).toBe( true );
	const x = parseFloat( property( 'x' ) );
	touch( 'move', 1, true, [ 90, 100 ] );
	touch( 'up', 1, true, [ 90, 100 ] );
	expect( parseFloat( property( 'x' ) ) ).toBeCloseTo( x - 10 );
	expect( isZooming() ).toBe( false );
	await pause( 200 );
	expect( scale() ).toBe( 2.5 );
	expect( texts ).toEqual( [ 'Zoom 250%' ] );
	expect( drags() ).toEqual( [ false ] );
	observer.disconnect();
} );

it( 'gives the drag back when the last finger is up', async () => {
	const { lightbox, drags } = create();
	lightbox.open();
	await load();
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	await pause( 40 );
	expect( isZoomed() ).toBe( true );
	// On one place, and that is no division by zero.
	touch( 'move', 2, false, [ 100, 100 ] );
	await pause( 40 );
	expect( isZoomed() ).toBe( false );
	touch( 'up', 2 );
	expect( drags() ).toEqual( [ false ] );
	touch( 'up', 1 );
	expect( drags() ).toEqual( [ false, true ] );
} );

it( 'ends the drag of the first finger when the second lands', async () => {
	const { lightbox, engine } = create();
	const changes = vi.fn();
	lightbox.on( 'change', changes );
	lightbox.open();
	await load();
	touch( 'down', 1, true, [ 100, 100 ] );
	engine.drag( true );
	const isDragging = () =>
		dialogs()[ 0 ]!.classList.contains( 'is-dragging' );
	expect( isDragging() ).toBe( true );
	touch( 'down', 2, false, [ 200, 100 ] );
	expect( isDragging() ).toBe( false );
	expect( changes ).not.toHaveBeenCalled();
} );

it( 'leaves two fingers alone where nothing zooms', async () => {
	size.file = 800;
	const { lightbox, zooms, drags } = create();
	lightbox.open();
	await load();
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	await pause( 40 );
	expect( [ isZooming(), zooms, drags() ] ).toEqual( [ false, [], [] ] );
	lightbox.destroy();

	size.file = 2400;
	const off = create( { zoom: false } );
	off.lightbox.open();
	await load();
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	await pause( 40 );
	expect( [ isZooming(), off.zooms, off.drags() ] ).toEqual( [
		false,
		[],
		[],
	] );
} );

it( 'ends a pinch with the item, and with the lightbox', async () => {
	const { lightbox, drags } = create();
	lightbox.open();
	await load();
	await load();
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	lightbox.goTo( 1 );
	expect( isZooming() ).toBe( false );
	// These fingers have nothing more to say.
	touch( 'move', 2, false, [ 400, 100 ] );
	await pause( 40 );
	expect( isZoomed() ).toBe( false );
	touch( 'up', 1 );
	touch( 'up', 2 );
	expect( drags() ).toEqual( [ false, true ] );
	// The leak check sees the frame of this one.
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	lightbox.destroy();
} );

it( 'keeps the wheel out of a pinch', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	await pause( 40 );
	expect( turn( { deltaY: -100 } ) ).toBe( true );
	await pause( 200 );
	expect( [ scale(), isZooming() ] ).toEqual( [ 2, true ] );
} );

/** Moves one pointer along, one place in each frame, and lets it go. */
async function draw(
	places: number[][],
	init: PointerEventInit = {},
	isReleased = true
) {
	const [ first, ...rest ] = places;
	const held = { buttons: 1, ...init };
	touch( 'down', 1, true, first, held );
	for ( const place of rest ) {
		touch( 'move', 1, true, place, held );
		await pause( 20 );
	}
	if ( isReleased ) {
		touch( 'up', 1, true, places.at( -1 ), init );
	}
}
const offset = () => [ 'x', 'y' ].map( ( key ) => property( key ) );

it.each( [ 'touch', 'mouse', 'pen' ] )(
	'moves a zoomed image with one pointer: %s',
	async ( pointerType ) => {
		const { lightbox, zooms, drags } = create();
		lightbox.open();
		await load();
		lightbox.zoomTo( 2 );
		await draw(
			[
				[ 500, 400 ],
				[ 504, 400 ],
				[ 520, 390 ],
				[ 600, 370 ],
			],
			{ pointerType },
			false
		);
		expect( offset() ).toEqual( [ '100px', '-30px' ] );
		expect( isZooming() ).toBe( true );
		// It rests before it is let go, so nothing glides.
		await pause( 130 );
		touch( 'up', 1, true, [ 600, 370 ], { pointerType } );
		expect( isZooming() ).toBe( false );
		expect( offset() ).toEqual( [ '100px', '-30px' ] );
		expect( zooms ).toEqual( [ [ 0, 1, 2 ] ] );
		// Far beyond: it stops where its edge is at the edge of the stage.
		await draw(
			[
				[ 100, 100 ],
				[ 900, 700 ],
			],
			{ pointerType }
		);
		await pause( 40 );
		expect( offset() ).toEqual( [ '300px', '200px' ] );
		// No toggle, and the track stays.
		expect( zooms ).toHaveLength( 1 );
		expect( drags() ).toEqual( [ false ] );
	}
);

it( 'ends a mouse pan whose release was not told', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	const mouse = { pointerType: 'mouse' };
	await draw(
		[
			[ 500, 400 ],
			[ 520, 400 ],
		],
		mouse,
		false
	);
	touch( 'move', 1, true, [ 700, 400 ], mouse );
	expect( isZooming() ).toBe( false );
	expect( offset() ).toEqual( [ '20px', '0px' ] );
	// The other buttons of the mouse do not move it.
	touch( 'down', 1, true, [ 500, 400 ], { ...mouse, button: 2, buttons: 2 } );
	touch( 'move', 1, true, [ 600, 400 ], { ...mouse, buttons: 2 } );
	expect( isZooming() ).toBe( false );
} );

/** Zooms, moves the image to the left as far as it goes, and pulls again. */
async function pull( lightbox: ReturnType< typeof create >[ 'lightbox' ] ) {
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	await draw( [
		[ 900, 400 ],
		[ 100, 400 ],
	] );
	await pause( 40 );
	expect( property( 'x' ) ).toBe( '-300px' );
	touch( 'down', 1, true, [ 500, 400 ] );
	touch( 'move', 1, true, [ 501, 401 ] );
	touch( 'move', 1, true, [ 490, 400 ] );
}

it( 'hands a pull at the edge to the track, and the item changes', async () => {
	const { lightbox, drags, engine } = create();
	await pull( lightbox );
	expect( drags() ).toEqual( [ false, true ] );
	expect( isZooming() ).toBe( false );
	engine.drag( true );
	touch( 'move', 1, true, [ 300, 400 ] );
	await pause( 30 );
	expect( property( 'x' ) ).toBe( '-300px' );
	touch( 'up', 1, true, [ 300, 400 ] );
	engine.drag( false );
	engine.userChange( 1 );
	await later();
	expect( drags() ).toEqual( [ false, true ] );
	expect( isZoomed() ).toBe( false );
	expect( lightbox.index ).toBe( 1 );
} );

it( 'takes the drag back when the track comes back', async () => {
	const { lightbox, drags, engine } = create();
	await pull( lightbox );
	engine.drag( true );
	touch( 'up', 1, true, [ 470, 400 ] );
	// Not before: the engine would cancel the drag that is about to end.
	expect( drags() ).toEqual( [ false, true ] );
	engine.drag( false );
	expect( drags() ).toEqual( [ false, true ] );
	await later();
	expect( drags() ).toEqual( [ false, true, false ] );
	expect( isZoomed() ).toBe( true );
	// The same when no drag came of it at all.
	touch( 'down', 1, true, [ 500, 400 ] );
	touch( 'move', 1, true, [ 494, 400 ] );
	touch( 'up', 1, true, [ 494, 400 ] );
	expect( drags() ).toEqual( [ false, true, false, true, false ] );
} );

it( 'has no track to hand over to with a single item', async () => {
	const { lightbox, drags } = create( { items: list( 'a' ) } );
	await pull( lightbox );
	expect( drags() ).not.toContain( true );
	expect( isZooming() ).toBe( true );
} );

const FLICK = [
	[ 500, 400 ],
	[ 510, 400 ],
	[ 530, 400 ],
	[ 550, 400 ],
];

it( 'glides after a quick release, up to the next press', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	await draw( FLICK );
	expect( isZooming() ).toBe( true );
	await pause( 60 );
	expect( parseFloat( property( 'x' ) ) ).toBeGreaterThan( 51 );
	touch( 'down', 1, true, [ 500, 400 ] );
	expect( isZooming() ).toBe( false );
	const held = property( 'x' );
	await pause( 40 );
	expect( property( 'x' ) ).toBe( held );
	touch( 'up', 1, true, [ 500, 400 ] );

	// And at most up to its bounds.
	await draw( [
		[ 100, 400 ],
		[ 200, 400 ],
		[ 330, 400 ],
	] );
	await pause( 200 );
	expect( property( 'x' ) ).toBe( '300px' );
	expect( isZooming() ).toBe( false );
} );

it( 'ends a glide with the item, the wheel and the lightbox', async () => {
	const { lightbox } = create();
	lightbox.open();
	await load();
	await load();
	lightbox.zoomTo( 2 );
	await draw( FLICK );
	turn( { deltaY: -10 } );
	await pause( 200 );
	expect( isZooming() ).toBe( false );
	await draw( FLICK );
	expect( isZooming() ).toBe( true );
	lightbox.goTo( 1 );
	expect( isZooming() ).toBe( false );
	lightbox.zoomTo( 2 );
	await draw( FLICK );
	expect( isZooming() ).toBe( true );
	// The leak check sees a frame that is left.
	lightbox.destroy();
} );

it( 'never glides when less motion is asked for', async () => {
	vi.stubGlobal( 'matchMedia', ( query: string ) => ( {
		matches: query.includes( 'reduced-motion' ),
		addEventListener() {},
		removeEventListener() {},
	} ) );
	const { lightbox } = create();
	lightbox.open();
	await load();
	lightbox.zoomTo( 2 );
	await draw( FLICK );
	expect( isZooming() ).toBe( false );
	await pause( 40 );
	expect( property( 'x' ) ).toBe( '50px' );
} );

/** Two taps of a finger at two places. */
function tapTwice(
	[ first, second ] = [
		[ 90, 45 ],
		[ 100, 50 ],
	]
) {
	for ( const place of [ first, second ] ) {
		touch( 'down', 1, true, place );
		touch( 'up', 1, true, place );
	}
}

/** What a finger touches is the image, and not the slide around it. */
const onImage = () => {
	const { dispatchEvent } = EventTarget.prototype;
	vi.spyOn(
		find( 'image' ).closest( '.is-current' )!,
		'dispatchEvent'
	).mockImplementation( ( event ) =>
		dispatchEvent.call(
			document.querySelector( '.is-current .zenlightbox-image' ),
			event
		)
	);
};

it( 'toggles with a double tap around the second place', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	// Beside the image they do nothing.
	tapTwice();
	expect( zooms ).toEqual( [] );
	onImage();
	tapTwice();
	expect( zooms ).toEqual( [ [ 0, 1, 2 ] ] );
	expect( offset() ).toEqual( [ '-100px', '-50px' ] );
	tapTwice();
	expect( zooms.at( -1 ) ).toEqual( [ 0, 2, 1 ] );
	expect( isZooming() ).toBe( false );
} );

it( 'has no double tap without `zoomDoubleTap`, and all the rest', async () => {
	const { lightbox, zooms } = create( { zoomDoubleTap: false } );
	lightbox.open();
	await load();
	onImage();
	tapTwice();
	expect( zooms ).toEqual( [] );
	land();
	touch( 'move', 2, false, [ 300, 100 ] );
	await pause( 40 );
	expect( scale() ).toBe( 2 );
} );

it( 'does not count a tap on the item before', async () => {
	const { lightbox, zooms } = create();
	lightbox.open();
	await load();
	await load();
	onImage();
	touch( 'down', 1, true );
	touch( 'up', 1, true );
	lightbox.goTo( 1 );
	const image = document.querySelector( '.is-current .zenlightbox-image' )!;
	for ( const type of [ 'pointerdown', 'pointerup' ] ) {
		image.dispatchEvent(
			new PointerEvent( type, {
				bubbles: true,
				pointerType: 'touch',
				pointerId: 1,
				isPrimary: true,
			} )
		);
	}
	expect( zooms ).toEqual( [] );
} );
