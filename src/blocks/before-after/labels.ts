/**
 * Before/After Block - Labels that step aside.
 * A label fades as the divider comes near, so the divider never crosses a label
 * that can be read. This only watches where the divider is drawn, whoever moves
 * it: a pointer, a key, or a glide of the stylesheet.
 */

import followScroll from './followScroll';
import isGliding from './gliding';
import { START_POSITION } from './position';
import type { Side } from './types';

const POSITION = '--gslider-ba-position';

/** `y` or `y-reverse` for a divider that goes up and down. */
const AXIS = '--gslider-ba-axis';

/** From the divider to the end of a seam that leans, in percent. */
const LEAN = '--gslider-ba-lean';

/** Read by the stylesheet, which can hide a label for another reason too. */
const OPACITY = '--gslider-ba-label-opacity';

/**
 * From the divider to a label that is whole, in px. The stylesheet knows it for
 * the handle of this device.
 */
const ROOM = '--gslider-ba-label-room';

/** The room of the handle that a block starts with, and the least there is. */
const START_ROOM = 36;

/** This much nearer to the divider, in px, the label is gone. */
const FADE = 24;

/** Where a label begins and ends along the way of the divider, in px. */
interface Span {
	start: number;
	end: number;
}

/** The two labels and the frame, along one axis. */
export interface Places extends Record< Side, Span > {
	size: number;
	/** From the divider to a label that is whole. */
	room?: number;
}

/**
 * How much of each label shows. The before image reaches from its own edge to
 * the divider. That edge is the one its label is at, so a frame that is mirrored
 * needs no other rule.
 *
 * @param value         The share of the before image, in percent.
 * @param places        Where the labels are.
 * @param places.before
 * @param places.after
 * @param places.size
 * @param places.room
 * @param lean          How much further the seam is at the top, in percent.
 * @param cross         Where the labels are along the seam.
 * @return Opacity of both labels, from 0 to 1.
 */
export const labelOpacity = (
	value: number,
	{ before, after, size, room = START_ROOM }: Places,
	lean = 0,
	cross?: Places
): Record< Side, number > => {
	const isMirrored = before.start > after.start;
	const share = ( value / 100 ) * size;
	const divider = isMirrored ? size - share : share;
	const [ first, last ] = isMirrored ? [ after, before ] : [ before, after ];
	const opacityAt = ( distance: number ) =>
		Math.min( Math.max( ( distance - room ) / FADE + 1, 0 ), 1 );
	// The seam at both ends of a label. The nearer one counts.
	const seamAt = ( side: Side ) =>
		cross && lean
			? [ cross[ side ].start, cross[ side ].end ].map(
					( place ) =>
						divider +
						( lean / 100 ) *
							size *
							( 1 - ( 2 * place ) / cross.size )
			  )
			: [ divider ];
	const [ firstSide, lastSide ]: Side[] = isMirrored
		? [ 'after', 'before' ]
		: [ 'before', 'after' ];
	const ofFirst = opacityAt( Math.min( ...seamAt( firstSide ) ) - first.end );
	const ofLast = opacityAt( last.start - Math.max( ...seamAt( lastSide ) ) );
	return isMirrored
		? { before: ofLast, after: ofFirst }
		: { before: ofFirst, after: ofLast };
};

/**
 * Fades the labels of one comparison from now on.
 *
 * @param wrapper   Wrapper of the block.
 * @param isLeaning Whether the seam of this type leans.
 * @return Function that stops it. The labels stay as they are, like the divider.
 */
