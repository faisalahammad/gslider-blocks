/**
 * Before/After Block - The arrows of the carousel stand level with the picture.
 * The shared start-up does this for layouts of its own only, by their class.
 */

/* eslint-disable import/no-unresolved */
import {
	ARROW_OFFSET_PROPERTY,
	offsetTopWithin,
} from '@Carousel/arrowPosition';

const FRAME = '.gslider-before-after-frame';

/**
 * The place of centered arrows: the middle of the band that all pictures share,
 * so that no arrow covers a text. Without such a band it is the middle of the
 * first picture.
 *
 * @param wrapper Wrapper of the block.
 * @return A length for `top`. Empty for the middle of the slider: when there is
 *         no picture to go by, or no arrow shows.
 */
export const arrowOffset = ( wrapper: HTMLElement ): string => {
	const parent = wrapper.querySelector< HTMLElement >( '.swiper-button-prev' )
		?.offsetParent as HTMLElement | null | undefined;
	if ( ! parent || ! wrapper.classList.contains( 'center' ) ) {
		return '';
	}
	const pictures = [
		...wrapper.querySelectorAll< HTMLElement >( FRAME ),
	].flatMap( ( frame ) => {
		// Null for a picture in the large view, which is not in the wrapper's flow.
		const top = offsetTopWithin( frame, wrapper );
		return top === null || ! frame.offsetHeight
			? []
			: [ { top, bottom: top + frame.offsetHeight } ];
	} );
	if ( ! pictures.length ) {
		return '';
	}
	const shared = {
		top: Math.max( ...pictures.map( ( { top } ) => top ) ),
		bottom: Math.min( ...pictures.map( ( { bottom } ) => bottom ) ),
	};
	const { top, bottom } = shared.top < shared.bottom ? shared : pictures[ 0 ];
	const parentTop =
		parent === wrapper
			? 0
			: ( offsetTopWithin( parent, wrapper ) ?? 0 ) + parent.clientTop;
	return `${ Math.round( ( top + bottom ) / 2 - parentTop ) }px`;
};

/**
 * Keeps the arrows level with the picture.
 *
 * @param wrapper Wrapper of the block.
 * @return Function that stops it.
 */
const alignArrows = ( wrapper: HTMLElement ): ( () => void ) => {
	const align = () => {
		const offset = arrowOffset( wrapper );
		if ( offset ) {
			wrapper.style.setProperty( ARROW_OFFSET_PROPERTY, offset );
		} else {
			wrapper.style.removeProperty( ARROW_OFFSET_PROPERTY );
		}
	};
	align();
	if ( ! window.ResizeObserver ) {
		return () => {};
	}
	const observer = new window.ResizeObserver( align );
	[ wrapper, ...wrapper.querySelectorAll( FRAME ) ].forEach( ( element ) =>
		observer.observe( element )
	);
	return () => observer.disconnect();
};

export default alignArrows;
