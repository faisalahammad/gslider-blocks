import type { EngineFactory } from '../engines/engine.js';
import {
	MAX_CLASS_NAME_LENGTH,
	MAX_LABEL_LENGTH,
	MAX_LANGUAGE_LENGTH,
} from './constants.js';
import { readListeners } from './events.js';
import { readIcons, type Icon } from './icons.js';
import { isLabelText, readLabels } from './labels.js';
import { report } from './report.js';
import { readToolbar } from './toolbar.js';
import type {
	Label,
	OptionSpec,
	ZenLightboxEventMap,
	ZenLightboxLabels,
} from './types.js';

/** A key that holds a function. `F` is its type, for ResolvedOptions. */
export interface FunctionSpec< F > {
	readonly type: 'function';
	readonly default?: F;
}

/**
 * What one key accepts. A key that is missing or refused gets `default`, and is
 * left out when there is none.
 *
 * `max` of a string is its length. An "object" is an object or an array with
 * keys of its own, an "array" is an array only: `read` checks what is in it,
 * never throws, and gives the default for `undefined`. That is a new object
 * each time, so two lightboxes share none. A "label" is a text or a function, an
 * "icon" an `<svg>` element or a function, a "content" a text or an element.
 */
type KeySpec =
	| { readonly type: 'boolean'; readonly default?: boolean }
	| {
			readonly type: 'number';
			readonly default?: number;
			readonly min?: number;
			readonly max?: number;
			readonly whole?: boolean;
	  }
	| {
			readonly type: 'string';
			readonly default?: string;
			readonly max: number;
	  }
	| {
			readonly type: 'enum';
			readonly default?: string;
			readonly values: readonly string[];
	  }
	| { readonly type: 'element'; readonly default?: null }
	| { readonly type: 'label'; readonly default: string }
	| { readonly type: 'icon'; readonly default?: Icon }
	| { readonly type: 'content'; readonly default?: string | HTMLElement }
	| FunctionSpec< ( ...args: never[] ) => unknown >
	| { readonly type: 'object'; readonly read: ( value: unknown ) => unknown }
	| { readonly type: 'array'; readonly read: ( value: unknown ) => unknown };

type KeyTable = Readonly< Record< string, KeySpec > >;

type Value< S > = S extends { type: 'boolean' }
	? boolean
	: S extends { type: 'number' }
	? number
	: S extends { type: 'string' }
	? string
	: S extends { values: readonly ( infer V )[] }
	? V
	: S extends { type: 'element' }
	? HTMLElement | null
	: S extends { type: 'label' }
	? Label
	: S extends { type: 'icon' }
	? Icon
	: S extends { type: 'content' }
	? string | HTMLElement
	: S extends { read: ( value: unknown ) => infer V }
	? V
	: S extends FunctionSpec< infer F >
	? F
	: never;

/** The keys of a table that always have a value. */
type Sure< T > = {
	[ K in keyof T ]: T[ K ] extends { default: unknown } | { read: unknown }
		? K
		: never;
}[ keyof T ];

/** What readKeys() returns for a table. */
export type Resolved< T > = {
	readonly [ K in Sure< T > ]: Value< T[ K ] >;
} & { readonly [ K in Exclude< keyof T, Sure< T > > ]?: Value< T[ K ] > };

/** The options of the core. A new one needs one entry here, and no type. */
export const CORE_OPTIONS = {
	// The list as it was given: normalizeItems() reads it.
	items: {
		type: 'array',
		read: ( value ) => ( value ?? [] ) as readonly unknown[],
	},
	engine: { type: 'function' } as FunctionSpec< EngineFactory >,
	loop: { type: 'boolean', default: true },
	slideDuration: { type: 'number', min: 0, max: 2000, default: 300 },
	// readModules() reads it, before this table is complete.
	modules: { type: 'array', read: (): readonly unknown[] => [] },
	preload: { type: 'number', min: 0, max: 2, whole: true, default: 1 },
	loadTimeout: { type: 'number', min: 1000, max: 120000, default: 20000 },
	referrerPolicy: {
		type: 'enum',
		values: [ 'strict-origin-when-cross-origin', 'no-referrer' ],
		default: 'strict-origin-when-cross-origin',
	},
	allowLocalSources: { type: 'boolean', default: false },
	labels: { type: 'object', read: readLabels< keyof ZenLightboxLabels > },
	lang: { type: 'string', max: MAX_LANGUAGE_LENGTH, default: '' },
	dir: { type: 'enum', values: [ 'auto', 'ltr', 'rtl' ], default: 'auto' },
	className: { type: 'string', max: MAX_CLASS_NAME_LENGTH, default: '' },
	toolbar: { type: 'array', read: readToolbar },
	icons: { type: 'object', read: readIcons },
	shortcuts: { type: 'boolean', default: true },
	closeOnBackdrop: { type: 'boolean', default: true },
	closeOnSwipeDown: { type: 'boolean', default: false },
	scrollLock: {
		type: 'enum',
		values: [ 'contain', 'root' ],
		default: 'contain',
	},
	returnFocus: {
		type: 'enum',
		values: [ 'opener', 'current' ],
		default: 'opener',
	},
	focusFallback: { type: 'element', default: null },
	on: { type: 'object', read: readListeners< ZenLightboxEventMap > },
} as const satisfies KeyTable;

