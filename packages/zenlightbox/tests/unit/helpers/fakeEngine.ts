/**
 * An engine without a layout. It keeps the order of src/engines/engine.ts and
 * says what it was asked for. A real one is tested in a browser.
 */
import type {
	EngineCapabilities,
	EngineEventMap,
	EngineFactory,
	EngineMountOptions,
	StageEngine,
} from '../../../src/engines/engine.js';

/** The name of a method and what it got. */
type Call = {
	[ K in keyof StageEngine ]: StageEngine[ K ] extends (
		...args: infer A
	) => unknown
		? [ K, ...A ]
		: never;
}[ Exclude< keyof StageEngine, 'on' | 'createZoom' > ];

type Handlers = {
	[ K in keyof EngineEventMap ]: Set<
		( detail: EngineEventMap[ K ] ) => void
	>;
};

/**
 * @param options
 * @param options.async        Reports the `change` and the `settle` of a call
 *                             in later tasks.
 * @param options.failMount    Throws in mount().
 * @param options.capabilities What differs from an engine that can do all but
 *                             the touch zoom.
 */
export function createFakeEngine( {
	async = false,
	failMount = false,
	capabilities = {},
}: {
	async?: boolean;
	failMount?: boolean;
	capabilities?: Partial< EngineCapabilities >;
} = {} ) {
	const calls: Call[] = [];
	let handlers: Handlers;
	let slides: readonly HTMLElement[] = [];
	let index = 0;
	let isDragging = false;
	let timers: ReturnType< typeof setTimeout >[] = [];
	let settling: ReturnType< typeof setTimeout > | undefined;

	function emit< K extends keyof EngineEventMap >(
		type: K,
		detail: EngineEventMap[ K ]
	) {
		for ( const handler of [ ...handlers[ type ] ] ) {
			handler( detail );
		}
	}

	function change( next: number, byUser: boolean ) {
		if ( next !== index ) {
			const previousIndex = index;
			index = next;
			emit( 'change', { index, previousIndex, byUser } );
		}
	}

	function settle() {
		clearTimeout( settling );
		if ( async ) {
			settling = setTimeout( () => emit( 'settle', { index } ) );
		} else {
			emit( 'settle', { index } );
		}
	}

	function move( next: number ) {
		if ( async ) {
			clearTimeout( settling );
			timers.push( setTimeout( () => change( next, false ) ) );
		} else {
			change( next, false );
		}
		settle();
	}

	function drag( isActive: boolean ) {
		isDragging = isActive;
		emit( isActive ? 'dragstart' : 'dragend', {} );
	}

	function stop() {
		timers.forEach( clearTimeout );
		timers = [];
		clearTimeout( settling );
	}

	const factory: EngineFactory = () => {
		handlers = {
			change: new Set(),
			settle: new Set(),
			tap: new Set(),
			dragstart: new Set(),
			dragend: new Set(),
		};
		const end = ( step: 1 | -1, loop: boolean ) => {
			const next = index + step;
			return loop
				? ( next + slides.length ) % slides.length
				: Math.max( 0, Math.min( next, slides.length - 1 ) );
		};
		let loop = false;
		return {
			mount( stage: HTMLElement, options: EngineMountOptions ) {
				calls.push( [ 'mount', stage, options ] );
				if ( failMount ) {
					throw new Error( 'No engine' );
				}
				( { slides, index, loop } = options );
			},
			destroy() {
				calls.push( [ 'destroy' ] );
				stop();
			},
			goTo( next, options ) {
				calls.push( [ 'goTo', next, options ] );
				move( next );
			},
			next( options ) {
				calls.push( [ 'next', options ] );
				move( end( 1, loop ) );
			},
			prev( options ) {
				calls.push( [ 'prev', options ] );
				move( end( -1, loop ) );
			},
			get index() {
				return index;
			},
			get count() {
				return slides.length;
			},
			setDragEnabled( enabled ) {
				calls.push( [ 'setDragEnabled', enabled ] );
				if ( ! enabled && isDragging ) {
					drag( false );
				}
			},
			on( type, handler ) {
				handlers[ type ].add( handler );
				return () => void handlers[ type ].delete( handler );
			},
			update( options = {} ) {
				calls.push( [ 'update', options ] );
				if ( options.slides ) {
					stop();
					slides = options.slides;
				}
				index = options.index ?? index;
			},
			capabilities: {
				loop: true,
				rtl: true,
				mouseDrag: true,
				touchZoom: false,
				...capabilities,
			},
		};
	};

	return {
		factory,
		/** Every call but those of on(), in order. */
		calls,
		/** What a drag to another item reports, after `drag( false )`. */
		userChange( next: number ) {
			change( next, true );
			settle();
		},
		tap: (
			target: EventTarget | null,
			detail: Partial< EngineEventMap[ 'tap' ] > = {}
		) =>
			emit( 'tap', {
				target,
				x: 1,
				y: 1,
				pointerType: 'mouse',
				...detail,
			} ),
		drag,
		/** For an engine that does not keep the rules. */
		emit,
	};
}
