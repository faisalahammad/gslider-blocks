/**
 * Before/After Block - Labels that step aside.
 * A label fades as the divider comes near, so the divider never crosses a label
 * that can be read. This only watches where the divider is drawn, whoever moves
 * it: a pointer, a key, or a glide of the stylesheet.
 */

import { settingsOf } from './cases';
import followScroll from './followScroll';
import isGliding from './gliding';
import { POSITION, SECOND_POSITION, START_POSITION } from './position';
import type { Seam, SeamOffset } from './seam';
import type { ImageSide, Side } from './types';

/** `y` or `y-reverse` for a divider that goes up and down. */
const AXIS = '--gslider-ba-axis';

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

/** The same for three images. Each has a third of the frame, with less room. */
const START_ROOM_OF_THREE = 20;
const FADE_OF_THREE = 16;

/** The places of a label that are compared with a seam: a bend can be between its ends. */
const STEPS = Array.from( { length: 17 }, ( empty, step ) => step / 16 );

/** Where a label begins and ends along the way of the divider, in px. */
interface Span {
	start: number;
	end: number;
}

/** The labels and the frame, along one axis. */
export interface Places extends Record< Side, Span > {
	/** Only with three images. */
	middle?: Span;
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
 * @param places.middle
 * @param places.after
 * @param places.size
 * @param places.room
 * @param seam          How far the seam is from the divider, for one that is not straight.
 * @param cross         Where the labels are along the seam.
 * @param second        Where the after image begins, in percent.
 * @return Opacity of each label, from 0 to 1.
 */
export const labelOpacity = (
	value: number,
	{
		before,
		middle,
		after,
		size,
		room = middle ? START_ROOM_OF_THREE : START_ROOM,
	}: Places,
	seam?: SeamOffset,
	cross?: Places,
	second = value
): Record< Side, number > & Partial< Record< 'middle', number > > => {
	const isMirrored = before.start > after.start;
	const fade = middle ? FADE_OF_THREE : FADE;
	const opacityAt = ( distance: number ) =>
		Math.min( Math.max( ( distance - room ) / fade + 1, 0 ), 1 );
	// The seam from one end of a label to the other. The nearest place counts.
	const seamAt = ( side: ImageSide, position: number ) => {
		const share = ( position / 100 ) * size;
		const divider = isMirrored ? size - share : share;
		const along = seam ? cross?.[ side ] : undefined;
		return seam && along && cross
			? STEPS.map( ( step ) => {
					const place =
						along.start + step * ( along.end - along.start );
					return (
						divider +
						( seam( place / cross.size, isMirrored ) / 100 ) * size
					);
			  } )
			: [ divider ];
	};
	// From a label to a divider that comes after it, seen from its image.
	const toNext = ( side: ImageSide, label: Span, position: number ) =>
		isMirrored
			? label.start - Math.max( ...seamAt( side, position ) )
			: Math.min( ...seamAt( side, position ) ) - label.end;
	// From a divider to the label that comes after it.
	const toLast = ( side: ImageSide, label: Span, position: number ) =>
		isMirrored
			? Math.min( ...seamAt( side, position ) ) - label.end
			: label.start - Math.max( ...seamAt( side, position ) );
	return {
		before: opacityAt( toNext( 'before', before, value ) ),
		after: opacityAt( toLast( 'after', after, second ) ),
		...( middle && {
			middle: opacityAt(
				Math.min(
					toLast( 'middle', middle, value ),
					toNext( 'middle', middle, second )
				)
			),
		} ),
	};
};

/**
 * Fades the labels of one comparison from now on.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @param seam    The seam of this type, for one that is not straight.
 * @return Function that stops it. The labels stay as they are, like the divider.
 */
export const fadeLabels = (
	wrapper: HTMLElement,
	seam?: Seam
): ( () => void ) => {
	const frame = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-frame'
	);
	if ( ! frame ) {
		return () => {};
	}

	const settings = settingsOf( wrapper );
	// The canvas of the editor is a page of its own.
	const view = frame.ownerDocument.defaultView ?? window;
	let labels:
		| ( Record< Side, HTMLElement > & { middle: HTMLElement | null } )
		| null = null;
	let places: { x: Places; y: Places } | null = null;
	let nextFrame = 0;

	const draw = () => {
		view.cancelAnimationFrame( nextFrame );
		if ( ! labels || ! places ) {
			return;
		}
		const style = view.getComputedStyle( frame );
		const valueOf = ( name: string ) => {
			const value = parseFloat( style.getPropertyValue( name ) );
			return Number.isNaN( value ) ? START_POSITION : value;
		};
		const isUpright = style
			.getPropertyValue( AXIS )
			.trim()
			.startsWith( 'y' );
		const room = parseFloat( style.getPropertyValue( ROOM ) );
		const opacity = labelOpacity(
			valueOf( POSITION ),
			{
				...places[ isUpright ? 'y' : 'x' ],
				room: Number.isNaN( room ) ? undefined : room,
			},
			seam?.( style, valueOf( POSITION ) ),
			places[ isUpright ? 'x' : 'y' ],
			valueOf( labels.middle ? SECOND_POSITION : POSITION )
		);
		for ( const side of [ 'before', 'middle', 'after' ] as const ) {
			labels[ side ]?.style.setProperty(
				OPACITY,
				String( +( opacity[ side ] ?? 1 ).toFixed( 3 ) )
			);
		}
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
			const { before, middle, after } = labels;
			// A label in the middle is moved by half its size, which its offset
			// leaves out.
			const span = (
				label: HTMLElement,
				offset: number,
				size: number,
				axis: 0 | 1
			) => {
				const moved = view
					.getComputedStyle( label )
					.getPropertyValue( 'translate' )
					.split( ' ' )[ axis ];
				const start = moved?.endsWith( '%' )
					? offset + ( parseFloat( moved ) / 100 ) * size
					: offset;
				return { start, end: start + size };
			};
			const across = ( label: HTMLElement ) =>
				span( label, label.offsetLeft, label.offsetWidth, 0 );
			const down = ( label: HTMLElement ) =>
				span( label, label.offsetTop, label.offsetHeight, 1 );
			places = {
				x: {
					before: across( before ),
					middle: middle ? across( middle ) : undefined,
					after: across( after ),
					size: frame.clientWidth,
				},
				y: {
					before: down( before ),
					middle: middle ? down( middle ) : undefined,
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
		const find = ( side: ImageSide ) =>
			frame.querySelector< HTMLElement >(
				`.gslider-before-after-label.is-${ side }`
			);
		const before = find( 'before' );
		const after = find( 'after' );
		labels =
			before && after
				? { before, middle: find( 'middle' ), after }
				: null;
		places = null;
		sizes.disconnect();
		if ( labels ) {
			// The room follows the handle, which another setting makes larger.
			[ frame, ...Object.values( labels ), findHandle() ].forEach(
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
		} else if (
			records.some(
				( { target } ) => target === wrapper || target === settings
			)
		) {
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
	changes.observe( settings, attributes );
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
