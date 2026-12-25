import type { StageEngine } from '../engines/engine.js';
import { createEmitter } from './events.js';
import type { ItemRenderer, RenderedItem } from './media.js';
import { CORE_OPTIONS, readKeys } from './options.js';
import { report } from './report.js';
import type { ButtonHandle, ToolbarButton } from './toolbar.js';
import type {
	ChangeCause,
	ItemType,
	OptionSpec,
	ZenLightboxEvent,
	ZenLightboxEventMap,
	ZenLightboxInstance,
	ZenLightboxItem,
	ZenLightboxLabels,
} from './types.js';

/**
 * A feature in a file of its own. It is set up at every open and taken down at
 * every close, and keeps nothing between the two.
 */
export interface ZenLightboxModule {
	/** Also the option that turns it on. */
	readonly name: string;
	/** The options it adds, the one with its name included. */
	readonly options: Readonly< Record< string, OptionSpec > >;
	/** May return what takes it down. Not a promise. */
	setup( api: ModuleApi ): void | ( () => void );
}

/** A state class on the dialog. */
export type StateName = keyof typeof STATE_CLASSES;

/** A method of the lightbox that does nothing until a module provides it. */
export type ProvidedMethod = ( typeof PROVIDED_METHODS )[ number ];

export type RegionName = ( typeof REGIONS )[ number ];

export interface Slide {
	readonly holder: HTMLElement;
	/** Null while the holder is empty. */
	readonly media: HTMLElement | null;
	readonly item: Readonly< ZenLightboxItem >;
}

/**
 * What a module gets, for one open. What it adds here is taken back after its
 * teardown. From then on every member does nothing.
 */
export interface ModuleApi {
	readonly lightbox: ZenLightboxInstance;
	/** The options of the lightbox, those of the module included. */
	readonly options: Readonly< Record< string, unknown > >;
	readonly elements: Readonly< {
		dialog: HTMLDialogElement;
		wrapper: HTMLElement;
		stage: HTMLElement;
		toolbar: HTMLElement;
	} >;
	readonly engine: StageEngine;
	/** Aborts right after the teardown. For every listener of the module. */
	readonly signal: AbortSignal;

	on: ZenLightboxInstance[ 'on' ];
	emit< K extends keyof ZenLightboxEventMap >(
		type: K,
		detail: ZenLightboxEventMap[ K ]
	): ZenLightboxEvent< K >;
	label(
		key: keyof ZenLightboxLabels,
		values?: Readonly< Record< string, string | number > >
	): string;
	/**
	 * Puts a button where the option `toolbar` names its ID. The handle of one
	 * that is not listed works too. Throws when it gets no button.
	 */
	addButton( button: ToolbarButton ): ButtonHandle;
	/**
	 * Has a screen reader say a text, soon and once: of several quick ones only
	 * the last.
	 */
	announce( text: string ): void;
	/** Regions keep a fixed order, whatever the order of the calls. */
	addRegion( name: RegionName, element: HTMLElement ): void;
	setState( name: StateName, on: boolean ): void;
	/** The handler returns true when the key is taken. The last one runs first. */
	onKey( handler: ( event: KeyboardEvent ) => boolean ): void;
	registerType( type: ItemType, renderer: ItemRenderer ): void;
	provide(
		method: ProvidedMethod,
		handler: ( ...args: never[] ) => boolean
	): void;
	getSlide( index: number ): Slide | null;
	/** Returns what goTo(), next() or prev() would return. */
	navigate(
		target: number | 'next' | 'prev',
		cause: ChangeCause,
		options?: { animate?: boolean }
	): boolean;
}

/** What the core lends to the modules of one open. */
export interface ModuleHost
	extends Pick<
		ModuleApi,
		| 'lightbox'
		| 'options'
		| 'elements'
		| 'engine'
		| 'on'
		| 'label'
		| 'getSlide'
	> {
	/** The child of the wrapper that the regions stay in front of. */
	readonly regionEnd: Element | null;
	/** False when the lightbox was destroyed or its dialog is gone. */
	isAlive(): boolean;
	emit: ModuleApi[ 'emit' ];
	addButton: ModuleApi[ 'addButton' ];
	announce: ModuleApi[ 'announce' ];
	/** Adds to the front of the chain. It ends with this open. */
	addKeyHandler( handler: ( event: KeyboardEvent ) => boolean ): void;
	navigate(
		target: number | 'next' | 'prev',
		cause: ChangeCause,
		options: { readonly animate: boolean }
	): boolean;
}

