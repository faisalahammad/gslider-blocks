import { ANNOUNCE_DELAY, MAX_CAPTION_LENGTH } from './constants.js';
import { setText } from './dom.js';
import { isLabelText } from './labels.js';
import type { ModuleApi } from './module.js';
import type { ChangeCause, ZenLightboxItem } from './types.js';

type FormatLabel = ModuleApi[ 'label' ];
type Item = Readonly< ZenLightboxItem >;

/** Says which one of the list an item is, such as "Image 3 of 12". */
export function positionLabel(
	label: FormatLabel,
	{ type }: Item,
	index: number,
	total: number
) {
	const values = { current: index + 1, total };
	switch ( type ) {
		case 'image':
			return label( 'imagePosition', values );
		case 'element':
			return label( 'itemPosition', values );
		default:
			return label( 'videoPosition', values );
	}
}

export interface AnnouncerOptions {
	/** The one live region of the dialog. */
	readonly region: HTMLElement;
	readonly label: FormatLabel;
	/** Ends it, with a text that still waits. */
	readonly signal: AbortSignal;
	/** The item that is shown at the time of the call. */
	readonly getCurrent: () => {
		readonly index: number;
		readonly items: readonly Item[];
		/** Whether the item shows its error state. */
		readonly hasFailed: boolean;
	};
}

export type Announcer = ReturnType< typeof createAnnouncer >;

/** Tells a screen reader what happened, while focus stays where it is. */
export function createAnnouncer( {
	region,
	label,
	signal,
	getCurrent,
}: AnnouncerOptions ) {
	let timer: ReturnType< typeof setTimeout > | undefined;
	signal.addEventListener( 'abort', () => clearTimeout( timer ) );

	/** Writes the last text of a burst, once the burst is over. */
	function announce( text: string ) {
		if ( signal.aborted || typeof text !== 'string' || ! text.trim() ) {
			return;
		}
		clearTimeout( timer );
		timer = setTimeout( () => setText( region, text ), ANNOUNCE_DELAY );
	}

	function tellPosition( isError: boolean ) {
		const { index, items } = getCurrent();
		const item = items[ index ];
		if ( ! item ) {
			return;
		}
		const position = positionLabel( label, item, index, items.length );
		const text = isError
			? label( 'error' )
			: [ item.caption, item.alt ].find( ( given ) =>
					isLabelText( given, MAX_CAPTION_LENGTH )
			  );
		announce(
			text ? label( 'positionWithText', { position, text } ) : position
		);
	}

	return {
		announce,

		/**
		 * Another item is shown. Not told when the slideshow moved on: that
		 * would interrupt a visitor again and again.
		 */
		tellChange( cause: ChangeCause ) {
			if ( ! signal.aborted && cause !== 'slideshow' ) {
				tellPosition( getCurrent().hasFailed );
			}
		},

		/** An item failed. A neighbour is told when the visitor comes to it. */
		tellError( index: number ) {
			if ( ! signal.aborted && index === getCurrent().index ) {
				tellPosition( true );
			}
		},
	};
}
