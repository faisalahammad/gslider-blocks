/**
 * What the engine asks of Swiper and what it makes of its events, with a
 * constructor that only keeps the books. tests/browser/engine.spec.ts has the
 * real one.
 */
import RealSwiper from 'swiper';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EngineMountOptions } from '../../src/engines/engine.js';
import { swiperEngine } from '../../src/engines/swiper.js';
import type { SwiperConstructor } from '../../src/engines/swiper.js';
import { useDialog } from './helpers/dialog.js';

useDialog();

type Handler = ( swiper: unknown, event?: unknown ) => void;

/** The Swipers of a test, in the order they were made. */
let made: StubSwiper[] = [];

class StubSwiper {
	realIndex: number;
	animating = false;
	allowTouchMove = true;
	/** What a method returns, by its name. */
	answers: Record< string, unknown > = {};
	/** Runs inside slideTo(), slideNext() and the like. */
	during = () => {};
	calls: unknown[][] = [];
	handlers = new Map< string, Handler[] >();

	constructor(
		readonly element: HTMLElement,
		readonly parameters: Record< string, unknown >
	) {
		this.realIndex = parameters.initialSlide as number;
		made.push( this );
	}
	private call( name: string, ...args: unknown[] ) {
		this.calls.push( [ name, ...args ] );
		this.during();
		return this.answers[ name ] ?? true;
	}
	slideTo = ( ...args: unknown[] ) => this.call( 'slideTo', ...args );
	slideToLoop = ( ...args: unknown[] ) => this.call( 'slideToLoop', ...args );
	slideNext = ( ...args: unknown[] ) => this.call( 'slideNext', ...args );
	slidePrev = ( ...args: unknown[] ) => this.call( 'slidePrev', ...args );
	onTouchEnd = ( event: PointerEvent ) =>
		this.call( 'onTouchEnd', event.type, event.pointerId );
	update = () => void this.calls.push( [ 'update' ] );
	destroy = ( ...args: unknown[] ) =>
		void this.calls.push( [ 'destroy', ...args ] );
	on( type: string, handler: Handler ) {
		this.handlers.set( type, [
			...( this.handlers.get( type ) ?? [] ),
			handler,
		] );
	}
	emit( type: string, event?: unknown ) {
		this.handlers.get( type )?.forEach( ( run ) => run( this, event ) );
	}
	/** What Swiper does when another item becomes the current one. */
	show( index: number ) {
		this.realIndex = index;
		this.emit( 'realIndexChange' );
	}
}
const Swiper = StubSwiper as unknown as SwiperConstructor;

function mount(
	options: Partial< EngineMountOptions > = {},
	factory = swiperEngine( { Swiper } )
) {
	const stage = document.createElement( 'div' );
	const track = document.createElement( 'div' );
	const slides = [ 1, 2, 3 ].map( () => document.createElement( 'div' ) );
	track.append( ...slides );
	stage.append( track );
	const engine = factory();
	const log: unknown[] = [];
	for ( const type of [
		'change',
		'settle',
		'tap',
		'dragstart',
		'dragend',
	] as const ) {
		engine.on( type, ( detail ) => void log.push( [ type, detail ] ) );
	}
	engine.mount( stage, {
		track,
		slides,
		index: 0,
		loop: false,
		rtl: false,
		duration: 300,
		...options,
	} );
	return { engine, log, stage, track, slides, swiper: made.at( -1 )! };
}
const change = ( index: number, previousIndex: number, byUser: boolean ) => [
	'change',
	{ index, previousIndex, byUser },
];

beforeEach( () => void ( made = [] ) );
afterEach( () => vi.unstubAllGlobals() );