/** The modules of one open, for the core. */
export interface ModuleSession {
	/** False without a provider and when it fails. */
	callProvided( method: ProvidedMethod, args: readonly unknown[] ): boolean;
	/** Shows an item, or gives null when it fails, which is reported. */
	getRenderer(
		type: ItemType
	):
		| ( (
				...args: Parameters< ItemRenderer[ 'render' ] >
		  ) => RenderedItem | null )
		| undefined;
	/** Tells the `settle` handlers of the modules alone, with no public event. */
	settle( detail: ZenLightboxEventMap[ 'settle' ] ): void;
	/** Takes every module down, the last one first. */
	stop(): void;
}

/** Modules that were told so. Once is enough for each. */
const asynchronous = new WeakSet< object >();

const STATE_CLASSES = {
	zoomed: 'is-zoomed',
	zooming: 'is-zooming',
	idle: 'is-idle',
	playing: 'is-playing',
	fullscreen: 'is-fullscreen',
	caption: 'has-caption',
	captionRow: 'has-caption-row',
	tightPlayer: 'has-tight-player',
	thumbnails: 'has-thumbnails',
} as const;

export const PROVIDED_METHODS = [
	'zoomIn',
	'zoomOut',
	'zoomTo',
	'zoomReset',
	'toggleFullscreen',
	'toggleSlideshow',
	'toggleThumbnails',
] as const;

/** In the order of the tree. */
const REGIONS = [ 'overlay', 'caption', 'thumbnails' ] as const;

const TYPES: readonly ItemType[] = [
	'image',
	'video',
	'youtube',
	'vimeo',
	'element',
];

const CAUSES: readonly ChangeCause[] = [
	'api',
	'button',
	'key',
	'drag',
	'thumbnail',
	'slideshow',
];

const MOVE_OPTIONS = { animate: { type: 'boolean', default: true } } as const;

/** What the name of a module and of an option of a module looks like. */
const NAME = /^[a-z][A-Za-z0-9]{0,31}$/;

/** A checked copy of one entry of an option record, or null. */
function readSpec( given: unknown ): OptionSpec | null {
	const spec = given as OptionSpec;
	if ( spec.type === 'boolean' ) {
		return typeof spec.default === 'boolean'
			? Object.freeze( { type: spec.type, default: spec.default } )
			: null;
	}
	if ( spec.type !== 'number' ) {
		return null;
	}
	const { type, default: value, min = -Infinity, max = Infinity } = spec;
	return Number.isFinite( value ) && value >= min && value <= max
		? Object.freeze( { type, default: value, min, max } )
		: null;
}

/**
 * Reads one entry of the option `modules`. The copy calls the module, so a
 * later change of its `setup` or its options makes no difference.
 */
function readModule( given: unknown ): ZenLightboxModule | null {
	try {
		const module = given as ZenLightboxModule;
		const { name, options, setup } = module;
		if (
			typeof name !== 'string' ||
			! NAME.test( name ) ||
			typeof setup !== 'function'
		) {
			return null;
		}
		const specs: Record< string, OptionSpec > = Object.create( null );
		for ( const [ key, entry ] of Object.entries( options ) ) {
			const spec = NAME.test( key ) ? readSpec( entry ) : null;
			if ( ! spec ) {
				return null;
			}
			specs[ key ] = spec;
		}
		return specs[ name ]?.type === 'boolean'
			? Object.freeze( {
					name,
					options: Object.freeze( specs ),
					setup: ( api: ModuleApi ) =>
						Reflect.apply( setup, module, [ api ] ),
			  } )
			: null;
	} catch {
		// No object, a getter or a proxy that throws.
		return null;
	}
}

/**
 * Reads the option `modules`. An entry that is no module is left out, and so is
 * one whose name is an option already: of the core, or of a module before it.
 * One warning tells the places in the list. Never throws.
 */
