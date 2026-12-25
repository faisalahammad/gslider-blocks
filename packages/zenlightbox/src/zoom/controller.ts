import type {
	Point,
	ZoomController,
	ZoomLimits,
	ZoomState,
} from '../engines/engine.js';
import {
	atEdge,
	clampOffset,
	FITTED,
	toggleRatio,
	zoomAround,
	type ZoomBox,
} from './math.js';

const SCALE = '--zenlightbox-zoom-scale';
const X = '--zenlightbox-zoom-x';
const Y = '--zenlightbox-zoom-y';

/** What the arithmetic may be off by when nothing has changed. */
const TOLERANCE = 0.001;

const isSame = ( a: ZoomState, b: ZoomState ) =>
	( [ 'ratio', 'x', 'y' ] as const ).every(
		( key ) => Math.abs( a[ key ] - b[ key ] ) < TOLERANCE
	);

/** Ten steps of 0.1 and ten back end at 1 and not beside it. */
const round = ( ratio: number ) => Math.round( ratio * 1000 ) / 1000;

/**
 * Zooms and moves one image at a time. It writes three custom properties on the
 * element of the image, and the stylesheet does the rest.
 */
export function createZoomController(): ZoomController {
	const handlers = new Set< ( state: ZoomState ) => void >();
	let target: {
		readonly holder: HTMLElement;
		readonly media: HTMLElement;
		readonly limits: ZoomLimits;
	} | null = null;
	let state = FITTED;

	/** The sizes as they are now. A zoom changes neither of them. */
	function readBox( holder: HTMLElement, media: HTMLElement ): ZoomBox {
		const { width, height } = getComputedStyle( media );
		return {
			fitted: {
				width: parseFloat( width ),
				height: parseFloat( height ),
			},
			stage: { width: holder.clientWidth, height: holder.clientHeight },
		};
	}

	function write( { style }: HTMLElement, { ratio, x, y }: ZoomState ) {
		if ( ratio > 1 ) {
			style.setProperty( SCALE, `${ ratio }` );
			style.setProperty( X, `${ x }px` );
			style.setProperty( Y, `${ y }px` );
		} else {
			[ SCALE, X, Y ].forEach( ( name ) => style.removeProperty( name ) );
		}
	}

	function change( media: HTMLElement, next: ZoomState ) {
		if ( ! isSame( state, next ) ) {
			state = next;
			write( media, next );
			[ ...handlers ].forEach( ( handler ) => handler( next ) );
		}
	}

	function zoomTo( ratio: number, point?: Point ) {
		if ( ! target ) {
			return;
		}
		const { holder, media, limits } = target;
		const { left, top, width, height } = holder.getBoundingClientRect();
		change(
			media,
			zoomAround(
				state,
				ratio,
				// From the viewport to the centre of the slide.
				point
					? {
							x: point.x - left - width / 2,
							y: point.y - top - height / 2,
					  }
					: { x: 0, y: 0 },
				limits.maxRatio,
				readBox( holder, media )
			)
		);
	}

	/** At least 1: a step out that is longer than the way back ends there. */
	const step = ( by: number, point?: Point ) =>
		zoomTo( Math.max( 1, round( state.ratio + by ) ), point );

	function reset() {
		if ( target ) {
			change( target.media, FITTED );
		}
	}

	function detach() {
		const media = target?.media;
		// First: a handler may call a method.
		target = null;
		if ( media ) {
			change( media, FITTED );
		}
	}

	return {
		attach( holder, media, limits ) {
			detach();
			target = { holder, media, limits };
		},
		detach,
		in: ( point ) => step( target?.limits.step ?? 0, point ),
		out: ( point ) => step( -( target?.limits.step ?? 0 ), point ),
		toggle( point ) {
			if ( state.ratio > 1 ) {
				reset();
			} else {
				zoomTo( toggleRatio( target?.limits.maxRatio ?? 1 ), point );
			}
		},
		zoomTo,
		reset,
		get ratio() {
			return state.ratio;
		},
		get maxRatio() {
			return target?.limits.maxRatio ?? 1;
		},
		pan( dx, dy ) {
			// A distance that is no number would put the image in the centre.
			if ( target && Number.isFinite( dx ) && Number.isFinite( dy ) ) {
				const { holder, media } = target;
				const { ratio, x, y } = state;
				change(
					media,
					clampOffset(
						{ ratio, x: x + dx, y: y + dy },
						readBox( holder, media )
					)
				);
			}
		},
		isAtEdge: ( direction ) =>
			! target ||
			atEdge( state, direction, readBox( target.holder, target.media ) ),
		on( _type, handler ) {
			handlers.add( handler );
			return () => void handlers.delete( handler );
		},
		destroy() {
			detach();
			handlers.clear();
		},
	};
}