describe( 'mount', () => {
	it( 'gives Swiper these parameters and no other', () => {
		const { stage, swiper } = mount( {
			index: 2,
			loop: true,
			duration: 0,
		} );
		expect( swiper.element ).toBe( stage );
		expect( swiper.parameters ).toEqual( {
			initialSlide: 2,
			slidesPerView: 1,
			updateOnWindowResize: false,
			loop: true,
			speed: 0,
			keyboard: { enabled: false },
			a11y: { enabled: false },
			touchEventsTarget: 'container',
			wrapperClass: 'zenlightbox-track',
			slideClass: 'zenlightbox-slide',
			containerModifierClass: 'zenlightbox-engine-',
			slideActiveClass: 'zenlightbox-engine-active',
			slidePrevClass: 'zenlightbox-engine-prev',
			slideNextClass: 'zenlightbox-engine-next',
			slideVisibleClass: 'zenlightbox-engine-visible',
			slideFullyVisibleClass: 'zenlightbox-engine-fully-visible',
			slideBlankClass: 'zenlightbox-engine-blank',
			noSwipingClass: 'zenlightbox-no-drag',
			runCallbacksOnInit: false,
			loopPreventsSliding: false,
			simulateTouch: true,
			allowTouchMove: true,
		} );
	} );

	it( 'reads the global once, and not before', () => {
		const read = vi.fn( () => StubSwiper );
		Object.defineProperty( globalThis, 'Swiper', {
			configurable: true,
			get: read,
		} );
		for ( const factory of [ swiperEngine(), swiperEngine( {} ) ] ) {
			read.mockClear();
			const engine = factory();
			engine.setDragEnabled( true );
			expect( read ).not.toHaveBeenCalled();
			const { engine: mounted } = mount( {}, factory );
			mounted.goTo( 1 );
			mounted.update( { index: 0 } );
			expect( read ).toHaveBeenCalledTimes( 1 );
		}
		read.mockClear();
		mount();
		expect( read ).not.toHaveBeenCalled();
		Reflect.deleteProperty( globalThis, 'Swiper' );
	} );

	it( 'throws without a Swiper that it can use', () => {
		expect( () => mount( {}, swiperEngine() ) ).toThrow( 'missing' );
		const other = ( members: object ) =>
			function () {
				return members;
			};
		for ( const [ given, message ] of [
			[ document.createElement( 'div' ), 'missing' ],
			[ {}, 'missing' ],
			[ 'Swiper', 'missing' ],
			[ () => {}, 'constructor' ],
			[
				function () {
					throw new Error( 'Broken' );
				},
				'Broken',
			],
			[ other( {} ), 'another kind' ],
			[ other( [ 1 ] ), 'another kind' ],
			[ other( { slideTo() {}, on() {} } ), 'another kind' ],
			[ other( { slideTo() {}, destroy() {} } ), 'another kind' ],
		] as const ) {
			vi.stubGlobal( 'Swiper', given );
			expect( () => mount( {}, swiperEngine() ) ).toThrow( message );
			vi.unstubAllGlobals();
			const config = { Swiper: given as unknown as SwiperConstructor };
			expect( () => mount( {}, swiperEngine( config ) ) ).toThrow(
				message
			);
		}
	} );
} );

