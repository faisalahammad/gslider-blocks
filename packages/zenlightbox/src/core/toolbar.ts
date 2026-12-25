import { MAX_CLASS_NAME_LENGTH, MAX_LABEL_LENGTH } from './constants.js';
import { createElement, readTokens, setAttr, setText } from './dom.js';
import { focusedElement, moveFocus } from './focus.js';
import { copyIcon, type Icon } from './icons.js';
import { isLabelText } from './labels.js';
import { readKeys } from './options.js';
import { report } from './report.js';
import type { ZenLightboxInstance } from './types.js';

/** A button in the toolbar. */
export interface ToolbarButton {
	/** Lower-case letters, digits and `-`, at most 32, a letter first. */
	id: string;
	/** Its name, 1 to 300 characters. Shown when there is no icon. */
	label: string;
	icon?: Icon;
	/** Follows the rules of the option `className`. */
	className?: string;
	onClick( lightbox: ZenLightboxInstance, event: MouseEvent ): void;
}

/** What a button can do later. Works also when `toolbar` does not list it. */
export interface ButtonHandle {
	readonly element: HTMLButtonElement;
	setLabel( label: string ): void;
	setIcon( icon: Icon ): void;
	/** Null for a button that is no switch. */
	setPressed( pressed: boolean | null ): void;
	setDisabled( disabled: boolean ): void;
	remove(): void;
}

/** An ID, whose button may come later, or a button of the page. */
type ToolbarEntry = string | ToolbarButton;

const idOf = ( entry: ToolbarEntry ) =>
	typeof entry === 'string' ? entry : entry.id;

const DEFAULT_IDS = [
	'zoom-out',
	'zoom-in',
	'slideshow',
	'thumbnails',
	'fullscreen',
];

/** What no button of the page may be called. */
const TAKEN_IDS = [
	...DEFAULT_IDS,
	'zoom-reset',
	// For buttons that come later.
	'download',
	'share',
	'rotate-left',
	'rotate-right',
	'flip',
	// Its class is the one of a button that shows its text.
	'text',
];

const isId = ( value: unknown ): value is string =>
	typeof value === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test( value );

/** A checked copy of a button, or null. */
function readButton( given: unknown ): ToolbarButton | null {
	const { id, label, icon, className, onClick } = readKeys( given, {
		id: { type: 'string', max: 32 },
		label: { type: 'string', max: MAX_LABEL_LENGTH },
		icon: { type: 'icon' },
		className: { type: 'string', max: MAX_CLASS_NAME_LENGTH },
		onClick: { type: 'function' },
	} );
	return isId( id ) && isLabelText( label, MAX_LABEL_LENGTH ) && onClick
		? {
				id,
				label,
				icon,
				className,
				onClick: onClick as ToolbarButton[ 'onClick' ],
		  }
		: null;
}

/**
 * Reads the option `toolbar`. One warning tells the places of the entries that
 * were left out. An ID that comes again is left out without one.
 */
export function readToolbar( input: unknown ): readonly ToolbarEntry[] {
	const entries = new Map< string, ToolbarEntry >();
	const dropped: number[] = [];
	try {
		const list = ( input ?? DEFAULT_IDS ) as readonly unknown[];
		const { length } = list;
		// By index: the iterator may be one of the page.
		for ( let index = 0; index < length; index++ ) {
			const given = list[ index ];
			const entry = isId( given ) ? given : readButton( given );
			if (
				! entry ||
				( typeof entry !== 'string' && TAKEN_IDS.includes( entry.id ) )
			) {
				dropped.push( index );
			} else if ( ! entries.has( idOf( entry ) ) ) {
				entries.set( idOf( entry ), entry );
			}
		}
	} catch {
		// A list that cannot be read. What was read before counts.
	}
	if ( dropped.length ) {
		report(
			'warn',
			'these entries of "toolbar" were ignored, as no button or with an ID that is taken:',
			dropped.join( ', ' )
		);
	}
	return [ ...entries.values() ];
}

