import { PINCH_ZOOM_RATE, WHEEL_ZOOM_RATE } from '../core/constants.js';
import type { Point, ZoomState } from '../engines/engine.js';

/** The pixels of a line, for a wheel that counts in lines. */
const LINE_HEIGHT = 16;

/** The highest limit the option `zoomMax` can set. */
const MAX_RATIO = 8;

/** Where a toggle goes to when the image has enough pixels. */
const TOGGLE_RATIO = 2;

/** A screen with more pixels than this counts as one with this many. */
const MAX_PIXEL_RATIO = 2;

/** An image this close to its edge, in CSS pixels, is at it. */
const EDGE_TOLERANCE = 0.5;

export interface Size {
	readonly width: number;
	readonly height: number;
}

/** What the arithmetic needs to know of one item, in CSS pixels. */
export interface ZoomBox {
	/** The image at ratio 1. */
	readonly fitted: Size;
	readonly stage: Size;
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** A glide that is slower than this rests, in CSS pixels for each ms. */
const REST_SPEED = 0.02;

/** The fitted image in the centre. */
export const FITTED: ZoomState = Object.freeze( { ratio: 1, x: 0, y: 0 } );

/** A size or a ratio that can be worked with. */
const isPositive = ( ...values: number[] ) =>
	values.every( ( value ) => Number.isFinite( value ) && value > 0 );

/** Moves a value between two limits. The sum turns -0 into 0. */
const clamp = ( value: number, min: number, max: number ) =>
	Math.min( Math.max( value, min ), max ) + 0;

/**
 * The highest ratio of an item: up to where one pixel of the file covers one
 * of the screen. 1 when the image has no more pixels than its fitted box shows,
 * and when a number is wrong: such an item cannot zoom.
 */
export function itemMaxRatio(
	zoomMax: number,
	filePixels: number,
	fittedWidth: number,
	devicePixelRatio: number
): number {
	if ( ! isPositive( zoomMax, filePixels, fittedWidth, devicePixelRatio ) ) {
		return 1;
	}
	const shown = fittedWidth * Math.min( devicePixelRatio, MAX_PIXEL_RATIO );
	return clamp( Math.min( zoomMax, filePixels / shown ), 1, MAX_RATIO );
}

/** The ratio a toggle goes to from the fitted image. */
export const toggleRatio = ( maxRatio: number ): number =>
	isPositive( maxRatio )
		? clamp( TOGGLE_RATIO, 1, Math.max( 1, maxRatio ) )
		: 1;

/**
 * How far the image may move from the centre, either way: until its edge is at
 * the edge of the stage. 0 on an axis where it is smaller than the stage.
 */
export function panBounds( ratio: number, { fitted, stage }: ZoomBox ): Point {
	const bound = ( image: number, space: number ) =>
		isPositive( ratio, image, space, image * ratio )
			? Math.max( 0, ( image * ratio - space ) / 2 )
			: 0;
	return {
		x: bound( fitted.width, stage.width ),
		y: bound( fitted.height, stage.height ),
	};
}

/**
 * Moves the image back inside its bounds. An offset that is no number is the
 * centre, and a ratio that is none gives the fitted image.
 */
export function clampOffset( state: ZoomState, box: ZoomBox ): ZoomState {
	const { ratio, x, y } = state;
	if ( ! isPositive( ratio ) ) {
		return FITTED;
	}
	const bounds = panBounds( ratio, box );
	return {
		ratio,
		x: Number.isFinite( x ) ? clamp( x, -bounds.x, bounds.x ) : 0,
		y: Number.isFinite( y ) ? clamp( y, -bounds.y, bounds.y ) : 0,
	};
}

/**
 * Zooms to a ratio, which is moved between 1 and `maxRatio`. The part of the
 * image under `point` stays there, unless that would leave a gap at an edge of
 * the stage. A number that is wrong gives the state as it was.
 */
export function zoomAround(
	state: ZoomState,
	ratio: number,
	point: Point,
	maxRatio: number,
	box: ZoomBox
): ZoomState {
	const { fitted, stage } = box;
	if (
		! isPositive( state.ratio ) ||
		! Number.isFinite( state.x ) ||
		! Number.isFinite( state.y )
	) {
		// Nothing to go back to.
		return FITTED;
	}
	if (
		! isPositive( ratio, maxRatio ) ||
		! isPositive( fitted.width, fitted.height ) ||
		! isPositive( stage.width, stage.height ) ||
		! Number.isFinite( point.x ) ||
		! Number.isFinite( point.y )
	) {
		return state;
	}
	const next = clamp( ratio, 1, Math.max( 1, maxRatio ) );
	const scale = next / state.ratio;
	return clampOffset(
		{
			ratio: next,
			x: point.x - ( point.x - state.x ) * scale,
			y: point.y - ( point.y - state.y ) * scale,
		},
		box
	);
}

/**
 * The ratio after a turn of the wheel: up is in. The same way back ends where it
 * began. A number that is wrong changes nothing, and the caller sets the limits.
 */
export function wheelRatio(
	ratio: number,
	deltaY: number,
	deltaMode: number,
	pinch: boolean,
	stageHeight: number
): number {
	const unit = [ 1, LINE_HEIGHT, stageHeight ][ deltaMode ] ?? 1;
	const rate = pinch ? PINCH_ZOOM_RATE : WHEEL_ZOOM_RATE;
	const next = ratio * Math.exp( -deltaY * unit * rate );
	return Number.isNaN( next ) ? ratio : next;
}

/** The speed of a glide after one step, and 0 when it is at rest. */
export function glideStep( velocity: number, friction: number ): number {
	const next = velocity * friction;
	return Math.abs( next ) >= REST_SPEED && Number.isFinite( next ) ? next : 0;
}

/**
 * Whether the image can move no further that way. At the edge "left" the right
 * edge of the image is on the right edge of the stage.
 */
export function atEdge(
	state: ZoomState,
	direction: Direction,
	box: ZoomBox
): boolean {
	const { ratio, x, y } = clampOffset( state, box );
	const bounds = panBounds( ratio, box );
	const left = {
		left: bounds.x + x,
		right: bounds.x - x,
		up: bounds.y + y,
		down: bounds.y - y,
	}[ direction ];
	return left <= EDGE_TOLERANCE;
}

/**
 * The width in pixels of the file that the browser loaded. For an image from a
 * `srcset`, `naturalWidth` is not that number: the browser divides it by the
 * density of the file it chose. The list is one that safeSrcset() has written,
 * so no address in it holds white space or ends with a comma.
 */
export function filePixelWidth( {
	naturalWidth,
	currentSrc,
	srcset,
}: Pick<
	HTMLImageElement,
	'naturalWidth' | 'currentSrc' | 'srcset'
> ): number {
	for ( const candidate of srcset.split( ', ' ) ) {
		const [ address, descriptor = '1x' ] = candidate.split( ' ' );
		if ( address && address === currentSrc ) {
			const value = parseFloat( descriptor );
			return descriptor.endsWith( 'w' ) ? value : naturalWidth * value;
		}
	}
	return naturalWidth;
}