describe( 'the methods', () => {
	it( 'call those of Swiper', () => {
		const { engine, swiper } = mount();
		engine.goTo( 2 );
		engine.goTo( 1, { animate: false } );
		engine.next();
		engine.next( { animate: false } );
		engine.prev( { animate: true } );
		engine.prev( { animate: false } );
		engine.update();
		expect( swiper.calls ).toEqual( [
			[ 'slideTo', 2, undefined ],
			[ 'slideTo', 1, 0 ],
			[ 'slideNext', undefined ],
			[ 'slideNext', 0 ],
			[ 'slidePrev', undefined ],
			[ 'slidePrev', 0 ],
			[ 'update' ],
		] );
		const looped = mount( { loop: true } );
		looped.engine.goTo( 2 );
		looped.engine.goTo( 1, { animate: false } );
		expect( looped.swiper.calls ).toEqual( [
			[ 'slideToLoop', 2, undefined ],
			[ 'slideToLoop', 1, 0 ],
		] );
	} );

	it( 'do nothing without a Swiper', () => {
		const engine = swiperEngine()();
		engine.goTo( 1 );
		engine.next();
		engine.update();
		engine.destroy();
		expect( [ engine.index, engine.count ] ).toEqual( [ 0, 0 ] );
	} );

	it( 'say what the engine can do and where it is', () => {
		const { engine, swiper } = mount( { index: 1 } );
		expect( engine.capabilities ).toEqual( {
			loop: true,
			rtl: true,
			mouseDrag: true,
			touchZoom: false,
		} );
		expect( [ engine.index, engine.count ] ).toEqual( [ 1, 3 ] );
		swiper.show( 2 );
		expect( engine.index ).toBe( 2 );
	} );

	it( 'switch the drag, also for the Swiper after this one', () => {
		const { engine, swiper } = mount();
		engine.setDragEnabled( false );
		expect( swiper.allowTouchMove ).toBe( false );
		engine.update( { index: 1 } );
		expect( made ).toHaveLength( 2 );
		expect( made[ 1 ]!.parameters.allowTouchMove ).toBe( false );
		engine.setDragEnabled( true );
		expect( made[ 1 ]!.allowTouchMove ).toBe( true );
	} );

	it( 'make a new Swiper for new slides', async () => {
		const {
			engine,
			log,
			swiper,
			track,
			slides: old,
		} = mount( {
			loop: true,
		} );
		swiper.show( 2 );
		swiper.emit( 'sliderFirstMove' );
		const slides = [ 1, 2 ].map( () => document.createElement( 'p' ) );
		track.replaceChildren( ...slides );
		// With loop Swiper puts its own slides back in order at the end.
		const { destroy } = swiper;
		swiper.destroy = ( ...args ) => {
			destroy( ...args );
			track.append( ...old );
		};
		engine.update( { slides, index: 1 } );
		expect( swiper.calls ).toEqual( [ [ 'destroy', true, true ] ] );
		expect( made ).toHaveLength( 2 );
		expect( track.children ).toHaveLength( 2 );
		slides.forEach( ( slide, at ) =>
			expect( track.children[ at ] ).toBe( slide )
		);
		expect( made[ 1 ]!.parameters ).toEqual(
			expect.objectContaining( { initialSlide: 1, loop: true } )
		);
		expect( [ engine.index, engine.count ] ).toEqual( [ 1, 2 ] );
		// What the old one had to say is about the old slides.
		await Promise.resolve();
		expect( log ).toEqual( [] );
	} );

	it( 'end with destroy()', async () => {
		const { engine, log, stage, swiper } = mount();
		swiper.show( 1 );
		swiper.emit( 'tap', { pointerType: 'mouse' } );
		engine.destroy();
		stage.dispatchEvent( new MouseEvent( 'click', { detail: 1 } ) );
		engine.goTo( 2 );
		engine.destroy();
		await Promise.resolve();
		expect( log ).toEqual( [] );
		expect( swiper.calls ).toEqual( [ [ 'destroy', true, true ] ] );
	} );
} );