export function readModules( input: unknown ): readonly ZenLightboxModule[] {
	const modules: ZenLightboxModule[] = [];
	const names = new Set( Object.keys( CORE_OPTIONS ) );
	const dropped: number[] = [];
	try {
		const list = Array.isArray( input ) ? input : [];
		const { length } = list;
		// By index: the iterator may be one of the page.
		for ( let index = 0; index < length; index++ ) {
			const module = readModule( list[ index ] );
			if ( module && ! names.has( module.name ) ) {
				Object.keys( module.options ).forEach( ( key ) =>
					names.add( key )
				);
				modules.push( module );
			} else {
				dropped.push( index );
			}
		}
	} catch {
		// A list that cannot be read. What was read before counts.
	}
	if ( dropped.length ) {
		report(
			'warn',
			'these entries of "modules" were ignored, as no module or with a name that is taken:',
			dropped.join( ', ' )
		);
	}
	return Object.freeze( modules );
}

/** What the modules of one open share. */
interface Shared {
	/** The `settle` handlers of the modules, to call them without the page. */
	readonly settled: ReturnType< typeof createEmitter< ZenLightboxEventMap > >;
	readonly regions: { readonly rank: number; readonly element: Element }[];
	/** The modules that hold a state. The class goes with the last one. */
	readonly states: Map< StateName, Set< unknown > >;
	readonly providers: Map<
		ProvidedMethod,
		( args: readonly unknown[] ) => boolean
	>;
	readonly renderers: Map<
		ItemType,
		NonNullable< ReturnType< ModuleSession[ 'getRenderer' ] > >
	>;
}

