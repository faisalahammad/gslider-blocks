import { report } from './report.js';
import type {
	ZenLightboxEvent,
	ZenLightboxEventMap,
	ZenLightboxInstance,
} from './types.js';

/** Every name of ZenLightboxEventMap. */
export const EVENT_NAMES = [
	'beforeopen',
	'open',
	'change',
	'settle',
	'load',
	'error',
	'zoom',
	'video',
	'slideshow',
	'fullscreen',
	'beforeclose',
	'close',
	'destroy',
] as const satisfies readonly ( keyof ZenLightboxEventMap )[];

/** ZenLightboxEvent for any event map `M`. */
type EventOf< M, K extends keyof M > = Omit<
	ZenLightboxEvent< never >,
	'type' | 'detail'
> & { readonly type: K; readonly detail: Readonly< M[ K ] > };

type Handler< M, K extends keyof M > = ( event: EventOf< M, K > ) => void;

/**
 * Keeps the listeners of one lightbox. A name that is not in `names` and a
 * handler that is no function are ignored.
 */
export function createEmitter< M = ZenLightboxEventMap >(
	names: readonly ( keyof M )[],
	lightbox: ZenLightboxInstance
) {
	// Each registration has an object of its own. It tells a handler that was
	// removed and added again from the one that was there before.
	const listeners = new Map(
		names.map( ( name ) => [
			name,
			new Map< Handler< M, never >, object >(),
		] )
	);

	return {
		on< K extends keyof M >( type: K, handler: Handler< M, K > ) {
			const list = listeners.get( type );
			if ( ! list || typeof handler !== 'function' ) {
				return () => {};
			}
			const registration = list.get( handler ) ?? {};
			list.set( handler, registration );
			return () => {
				if ( list.get( handler ) === registration ) {
					list.delete( handler );
				}
			};
		},

		off< K extends keyof M >( type: K, handler: Handler< M, K > ) {
			listeners.get( type )?.delete( handler );
		},

		/**
		 * Calls the listeners in the order they were added. One that is removed
		 * meanwhile is not called, one that is added waits for the next emit.
		 * What a listener returns is not looked at, a promise neither.
		 *
		 * @param type
		 * @param detail             Frozen here, on the first level.
		 * @param options
		 * @param options.cancelable
		 * @return The event, for its `defaultPrevented`.
		 */
		emit< K extends keyof M >(
			type: K,
			detail: M[ K ],
			options?: { cancelable?: boolean }
		): EventOf< M, K > {
			// A page may have changed Object.prototype.
			const cancelable =
				!! options &&
				Object.hasOwn( options, 'cancelable' ) &&
				options.cancelable === true;
			let isRunning = true;
			let isPrevented = false;
			const event = Object.freeze( {
				type,
				detail: Object.freeze( detail ),
				lightbox,
				cancelable,
				get defaultPrevented() {
					return isPrevented;
				},
				preventDefault() {
					isPrevented ||= cancelable && isRunning;
				},
			} );
			const list = listeners.get( type );
			for ( const [ handler, registration ] of [ ...( list ?? [] ) ] ) {
				if ( list?.get( handler ) === registration ) {
					try {
						( handler as Handler< M, K > )( event );
					} catch ( error ) {
						report(
							'error',
							`a "${ String( type ) }" listener failed.`,
							error
						);
					}
				}
			}
			isRunning = false;
			return event;
		},

		clear() {
			listeners.forEach( ( list ) => list.clear() );
		},
	};
}

/**
 * Reads the option `on`: the functions that `input` itself holds under a known
 * name. A value that cannot be read is left out.
 */
export function readListeners< M = ZenLightboxEventMap >(
	input: unknown,
	names: readonly ( keyof M )[] = EVENT_NAMES as readonly PropertyKey[] as readonly ( keyof M )[]
): ReadonlyMap< keyof M, Handler< M, keyof M > > {
	const found = new Map< keyof M, Handler< M, keyof M > >();
	for ( const name of names ) {
		try {
			// null has no own keys to ask for: that throws too.
			if ( typeof input === 'object' && Object.hasOwn( input!, name ) ) {
				const handler = ( input as M )[ name ];
				if ( typeof handler === 'function' ) {
					found.set( name, handler as Handler< M, keyof M > );
				}
			}
		} catch {
			// A getter or a proxy that throws.
		}
	}
	return found;
}
