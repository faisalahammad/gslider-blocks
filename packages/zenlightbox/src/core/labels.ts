import { documentRoot } from './dom.js';
import {
	MAX_CAPTION_LENGTH,
	MAX_LABEL_LENGTH,
	MAX_LANGUAGE_LENGTH,
} from './constants.js';
import { readKeys } from './options.js';
import type { Label, ZenLightboxLabels } from './types.js';

type LabelTable< K extends string > = Readonly< Record< K, Label > >;

/** The English texts, one per line. A feature adds its own. */
export const DEFAULT_LABELS: Readonly<
	Record< keyof ZenLightboxLabels, string >
> = {
	dialog: 'Media viewer',
	close: 'Close',
	previous: 'Previous',
	next: 'Next',
	loading: 'Loading',
	error: 'This item could not be loaded.',
	retry: 'Try again',
	toolbar: 'Viewer controls',
	playVideo: 'Play video',
	playVideoNamed: 'Play video: {text}',
	embedPlayer: '{provider} video player',
	embedNotice: 'Playing this video loads content from {provider}.',
	counter: '{current} of {total}',
	imagePosition: 'Image {current} of {total}',
	videoPosition: 'Video {current} of {total}',
	itemPosition: 'Item {current} of {total}',
	positionWithText: '{position}: {text}',
	caption: 'Caption',
	thumbnails: 'Thumbnails',
	zoomIn: 'Zoom in',
	zoomOut: 'Zoom out',
	zoomReset: 'Reset zoom',
	zoomLevel: 'Zoom {percent}%',
	panUp: 'Move image up',
	panDown: 'Move image down',
	panLeft: 'Move image left',
	panRight: 'Move image right',
	playSlideshow: 'Play slideshow',
	pauseSlideshow: 'Pause slideshow',
	slideshowStarted: 'Slideshow started',
	slideshowPaused: 'Slideshow paused',
	showThumbnails: 'Show thumbnails',
	hideThumbnails: 'Hide thumbnails',
	enterFullscreen: 'Enter fullscreen',
	exitFullscreen: 'Exit fullscreen',
};

/** A character that can be seen or spoken. A zero-width space is none. */
const VISIBLE = /[^\s\p{Cc}\p{Default_Ignorable_Code_Point}]/u;

/** Whether a value is a text that can name a control. */
export function isLabelText( value: unknown, max: number ): value is string {
	return (
		typeof value === 'string' &&
		value.length <= max &&
		VISIBLE.test( value )
	);
}

/**
 * Fills the placeholders in one pass, so a value is never read as a template.
 * One without a value stays as written.
 */
function fill( text: string, values: Readonly< Record< string, string > > ) {
	return text.replace( /\{([a-z]+)\}/gi, ( written, name: string ) =>
		Object.hasOwn( values, name ) ? values[ name ]! : written
	);
}

/**
 * Reads the labels of a caller: one value for each key of `defaults`. A function
 * comes back inside one that never throws and gives the default when the answer
 * of the caller's function is no text for a control.
 */
export function readLabels< K extends string = keyof ZenLightboxLabels >(
	input: unknown,
	defaults = DEFAULT_LABELS as Readonly< Record< K, string > >
): LabelTable< K > {
	const names = Object.keys( defaults ) as K[];
	const given = readKeys(
		input,
		Object.fromEntries(
			names.map( ( name ) => [
				name,
				{ type: 'label', default: defaults[ name ] } as const,
			] )
		)
	);
	const labels = Object.create( null );
	for ( const name of names ) {
		const label = given[ name ]!;
		labels[ name ] =
			typeof label === 'string'
				? label
				: ( values: Record< string, string > ) => {
						try {
							const text: unknown = label( values );
							// As long as a label with one caption in it.
							if (
								isLabelText(
									text,
									MAX_LABEL_LENGTH + MAX_CAPTION_LENGTH
								)
							) {
								return text;
							}
						} catch {
							// The caller's function failed.
						}
						return fill( defaults[ name ], values );
				  };
	}
	return Object.freeze( labels );
}

/** The last formatter: making one is slow, and a page has few languages. */
let numbers:
	| { readonly lang: string; readonly format?: Intl.NumberFormat }
	| undefined;

function makeFormat( lang: string ) {
	for ( const tag of [ lang || undefined, undefined ] ) {
		try {
			return new Intl.NumberFormat( tag );
		} catch {
			// A tag the browser refuses, or no Intl.
		}
	}
	return undefined;
}

function formatNumber( value: number, lang: string ) {
	if ( numbers?.lang !== lang ) {
		numbers = { lang, format: makeFormat( lang ) };
	}
	try {
		// Adding 0 turns -0 into 0.
		const text: unknown = numbers.format?.format( value + 0 );
		if ( typeof text === 'string' ) {
			return text;
		}
	} catch {
		// Replaced by a script of the page.
	}
	return String( value );
}

/** Makes the text of a label from readLabels(), with its numbers for `lang`. */
export function formatLabel(
	label: Label,
	values: Readonly< Record< string, string | number > > = {},
	lang = ''
): string {
	const texts: Record< string, string > = Object.create( null );
	for ( const [ name, value ] of Object.entries( values ) ) {
		if ( typeof value === 'number' ) {
			texts[ name ] = formatNumber( value, lang );
		} else if ( typeof value === 'string' ) {
			texts[ name ] = value;
		}
	}
	Object.freeze( texts );
	return typeof label === 'string' ? fill( label, texts ) : label( texts );
}

/** The value when it has the form of a language tag, or an empty text. */
function asLanguage( value: string | null | undefined ) {
	return value &&
		value.length <= MAX_LANGUAGE_LENGTH &&
		/^[a-z]{1,8}(?:-[a-z\d]{1,8})*$/i.test( value )
		? value
		: '';
}

/**
 * The language of the dialog: the option, else the closest `lang` attribute at
 * or above the opener, else the one of the root element. Empty when it is not
 * known.
 */
export function readLanguage(
	option: string,
	opener?: HTMLElement | null
): string {
	const chosen = asLanguage( option );
	if ( chosen ) {
		return chosen;
	}
	try {
		let element: Element | null | undefined = opener;
		while ( element ) {
			const found: Element | null = element.closest( '[lang]' );
			if ( found ) {
				// Also when it is empty: the page says it is not known.
				return asLanguage( found.getAttribute( 'lang' ) );
			}
			// closest() stops at the edge of a shadow tree.
			const root: Node = element.getRootNode();
			element = root instanceof ShadowRoot ? root.host : null;
		}
		return asLanguage( documentRoot().getAttribute( 'lang' ) );
	} catch {
		// A form field may hide a method of its form.
		return '';
	}
}

/**
 * The direction of the dialog: the option, or with `auto` the one the opener is
 * shown in. The root element counts when the opener is not in the document.
 */
export function readDirection(
	option: 'auto' | 'ltr' | 'rtl',
	opener?: HTMLElement | null
): 'ltr' | 'rtl' {
	if ( option !== 'auto' ) {
		return option;
	}
	try {
		const element = opener?.isConnected ? opener : documentRoot();
		return getComputedStyle( element ).direction === 'rtl' ? 'rtl' : 'ltr';
	} catch {
		// No root element, or no style for it.
		return 'ltr';
	}
}