describe( 'the events', () => {
	it( 'come in the order of the contract', async () => {
		const { log, swiper } = mount();
		swiper.emit( 'sliderFirstMove' );
		swiper.emit( 'sliderMove' );
		swiper.emit( 'sliderMove' );
		await Promise.resolve();
		expect( log.splice( 0 ) ).toEqual( [ [ 'dragstart', {} ] ] );
		swiper.emit( 'touchEnd' );
		swiper.show( 1 );
		// Not in the middle of what Swiper does, but in the same task.
		expect( log ).toEqual( [] );
		await Promise.resolve();
		expect( log.splice( 0 ) ).toEqual( [
			[ 'dragend', {} ],
			change( 1, 0, true ),
		] );
		swiper.emit( 'transitionEnd' );
		await Promise.resolve();
		expect( log.splice( 0 ) ).toEqual( [ [ 'settle', { index: 1 } ] ] );
		// A press without a drag.
		swiper.emit( 'touchEnd' );
		// A press on a button with focus: the first move is not told.
		swiper.emit( 'sliderMove' );
		swiper.emit( 'touchEnd' );
		await Promise.resolve();
		expect( log ).toEqual( [
			[ 'dragstart', {} ],
			[ 'dragend', {} ],
		] );
	} );

	it( 'have one settle for a move, and none without one', async () => {
		const { engine, log, swiper } = mount( { loop: true } );
		const end = async () => {
			swiper.emit( 'transitionEnd' );
			await Promise.resolve();
			return log.splice( 0 );
		};
		expect( await end() ).toEqual( [] );
		swiper.show( 1 );
		expect( await end() ).toEqual( [
			change( 1, 0, true ),
			[ 'settle', { index: 1 } ],
		] );
		expect( await end() ).toEqual( [] );
		// The slides are put in order before the second move starts.
		swiper.show( 2 );
		await Promise.resolve();
		log.length = 0;
		swiper.during = () => {
			swiper.emit( 'transitionEnd' );
			swiper.show( 0 );
		};
		engine.goTo( 0 );
		expect( await end() ).toEqual( [
			change( 0, 2, false ),
			[ 'settle', { index: 0 } ],
		] );
		// A call that moves nothing leaves the one that runs.
		swiper.show( 1 );
		swiper.during = () => {};
		engine.goTo( 1 );
		expect( await end() ).toEqual( [
			change( 1, 0, true ),
			[ 'settle', { index: 1 } ],
		] );
	} );

	it( 'of a call come before it returns', () => {
		const { engine, log, swiper } = mount();
		swiper.during = () => {
			swiper.show( 2 );
			swiper.emit( 'transitionEnd' );
			expect( log ).toEqual( [] );
		};
		engine.goTo( 2 );
		expect( log ).toEqual( [
			change( 2, 0, false ),
			[ 'settle', { index: 2 } ],
		] );
	} );

	it( 'know a drag from a call', async () => {
		const { engine, log, swiper } = mount( { loop: true } );
		const next = async ( index: number ) => {
			swiper.show( index );
			await Promise.resolve();
			return log.splice( 0 );
		};
		// Two calls that are answered later.
		engine.goTo( 1 );
		engine.goTo( 2 );
		expect( await next( 1 ) ).toEqual( [ change( 1, 0, false ) ] );
		expect( await next( 2 ) ).toEqual( [ change( 2, 1, false ) ] );
		expect( await next( 0 ) ).toEqual( [ change( 0, 2, true ) ] );
		// One that is refused.
		swiper.answers.slideNext = false;
		engine.next();
		expect( await next( 1 ) ).toEqual( [ change( 1, 0, true ) ] );
		// One that is never answered.
		engine.goTo( 1 );
		swiper.emit( 'sliderFirstMove' );
		swiper.emit( 'touchEnd' );
		expect( ( await next( 2 ) ).at( -1 ) ).toEqual( change( 2, 1, true ) );
		// A call amid a drag, and then the end of the drag.
		swiper.emit( 'sliderFirstMove' );
		engine.goTo( 0 );
		swiper.emit( 'sliderMove' );
		expect( ( await next( 0 ) ).at( -1 ) ).toEqual( change( 0, 2, false ) );
		swiper.emit( 'touchEnd' );
		expect( ( await next( 1 ) ).at( -1 ) ).toEqual( change( 1, 0, true ) );
		// The same item again.
		expect( await next( 1 ) ).toEqual( [] );
	} );

	it( 'go on when a method throws', () => {
		const { engine, log, swiper } = mount();
		swiper.during = () => {
			throw new Error( 'No' );
		};
		expect( () => engine.goTo( 1 ) ).toThrow( 'No' );
		swiper.during = () => swiper.show( 1 );
		engine.goTo( 1 );
		expect( log ).toEqual( [ change( 1, 0, false ) ] );
	} );

	it( 'let a handler destroy the engine or give new slides', async () => {
		const { engine, log, swiper } = mount();
		engine.on( 'change', () => engine.destroy() );
		swiper.show( 1 );
		swiper.emit( 'transitionEnd' );
		await Promise.resolve();
		expect( log ).toEqual( [ change( 1, 0, true ) ] );
		expect( swiper.calls ).toEqual( [ [ 'destroy', true, true ] ] );
	} );

	it( 'have a tap for a press that a click confirms', async () => {
		const { log, slides, stage, swiper } = mount();
		document.body.append( stage );
		const click = async ( init: MouseEventInit = {} ) => {
			slides[ 0 ]!.dispatchEvent(
				new MouseEvent( 'click', {
					bubbles: true,
					detail: 1,
					clientX: 5,
					clientY: 6,
					...init,
				} )
			);
			await Promise.resolve();
			return log.splice( 0 );
		};
		const press = () => {
			swiper.emit( 'touchStart' );
			swiper.emit( 'tap', { pointerType: 'pen' } );
		};
		press();
		expect( await click() ).toEqual( [
			[ 'tap', { target: slides[ 0 ], x: 5, y: 6, pointerType: 'pen' } ],
		] );
		// Of a key, of a script, or after a drag.
		expect( await click() ).toEqual( [] );
		press();
		expect( await click( { detail: 2 } ) ).toEqual( [] );
		press();
		expect( await click( { ctrlKey: true } ) ).toEqual( [] );
		// A long press has no click. The drag after it has one.
		press();
		swiper.emit( 'touchStart' );
		expect( await click() ).toEqual( [] );
		stage.remove();
	} );
} );