/** Sets one module up. Returns what takes it down, which never throws. */
function startModule(
	module: ZenLightboxModule,
	host: ModuleHost,
	{ settled, regions, states, providers, renderers }: Shared
): () => void {
	const controller = new AbortController();
	const { wrapper, dialog } = host.elements;
	/** What takes back one thing that the module added. */
	const undo = new Set< () => void >();
	const rendered = new Set< RenderedItem >();
	let isActive = true;

	/** Runs code of the module. What it throws stops nothing but itself. */
	function attempt< T >( call: () => T ): T | undefined {
		try {
			return call();
		} catch ( error ) {
			report( 'error', `the module "${ module.name }" failed.`, error );
			return undefined;
		}
	}

	/** Keeps one value for a name. The first module that takes it has it. */
	function claim< K, V >( table: Map< K, V >, key: K, value: V ) {
		if ( table.has( key ) ) {
			report(
				'warn',
				`the module "${ module.name }" cannot take what another has:`,
				key
			);
			return;
		}
		table.set( key, value );
		undo.add( () => table.delete( key ) );
	}

	/** Each call of the module's own, and each only as long as it is alive. */
	function guard( item: RenderedItem ): RenderedItem | null {
		const { element, ready } = item;
		if ( ! ( element instanceof HTMLElement ) ) {
			throw new TypeError( 'A renderer has to return an element.' );
		}
		const guarded: RenderedItem = {
			element,
			ready: Promise.resolve( ready ),
			activate: () => attempt( () => item.activate?.() ),
			deactivate: () => attempt( () => item.deactivate?.() ),
			beforeMove: () => attempt( () => item.beforeMove?.() ),
			destroy() {
				if ( rendered.delete( guarded ) ) {
					attempt( () => item.destroy() );
				}
			},
		};
		rendered.add( guarded );
		return guarded;
	}

	function setState( name: StateName, on: boolean ) {
		const holders = states.get( name ) ?? new Set();
		states.set( name, holders );
		holders[ on ? 'add' : 'delete' ]( module );
		dialog.classList.toggle( STATE_CLASSES[ name ], holders.size > 0 );
	}

	const api: ModuleApi = Object.freeze( {
		lightbox: host.lightbox,
		options: host.options,
		elements: host.elements,
		engine: host.engine,
		signal: controller.signal,
		label: host.label,

		on( type, handler ) {
			if ( ! isActive || typeof handler !== 'function' ) {
				return () => {};
			}
			// A function of its own: the page or another module may have added
			// the same handler, and would lose it with this one.
			const call: typeof handler = ( event ) => handler( event );
			const off = host.on( type, call );
			// Ignored for every name but `settle`.
			const offAlone = settled.on( type, call );
			const remove = () => {
				undo.delete( remove );
				off();
				offAlone();
			};
			undo.add( remove );
			return remove;
		},

		emit( type, detail ) {
			// The copy is frozen, not the object of the module.
			const copy = { ...detail };
			return isActive
				? host.emit( type, copy )
				: ( createEmitter( [], host.lightbox ).emit(
						type,
						copy
				  ) as ZenLightboxEvent< typeof type > );
		},

		addButton( button ) {
			const handle = host.addButton( button );
			if ( isActive ) {
				undo.add( handle.remove );
			} else {
				handle.remove();
			}
			return handle;
		},

		announce( text ) {
			if ( isActive ) {
				host.announce( text );
			}
		},

		addRegion( name, element ) {
			const rank = REGIONS.indexOf( name );
			if ( ! isActive || rank < 0 ) {
				return;
			}
			// A module may have taken its own element away or put it elsewhere.
			const isPlaced = ( node: Element | null | undefined ) =>
				node?.parentNode === wrapper && node !== element;
			const next = regions.find(
				( region ) => region.rank > rank && isPlaced( region.element )
			);
			const end = isPlaced( host.regionEnd ) ? host.regionEnd : null;
			wrapper.insertBefore( element, next?.element ?? end );
			const region = { rank, element };
			const at = next ? regions.indexOf( next ) : regions.length;
			regions.splice( at, 0, region );
			undo.add( () => {
				regions.splice( regions.indexOf( region ), 1 );
				element.remove();
			} );
		},

		setState( name, on ) {
			if ( isActive && Object.hasOwn( STATE_CLASSES, name ) ) {
				setState( name, on );
			}
		},

		onKey( handler ) {
			if ( isActive && typeof handler === 'function' ) {
				host.addKeyHandler(
					( event ) =>
						isActive && attempt( () => handler( event ) ) === true
				);
			}
		},

		registerType( type, renderer ) {
			if ( isActive && TYPES.includes( type ) ) {
				claim(
					renderers,
					type,
					( ...args ) =>
						attempt( () => guard( renderer.render( ...args ) ) ) ??
						null
				);
			}
		},

		provide( method, handler ) {
			if ( isActive && PROVIDED_METHODS.includes( method ) ) {
				claim(
					providers,
					method,
					( args ) =>
						attempt( () => handler( ...( args as never[] ) ) ) ===
						true
				);
			}
		},

		getSlide: ( index ) => ( isActive ? host.getSlide( index ) : null ),

		navigate( target, cause, options ) {
			return (
				isActive &&
				( typeof target === 'number' ||
					target === 'next' ||
					target === 'prev' ) &&
				host.navigate(
					target,
					CAUSES.includes( cause ) ? cause : 'api',
					readKeys( options, MOVE_OPTIONS )
				)
			);
		},
	} satisfies ModuleApi );

	function stop( teardown: unknown ) {
		if ( ! isActive ) {
			return;
		}
		rendered.forEach( ( item ) => item.destroy() );
		if ( typeof teardown === 'function' ) {
			attempt( () => teardown() );
		}
		isActive = false;
		controller.abort();
		[ ...undo ].reverse().forEach( attempt );
		for ( const name of states.keys() ) {
			setState( name, false );
		}
	}

	let teardown: unknown;
	try {
		teardown = module.setup( api );
		if ( teardown instanceof Promise && ! asynchronous.has( module ) ) {
			asynchronous.add( module );
			report(
				'warn',
				'a setup() has to be synchronous. This one returned a promise, so its teardown never runs:',
				module.name
			);
		}
	} catch ( error ) {
		report( 'error', `the module "${ module.name }" failed.`, error );
		// What it added before it failed goes too.
		stop( undefined );
	}
	return () => stop( teardown );
}

/**
 * Sets up the modules whose option is true, in the order of the list. Call it
 * between the start of the engine and the first item, and stop() once at the
 * end, also when this open does not come about. Never throws.
 */
export function startModules(
	modules: readonly ZenLightboxModule[],
	host: ModuleHost
): ModuleSession {
	const shared: Shared = {
		settled: createEmitter( [ 'settle' ], host.lightbox ),
		regions: [],
		states: new Map(),
		providers: new Map(),
		renderers: new Map(),
	};
	const running: ( () => void )[] = [];
	for ( const module of modules ) {
		// The one before may have destroyed the lightbox.
		if ( ! host.isAlive() ) {
			break;
		}
		if ( host.options[ module.name ] === true ) {
			running.push( startModule( module, host, shared ) );
		}
	}
	return {
		callProvided: ( method, args ) =>
			shared.providers.get( method )?.( args ) ?? false,
		getRenderer: ( type ) => shared.renderers.get( type ),
		settle( detail ) {
			shared.settled.emit( 'settle', detail );
		},
		stop() {
			// Taken out first: a teardown may call close() or destroy().
			while ( running.length ) {
				running.pop()!();
			}
		},
	};
}
