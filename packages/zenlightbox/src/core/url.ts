import { MAX_SRCSET_CANDIDATES, MAX_URL_LENGTH } from './constants.js';

/** What an address is used for. */
export type UrlPurpose = 'image' | 'thumb' | 'poster' | 'video' | 'track';

export interface UrlOptions {
	/** Only for items given in code, never for a value from an attribute. */
	readonly allowLocal?: boolean;
}

/** What `allowLocal` adds to http: and https:. */
const LOCAL_PROTOCOLS: ReadonlyMap< UrlPurpose, readonly string[] > = new Map( [
	[ 'image', [ 'blob:', 'data:' ] ],
	[ 'thumb', [ 'blob:', 'data:' ] ],
	[ 'poster', [ 'blob:', 'data:' ] ],
	[ 'video', [ 'blob:' ] ],
	[ 'track', [] ],
] );

/** Media types of a data: address. SVG is not among them. */
const DATA_TYPES = [
	'image/png',
	'image/jpeg',
	'image/gif',
	'image/webp',
	'image/avif',
];

/** A width or a density between white space, or white space alone. */
const DESCRIPTOR =
	/^[\t\n\f\r ]*(?:([1-9]\d{0,4}w|\d+(?:\.\d+)?x)[\t\n\f\r ]*)?$/;

/** Longest descriptor: room for a density that a script worked out. */
const MAX_DESCRIPTOR_LENGTH = 20;

/** Lowest density. One near 0 makes an image millions of pixels wide. */
const MIN_DENSITY = 0.1;

/**
 * The base address of the page, or null. An element named "baseURI" replaces
 * `document.baseURI`, but not the getter of the prototype. A page that was
 * opened with a user name and a password in its address keeps both in it: they
 * are taken out, or every relative address would have them.
 */
export function documentBase(): string | null {
	try {
		const base: unknown = Reflect.get(
			Node.prototype,
			'baseURI',
			document
		);
		if ( typeof base !== 'string' ) {
			return null;
		}
		const url = new URL( base );
		url.username = url.password = '';
		return url.href;
	} catch {
		return null;
	}
}

/** Asks for an own key: a page may have changed Object.prototype. */
const isLocalAllowed = ( options?: UrlOptions ) =>
	!! options &&
	Object.hasOwn( options, 'allowLocal' ) &&
	options.allowLocal === true;

/**
 * The type ends at the first ";" or ",". Without a "," there are no data, and
 * the browser would not read the type as one.
 */
const isImageData = ( path: string ) =>
	path.includes( ',' ) &&
	DATA_TYPES.includes( path.split( /[;,]/, 1 )[ 0 ]!.toLowerCase() );

/**
 * Checks one address and returns it as the browser reads it, or null. Never
 * throws. Only the returned text may be used: what `value` looks like says
 * nothing about where it leads.
 */
export function safeUrl(
	value: unknown,
	purpose: UrlPurpose,
	options?: UrlOptions
): string | null {
	try {
		const text = typeof value === 'string' ? value.trim() : '';
		const base = documentBase();
		const local = LOCAL_PROTOCOLS.get( purpose );
		if (
			! text ||
			text.length > MAX_URL_LENGTH ||
			base === null ||
			! local
		) {
			return null;
		}
		const url = new URL( text, base );
		const { protocol, href } = url;
		const isAllowed =
			protocol === 'https:' ||
			protocol === 'http:' ||
			( isLocalAllowed( options ) &&
				local.includes( protocol ) &&
				( protocol !== 'data:' || isImageData( url.pathname ) ) );
		return isAllowed &&
			! url.username &&
			! url.password &&
			// Encoding makes a text up to nine times as long.
			href.length <= MAX_URL_LENGTH
			? href
			: null;
	} catch {
		// No address, or a page that has broken a function of the browser.
		return null;
	}
}

/**
 * Checks every address of a `srcset` for an image and returns the list written
 * anew, or null when one part fails. Never throws. The list is split as the
 * HTML specification does it: an address ends at white space, and a comma
 * inside it belongs to it.
 */
export function safeSrcset(
	value: unknown,
	options?: UrlOptions
): string | null {
	try {
		return rebuildSrcset( value, options );
	} catch {
		// A page that has broken a function of the browser.
		return null;
	}
}

function rebuildSrcset( value: unknown, options?: UrlOptions ) {
	const list: string[] = [];
	let rest = typeof value === 'string' ? value : '';
	while ( ( rest = rest.replace( /^[\t\n\f\r ,]+/, '' ) ) ) {
		const run = /^[^\t\n\f\r ]+/.exec( rest )![ 0 ];
		rest = rest.slice( run.length );
		let length = run.length;
		while ( run[ length - 1 ] === ',' ) {
			length--;
		}
		let descriptor = '';
		if ( length === run.length ) {
			const comma = rest.indexOf( ',' );
			const part = comma < 0 ? rest : rest.slice( 0, comma );
			rest = rest.slice( part.length );
			const found = DESCRIPTOR.exec( part );
			descriptor = found?.[ 1 ] ?? '';
			if (
				! found ||
				descriptor.length > MAX_DESCRIPTOR_LENGTH ||
				( descriptor && parseFloat( descriptor ) < MIN_DENSITY )
			) {
				return null;
			}
		}
		const address = safeUrl( run.slice( 0, length ), 'image', options );
		if (
			! address ||
			/\s|,$/.test( address ) ||
			list.length >= MAX_SRCSET_CANDIDATES
		) {
			return null;
		}
		list.push( descriptor ? `${ address } ${ descriptor }` : address );
	}
	return list.length ? list.join( ', ' ) : null;
}
