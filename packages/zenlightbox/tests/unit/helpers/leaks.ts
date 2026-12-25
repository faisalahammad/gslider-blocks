/**
 * Counts what stays behind: listeners, timers and elements of the library.
 * Call it before the code under test. Counts nothing that was there before. With
 * useDialog(), wait for a task before check(): the stand-in sends `close` late.
 */
import { expect } from 'vitest';

type Listener = readonly [ EventTarget, string, unknown, boolean ];

const isCapture = ( options: unknown ) =>
	typeof options === 'object'
		? !! ( options as AddEventListenerOptions | null )?.capture
		: !! options;

export function watchLeaks() {
	const listeners = new Map< Listener, AbortSignal | undefined >();
	const timers = new Set< unknown >();
	const proto = EventTarget.prototype;
	const { addEventListener, removeEventListener } = proto;
	const { setTimeout, clearTimeout, setInterval, clearInterval } = globalThis;

	const find = ( ...wanted: Listener ) =>
		[ ...listeners.keys() ].find( ( entry ) =>
			entry.every( ( part, index ) => part === wanted[ index ] )
		);

	proto.addEventListener = function ( type, handler, options ) {
		const entry = [ this, type, handler, isCapture( options ) ] as const;
		const signal = ( options as AddEventListenerOptions | undefined )
			?.signal;
		if ( handler && ! signal?.aborted && ! find( ...entry ) ) {
			listeners.set( entry, signal );
		}
		addEventListener.call( this, type, handler, options );
	};
	proto.removeEventListener = function ( type, handler, options ) {
		const entry = find( this, type, handler, isCapture( options ) );
		if ( entry ) {
			listeners.delete( entry );
		}
		removeEventListener.call( this, type, handler, options );
	};
	Object.assign( globalThis, {
		setTimeout( call: () => void, delay?: number ) {
			const timer = setTimeout( () => {
				timers.delete( timer );
				call();
			}, delay );
			timers.add( timer );
			return timer;
		},
		clearTimeout( timer: number ) {
			timers.delete( timer );
			clearTimeout( timer );
		},
		setInterval( call: () => void, delay?: number ) {
			const timer = setInterval( call, delay );
			timers.add( timer );
			return timer;
		},
		clearInterval( timer: number ) {
			timers.delete( timer );
			clearInterval( timer );
		},
	} );

	return {
		/** Fails when something is left. */
		check() {
			const left = [ ...listeners ]
				.filter(
					( [ [ target ], signal ] ) =>
						! signal?.aborted &&
						// Told once, and never again.
						! ( target instanceof AbortSignal && target.aborted )
				)
				.map( ( [ [ target, type ] ] ) => `${ type } on ${ target }` );
			expect( left, 'listeners' ).toEqual( [] );
			expect( timers.size, 'timers' ).toBe( 0 );
			expect(
				document.querySelectorAll( '[class*="zenlightbox"]' ),
				'elements'
			).toHaveLength( 0 );
		},
		restore() {
			Object.assign( proto, { addEventListener, removeEventListener } );
			Object.assign( globalThis, {
				setTimeout,
				clearTimeout,
				setInterval,
				clearInterval,
			} );
		},
	};
}