export type ResolvedOptions = Resolved< typeof CORE_OPTIONS >;

/** The most names in a warning, and the most characters of a name. */
const MAX_NAMES = 10;
const MAX_NAME_LENGTH = 40;

/**
 * Any object but an array. Only own keys are read and each value is checked, so
 * its class and the window it comes from make no difference.
 */
function isRecord( value: unknown ): value is Record< string, unknown > {
	try {
		return (
			!! value && typeof value === 'object' && ! Array.isArray( value )
		);
	} catch {
		// A revoked proxy.
		return false;
	}
}

/** A key that a declaration has itself: a page may have changed Object.prototype. */
const own = < T extends object, K extends keyof T >( spec: T, key: K ) =>
	Object.hasOwn( spec, key ) ? spec[ key ] : undefined;

function isAllowed( spec: KeySpec, value: unknown ) {
	switch ( spec.type ) {
		case 'number':
			return (
				Number.isFinite( value ) &&
				( value as number ) >= ( own( spec, 'min' ) ?? -Infinity ) &&
				( value as number ) <= ( own( spec, 'max' ) ?? Infinity ) &&
				! ( own( spec, 'whole' ) && ( value as number ) % 1 )
			);
		case 'string':
			return typeof value === 'string' && value.length <= spec.max;
		case 'enum':
			return ( spec.values as readonly unknown[] ).includes( value );
		case 'element':
			return value === null || value instanceof HTMLElement;
		case 'label':
			return (
				typeof value === 'function' ||
				isLabelText( value, MAX_LABEL_LENGTH )
			);
		case 'icon':
			return (
				typeof value === 'function' || value instanceof SVGSVGElement
			);
		case 'content':
			return typeof value === 'string' || value instanceof HTMLElement;
		case 'array':
			return Array.isArray( value );
		default:
			return value !== null && typeof value === spec.type;
	}
}

/**
 * Reads the keys of `table` from `input` into a frozen object without a
 * prototype. Each value is read once and never converted. The names of refused
 * values go to `dropped`; `undefined` counts as missing.
 */
export function readKeys< const T extends KeyTable >(
	input: unknown,
	table: T,
	dropped?: string[]
): Resolved< T > {
	const source = isRecord( input ) ? input : {};
	const result = Object.create( null );
	for ( const [ key, spec ] of Object.entries( table ) ) {
		let value: unknown;
		try {
			const given = Object.hasOwn( source, key ) ? source[ key ] : value;
			if ( given === undefined || isAllowed( spec, given ) ) {
				value = given;
			} else {
				dropped?.push( key );
			}
		} catch {
			// A getter or a proxy that throws.
			dropped?.push( key );
		}
		// A script of the page may have added a "default" to every object.
		if ( spec.type === 'object' || spec.type === 'array' ) {
			value = spec.read( value );
		} else if ( value === undefined && Object.hasOwn( spec, 'default' ) ) {
			value = spec.default;
		}
		if ( value !== undefined ) {
			result[ key ] = value;
		}
	}
	return Object.freeze( result );
}

/** One warning that names the options that were dropped, if there are any. */
export function reportIgnored( dropped: readonly string[] ) {
	if ( dropped.length ) {
		// A name comes from outside: JSON.stringify() escapes a line break.
		report(
			'warn',
			'these options were ignored:',
			dropped
				.slice( 0, MAX_NAMES )
				.map( ( key ) =>
					JSON.stringify( key.slice( 0, MAX_NAME_LENGTH ) )
				)
				.join( ', ' )
		);
	}
}

/**
 * Reads the options of a lightbox. The keys of a module are known when it is in
 * `modules`. One warning names what was dropped.
 */
export function readOptions(
	input: unknown,
	modules: readonly {
		readonly options: Readonly< Record< string, OptionSpec > >;
	}[]
): ResolvedOptions {
	const dropped: string[] = [];
	const table: Record< string, KeySpec > = { ...CORE_OPTIONS };
	for ( const { options } of modules ) {
		for ( const [ key, spec ] of Object.entries( options ) ) {
			if ( Object.hasOwn( table, key ) ) {
				dropped.push( key );
			} else {
				table[ key ] = spec;
			}
		}
	}
	const result = readKeys( input, table, dropped );
	try {
		for ( const key of isRecord( input ) ? Object.keys( input ) : [] ) {
			if ( ! Object.hasOwn( table, key ) ) {
				dropped.push( key );
			}
		}
	} catch {
		// A proxy that does not tell its keys.
	}
	reportIgnored( dropped );
	return result as unknown as ResolvedOptions;
}