/** Builds a button that is not in the page yet. Null when it is none. */
function createButton(
	given: unknown,
	lightbox: ZenLightboxInstance,
	signal: AbortSignal
) {
	const button = readButton( given );
	if ( ! button ) {
		return null;
	}
	const { id, className = '', onClick } = button;
	let { label } = button;
	let drawing = copyIcon( button.icon );
	const element = createElement( 'button', 'zenlightbox-button' );
	element.classList.add(
		`zenlightbox-button--${ id }`,
		...readTokens( className )
	);
	setAttr( element, 'type', 'button' );
	setAttr( element, 'data-zenlightbox-button', id );

	function draw() {
		setAttr( element, 'aria-label', label );
		element.classList.toggle( 'zenlightbox-button--text', ! drawing );
		if ( drawing ) {
			element.replaceChildren( drawing );
		} else {
			setText( element, label );
		}
	}
	draw();

	element.addEventListener(
		'click',
		( event ) => {
			try {
				onClick( lightbox, event );
			} catch ( error ) {
				report( 'error', `the button "${ id }" failed.`, error );
			}
		},
		{ signal }
	);

	/** A button that goes or is disabled takes the keys of the dialog along. */
	function giveFocusAway() {
		const dialog = element.closest( 'dialog' );
		if ( dialog && focusedElement() === element ) {
			moveFocus( dialog );
		}
	}

	const handle: ButtonHandle = {
		element,
		setLabel( text ) {
			if ( isLabelText( text, MAX_LABEL_LENGTH ) ) {
				label = text;
				draw();
			}
		},
		setIcon( icon ) {
			const copy = copyIcon( icon );
			if ( copy ) {
				drawing = copy;
				draw();
			}
		},
		setPressed( pressed ) {
			setAttr(
				element,
				'aria-pressed',
				pressed === null ? false : String( !! pressed )
			);
		},
		setDisabled( isDisabled ) {
			if ( isDisabled ) {
				giveFocusAway();
			}
			element.disabled = !! isDisabled;
		},
		remove() {
			giveFocusAway();
			element.remove();
		},
	};
	return { id, handle };
}

/**
 * Fills the toolbar of one open with the buttons of the page. Returns what adds
 * the button of a module: at the place where the option names its ID, and
 * nowhere when it does not. That throws when it gets no button. The buttons hear
 * no click once `signal` aborts.
 */
export function createToolbar(
	toolbar: HTMLElement,
	entries: readonly ToolbarEntry[],
	lightbox: ZenLightboxInstance,
	signal: AbortSignal
) {
	const placed = new Map< string, HTMLElement >();

	/** Puts a button in front of the next one of the list that is there. */
	function place( id: string, element: HTMLElement ) {
		const rank = entries.findIndex( ( entry ) => idOf( entry ) === id );
		if ( rank < 0 ) {
			return;
		}
		if ( placed.has( id ) ) {
			report(
				'warn',
				'the toolbar has a button with this ID already:',
				id
			);
			return;
		}
		const next = entries
			.slice( rank + 1 )
			.map( ( entry ) => placed.get( idOf( entry ) ) )
			.find( ( other ) => other?.parentNode === toolbar );
		toolbar.insertBefore( element, next ?? null );
		placed.set( id, element );
	}

	function addButton( button: ToolbarButton ): ButtonHandle {
		const created = createButton( button, lightbox, signal );
		if ( ! created ) {
			throw new TypeError(
				'A button needs an id, a label and a function onClick.'
			);
		}
		const { id, handle } = created;
		place( id, handle.element );
		return Object.freeze( {
			...handle,
			remove() {
				handle.remove();
				if ( placed.get( id ) === handle.element ) {
					placed.delete( id );
				}
			},
		} );
	}

	for ( const entry of entries ) {
		if ( typeof entry !== 'string' ) {
			addButton( entry );
		}
	}
	return addButton;
}
