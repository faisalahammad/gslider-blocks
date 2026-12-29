/**
 * Before/After Block - The math of the divider.
 */

/** Where the divider stands when nothing else is known, in percent. */
export const START_POSITION = 50;

/** The share of the before image. The stylesheet draws everything from it. */
export const POSITION = '--gslider-ba-position';

/** Where the after image of three begins: the place of the second divider. */
export const SECOND_POSITION = `${ POSITION }-2`;

/** Travel in px after which a press of a finger is no tap any more. */
const SLOP = 8;

/** This near to an edge of the frame, in px, a drag is at the end. */
const REACH = 8;

/** Where the way of a drag to the end begins to stretch, in px from the edge. */
const STRETCH = 48;

/**
 * The two edges of the picture that the divider goes between. For one that goes
 * up and down, `left` is the top and `right` the bottom.
 */
export type Edges = Pick< DOMRect, 'left' | 'right' >;

/**
 * The edges of the picture in the window. The border of the frame is outside of
 * them, as the stylesheet counts the position from its inner edge. An up/down
 * divider is measured like a left/right one that is turned: its place is
 * `clientY`, its left edge the top.
 *
 * @param frame        The frame.
 * @param [isVertical] Whether the divider goes up and down.
 * @return Edges for the functions below, in px.
 */
export const pictureEdges = (
	frame: HTMLElement,
	isVertical = false
): Edges => {
	const rect = frame.getBoundingClientRect();
	const [ start, end, border, inner, outer ] = isVertical
		? [
				rect.top,
				rect.bottom,
				frame.clientTop,
				frame.clientHeight,
				frame.offsetHeight,
		  ]
		: [
				rect.left,
				rect.right,
				frame.clientLeft,
				frame.clientWidth,
				frame.offsetWidth,
		  ];
	// A theme can show the whole block larger or smaller than it is.
	const scale = outer ? ( end - start ) / outer : 1;
	return {
		left: start + border * scale,
		right: end - ( outer - border - inner ) * scale,
	};
};

/** How a handle is held. Its center is seldom hit exactly. */
export interface Hold {
	/** Place of the press in the window, in px from the left. */
	x: number;
	/** Position of the divider at the press, in percent. */
	value: number;
}

/**
 * Measures a place from the edge that is 0: in a right-to-left frame the right one.
 *
 * @param x           Place from the left edge of the window, in px.
 * @param frame       The picture, as `pictureEdges()` gives it.
 * @param frame.left
 * @param frame.right
 * @param direction   Direction of the frame.
 * @return Place from that edge, in px.
 */
const fromEdge = ( x: number, { left, right }: Edges, direction: string ) =>
	direction === 'rtl' ? right - x : x - left;

const toPercent = ( place: number, { left, right }: Edges ) =>
	Math.min( Math.max( ( place / ( right - left ) ) * 100, 0 ), 100 );

/**
 * Turns a point into the share of the before image.
 *
 * @param x         Place from the left edge of the window, in px.
 * @param frame     The picture, as `pictureEdges()` gives it.
 * @param direction Direction of the frame.
 * @return A number from 0 to 100.
 */
export const pointToValue = ( x: number, frame: Edges, direction: string ) =>
	toPercent( fromEdge( x, frame, direction ), frame );

/**
 * The last part of a drag to the edge that is 0. A pointer cannot always go as
 * far as the divider has to, so this part of its way is stretched.
 *
 * @param passed   Place of the pointer from the edge, in px.
 * @param start    Where the stretched part begins, in px from the edge.
 * @param distance From the pointer to the divider before that, in px.
 * @return Place of the divider from the edge, in px.
 */
const towardsEdge = ( passed: number, start: number, distance: number ) => {
	// A handle that is taken right at the edge still has a way to go.
	const end = Math.min( REACH, start / 2 );
	return passed <= end
		? 0
		: ( ( start + distance ) * ( passed - end ) ) / ( start - end );
};

/**
 * Turns the place of a dragging pointer into the share of the before image. It
 * reaches both ends however the handle is held, and never jumps.
 *
 * @param x         Place from the left edge of the window, in px.
 * @param frame     The picture, as `pictureEdges()` gives it.
 * @param direction Direction of the frame.
 * @param hold      How the handle is held. A drag on the picture has none: the
 *                  divider goes to the pointer.
 * @return A number from 0 to 100.
 */
export const dragToValue = (
	x: number,
	frame: Edges,
	direction: string,
	hold?: Hold
) => {
	const width = frame.right - frame.left;
	const passed = fromEdge( x, frame, direction );

	// The stretched parts leave out the place where the handle was taken.
	const held = hold ? fromEdge( hold.x, frame, direction ) : width / 2;
	const distance = hold ? ( hold.value / 100 ) * width - held : 0;
	const start = Math.min( STRETCH, held );
	const startOfEnd = Math.min( STRETCH, width - held );

	let place = passed + distance;
	if ( passed < start ) {
		place = towardsEdge( passed, start, distance );
	} else if ( width - passed < startOfEnd ) {
		place = width - towardsEdge( width - passed, startOfEnd, -distance );
	}
	return toPercent( place, frame );
};

/**
 * Tells where a press is going: along the way of the divider, or across it, as
 * a page scroll does.
 *
 * @param sideways Travel to the side since the press, in px.
 * @param down     Travel up or down since the press, in px.
 * @return `null` while it can still be a tap.
 */
export const directionOfTravel = ( sideways: number, down: number ) => {
	if ( Math.hypot( sideways, down ) < SLOP ) {
		return null;
	}
	return Math.abs( sideways ) > Math.abs( down ) ? 'along' : 'across';
};