it( 'works with a Swiper that does not pass itself to its handlers', async () => {
	class OlderSwiper extends StubSwiper {
		override emit( type: string, ...args: unknown[] ) {
			this.handlers
				.get( type )
				?.forEach( ( run ) => ( run as ( ...a: unknown[] ) => void )( ...args ) );
		}
	}
	const { log, stage, swiper, track } = mount(
		{},
		swiperEngine( { Swiper: OlderSwiper as unknown as SwiperConstructor } )
	);
	swiper.emit( 'sliderMove', new MouseEvent( 'mousemove' ) );
	swiper.emit( 'touchEnd', new MouseEvent( 'mouseup' ) );
	swiper.show( 1 );
	swiper.emit( 'transitionEnd' );
	swiper.show( 2 );
	await Promise.resolve();
	expect( log.splice( 0 ) ).toEqual( [
		[ 'dragstart', {} ],
		[ 'dragend', {} ],
		change( 1, 0, true ),
		[ 'settle', { index: 1 } ],
		change( 2, 1, true ),
	] );

	const tap = async ( event: Event ) => {
		swiper.emit( 'tap', event );
		stage.dispatchEvent( new MouseEvent( 'click', { detail: 1 } ) );
		await Promise.resolve();
		return log.splice( 0 );
	};
	const detail = { target: stage, x: 0, y: 0 };
	expect(
		await tap( new PointerEvent( 'pointerup', { pointerType: 'pen' } ) )
	).toEqual( [ [ 'tap', { ...detail, pointerType: 'pen' } ] ] );
	// One that follows mouse events does not say which pointer it was.
	stage.dispatchEvent(
		new PointerEvent( 'pointerdown', { pointerType: 'mouse' } )
	);
	expect( await tap( new MouseEvent( 'mouseup' ) ) ).toEqual( [
		[ 'tap', { ...detail, pointerType: 'mouse' } ],
	] );

	const ended = vi.fn();
	track.addEventListener( 'transitionend', ended );
	Object.assign( track, { getAnimations: () => [] } );
	swiper.animating = true;
	swiper.emit( 'transitionStart' );
	await new Promise( requestAnimationFrame );
	expect( ended ).toHaveBeenCalledTimes( 1 );
} );

it( 'leaves the copy of a slide on which an older Swiper ends', async () => {
	const { log, slides, swiper } = mount( { loop: true, index: 2 } );
	const copy = document.createElement( 'div' );
	const older = Object.assign( swiper, {
		slides: [ copy, ...slides, copy ],
		activeIndex: 4,
	} );
	swiper.during = () => {
		older.activeIndex = 1;
		swiper.emit( 'transitionEnd' );
	};
	swiper.show( 0 );
	swiper.emit( 'transitionEnd' );
	swiper.emit( 'transitionEnd' );
	await Promise.resolve();
	expect( swiper.calls ).toEqual( [ [ 'slideToLoop', 0, 0, false ] ] );
	expect( log ).toEqual( [
		change( 0, 2, true ),
		[ 'settle', { index: 0 } ],
	] );
} );

it( 'has a tap for a press with a small move while drag is off', async () => {
	const { engine, log, slides, stage } = mount();
	document.body.append( stage );
	const target = slides[ 0 ]!;
	/** Swiper tells no tap here, as it does after any move of the mouse. */
	const press = async ( moved: number, init: PointerEventInit = {} ) => {
		const shared = { bubbles: true, clientY: 9 };
		target.dispatchEvent(
			new PointerEvent( 'pointerdown', {
				...shared,
				clientX: 5,
				isPrimary: true,
				pointerType: 'mouse',
				...init,
			} )
		);
		target.dispatchEvent(
			new MouseEvent( 'click', {
				...shared,
				clientX: 5 + moved,
				detail: 1,
			} )
		);
		await Promise.resolve();
		return log.splice( 0 );
	};
	expect( await press( 1 ) ).toEqual( [] );
	engine.setDragEnabled( false );
	expect( await press( 4 ) ).toEqual( [
		[ 'tap', { target, x: 9, y: 9, pointerType: 'mouse' } ],
	] );
	expect( await press( 5 ) ).toEqual( [] );
	// A pan of the zoomed image that ends where it began.
	const wander = () =>
		target.dispatchEvent(
			new PointerEvent( 'pointermove', { bubbles: true, clientX: 60 } )
		);
	target.addEventListener( 'pointerdown', wander );
	expect( await press( 0 ) ).toEqual( [] );
	target.removeEventListener( 'pointerdown', wander );
	expect( await press( 0, { isPrimary: false } ) ).toEqual( [] );
	target.classList.add( 'zenlightbox-no-drag' );
	expect( await press( 0 ) ).toEqual( [] );
	stage.remove();
} );