export const fadeLabels = (
	wrapper: HTMLElement,
	isLeaning = false
): ( () => void ) => {
	const frame = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-frame'
	);
	if ( ! frame ) {
		return () => {};
	}

	// The canvas of the editor is a page of its own.
	const view = frame.ownerDocument.defaultView ?? window;
	let labels: Record< Side, HTMLElement > | null = null;
	let places: { x: Places; y: Places } | null = null;
	let nextFrame = 0;

	const draw = () => {
		view.cancelAnimationFrame( nextFrame );
		if ( ! labels || ! places ) {
			return;
		}
		const style = view.getComputedStyle( frame );
		const value = parseFloat( style.getPropertyValue( POSITION ) );
		const isUpright = style
			.getPropertyValue( AXIS )
			.trim()
			.startsWith( 'y' );
		const room = parseFloat( style.getPropertyValue( ROOM ) );
		const opacity = labelOpacity(
			Number.isNaN( value ) ? START_POSITION : value,
			{
				...places[ isUpright ? 'y' : 'x' ],
				room: Number.isNaN( room ) ? START_ROOM : room,
			},
			isLeaning ? parseFloat( style.getPropertyValue( LEAN ) ) || 0 : 0,
			places[ isUpright ? 'x' : 'y' ]
		);
		labels.before.style.setProperty(
			OPACITY,
			String( +opacity.before.toFixed( 3 ) )
		);
		labels.after.style.setProperty(
			OPACITY,
			String( +opacity.after.toFixed( 3 ) )
		);
		if ( isGliding( frame ) ) {
			nextFrame = view.requestAnimationFrame( draw );
		}
	};

	/** Reads where the labels are, without the scale of an entrance around them. */
	const measure = () => {
		// It left the page, and nothing else tells.
		if ( ! frame.isConnected ) {
			stop();
			return;
		}
		if ( labels ) {
			const { before, after } = labels;
			const across = ( { offsetLeft, offsetWidth }: HTMLElement ) => ( {
				start: offsetLeft,
				end: offsetLeft + offsetWidth,
			} );
			const down = ( { offsetTop, offsetHeight }: HTMLElement ) => ( {
				start: offsetTop,
				end: offsetTop + offsetHeight,
			} );
			places = {
				x: {
					before: across( before ),
					after: across( after ),
					size: frame.clientWidth,
				},
				y: {
					before: down( before ),
					after: down( after ),
					size: frame.clientHeight,
				},
			};
		}
		draw();
	};

	// Also tells when a hidden comparison shows, and when a font arrives.
	const sizes = new ResizeObserver( measure );
	const findHandle = () =>
		frame.querySelector< HTMLElement >( '.gslider-before-after-handle' );
	const findLabels = () => {
		const find = ( side: Side ) =>
			frame.querySelector< HTMLElement >(
				`.gslider-before-after-label.is-${ side }`
			);
		const before = find( 'before' );
		const after = find( 'after' );
		labels = before && after ? { before, after } : null;
		places = null;
		sizes.disconnect();
		if ( labels ) {
			// The room follows the handle, which another setting makes larger.
			[ frame, labels.before, labels.after, findHandle() ].forEach(
				( element ) => element && sizes.observe( element )
			);
		}
	};

	const stop = () => {
		sizes.disconnect();
		ignoreScroll();
		view.cancelAnimationFrame( nextFrame );
		changes.disconnect();
		view.removeEventListener( 'resize', measure );
	};

	const changes = new MutationObserver( ( records ) => {
		// The editor adds and removes the labels.
		if ( records.some( ( { type } ) => type === 'childList' ) ) {
			findLabels();
			measure();
		} else if ( records.some( ( { target } ) => target === wrapper ) ) {
			measure();
		} else {
			draw();
		}
	} );
	const attributes = {
		attributes: true,
		attributeFilter: [ 'class', 'style' ],
	};
	changes.observe( frame, { ...attributes, childList: true } );
	changes.observe( wrapper, attributes );
	const ignoreScroll = followScroll( wrapper, frame, draw );
	// Where the stylesheet cannot, the script moves it there.
	if ( frame.parentElement ) {
		changes.observe( frame.parentElement, attributes );
	}
	// Another device can have another start, in a frame of the same size.
	view.addEventListener( 'resize', measure );

	findLabels();
	return stop;
};