it( 'ends a drag that the browser cancels', () => {
	const { stage, swiper } = mount();
	const cancel = () =>
		stage.dispatchEvent(
			new PointerEvent( 'pointercancel', { pointerId: 4 } )
		);
	cancel();
	expect( swiper.calls ).toEqual( [] );
	swiper.emit( 'sliderFirstMove' );
	cancel();
	expect( swiper.calls ).toEqual( [ [ 'onTouchEnd', 'pointerup', 4 ] ] );
	Reflect.deleteProperty( swiper, 'onTouchEnd' );
	expect( cancel ).not.toThrow();
} );

it( 'ends a move for which no transition runs', async () => {
	const { engine, swiper, track } = mount();
	const ended = vi.fn();
	track.addEventListener( 'transitionend', ended );
	const frame = () => new Promise( requestAnimationFrame );
	let running: unknown[] = [ {} ];
	Object.assign( track, { getAnimations: () => running } );
	swiper.emit( 'transitionStart' );
	swiper.animating = true;
	await frame();
	expect( ended ).not.toHaveBeenCalled();
	running = [];
	swiper.emit( 'transitionStart' );
	swiper.emit( 'transitionStart' );
	await frame();
	expect( ended ).toHaveBeenCalledTimes( 1 );
	swiper.animating = false;
	swiper.emit( 'transitionStart' );
	await frame();
	swiper.animating = true;
	swiper.emit( 'transitionStart' );
	engine.destroy();
	await frame();
	expect( ended ).toHaveBeenCalledTimes( 1 );
} );

it( 'takes the constructor of the package as it is typed', () => {
	expect( swiperEngine( { Swiper: RealSwiper } ) ).toBeTypeOf( 'function' );
} );

describe( 'the classic script', () => {
	it( 'has the engine as its default', async () => {
		await import( '../../src/global.js' );
		const { createLightbox, swiperEngine: exported } = window.ZenLightbox;
		expect( exported ).toBe( swiperEngine );
		vi.stubGlobal( 'Swiper', StubSwiper );
		const warned = vi.spyOn( console, 'warn' ).mockReturnValue();
		const items = [ { src: 'a.jpg' } ];
		const first = createLightbox( { items } );
		expect( first.open() ).toBe( true );
		expect( made ).toHaveLength( 1 );
		first.destroy();
		// A key of the caller stays, also an empty one.
		expect( createLightbox( { items, engine: undefined } ).open() ).toBe(
			false
		);
		const engine = vi.fn( () => {
			throw new Error( 'Mine' );
		} );
		const failed = vi.spyOn( console, 'error' ).mockReturnValue();
		expect( createLightbox( { items, engine } ).open() ).toBe( false );
		expect( engine ).toHaveBeenCalledTimes( 1 );
		failed.mockRestore();
		expect( warned ).not.toHaveBeenCalled();

		// Each value is read once, and nothing throws.
		const get = vi.fn( () => items );
		const read = createLightbox(
			Object.defineProperty( {}, 'items', { get, enumerable: true } )
		);
		expect( get ).toHaveBeenCalledTimes( 1 );
		expect( read.items ).toHaveLength( 1 );
		const revoked = Proxy.revocable( {}, {} );
		revoked.revoke();
		for ( const options of [
			undefined,
			null,
			5,
			'abc',
			[ 1 ],
			() => {},
			revoked.proxy,
		] ) {
			expect( createLightbox( options as object ).items ).toEqual( [] );
		}
		expect( warned ).not.toHaveBeenCalled();
		warned.mockRestore();
	} );
} );
