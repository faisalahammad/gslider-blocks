/**
 * Fills a marquee that has too few slides to go around.
 *
 * A marquee is a loop, which needs at least one slide more than are in view.
 * With fewer, the whole set of slides is repeated until the row is long enough.
 * The copies are for the eye only: a screen reader, the Tab key and the
 * lightbox meet each slide once.
 */

import { canLoop } from './fitColumns';
import { FOCUSABLE, SAVED_TABINDEX } from './focusHold';
import { LEGACY_GROUP_ATTRIBUTE } from './lightbox';
import { HIDDEN_SLIDE } from './slideVisibility';

/** Class of a copy. */
export const COPY_CLASS = 'is-marquee-copy';

/** Enough for one slide in twelve columns, the most the settings offer. */
const MAX_COPIES = 12;

/** The same for slides of natural width: enough for one small logo. */
const MAX_COPIES_FOR_WIDTH = 100;

/**
 * How many times the whole set of slides has to be repeated.
 *
 * @param slideCount Number of slides.
 * @param perView    Slides in view, the most of all devices.
 * @return 0 when the slides can go around as they are, or when there are none.
 */
export const copiesNeeded = ( slideCount: number, perView: number ): number => {
	if ( slideCount < 1 ) {
		return 0;
	}
	let copies = 0;
	while (
		copies < MAX_COPIES &&
		! canLoop( perView, slideCount * ( copies + 1 ) )
	) {
		copies++;
	}
	return copies;
};

/**
 * How many times the whole set of slides has to be repeated when they keep
 * their natural width. The row has to be twice as wide as the slider: no slide
 * is wider than the slider, so one is always left over.
 *
 * @param rowWidth    Width of all slides together.
 * @param sliderWidth Width of the slider.
 * @return 0 when the row is wide enough, and while there is nothing to measure.
 */
export const copiesForWidth = (
	rowWidth: number,
	sliderWidth: number
): number =>
	rowWidth > 0
		? Math.min(
				MAX_COPIES_FOR_WIDTH,
				Math.max( 0, Math.ceil( ( 2 * sliderWidth ) / rowWidth ) - 1 )
		  )
		: 0;

/**
 * Pass a click on a link of a copy to the link of its slide, with its button
 * and its keys.
 *
 * @param link     Link in the copy.
 * @param original The same link in the slide.
 */
const passClicks = ( link: Element, original: Element ) => {
	const pass = ( event: Event ) => {
		// Swiper cancels the click that ends a drag.
		if ( event.defaultPrevented ) {
			return;
		}
		const isAllowed = original.dispatchEvent(
			new window.MouseEvent( event.type, event as MouseEvent )
		);
		// The original follows its link itself after a click. It does not after
		// the event of the middle button.
		if ( event.type === 'click' || ! isAllowed ) {
			event.preventDefault();
		}
	};
	link.addEventListener( 'click', pass );
	link.addEventListener( 'auxclick', pass );
};

/**
 * Copy one slide.
 *
 * @param slide The slide.
 * @return The copy.
 */
const copySlide = ( slide: Element ): HTMLElement => {
	const copy = slide.cloneNode( true ) as HTMLElement;
	copy.classList.add( COPY_CLASS );
	copy.setAttribute( 'aria-hidden', 'true' );
	// The mark of a slide that is shown again once it is in view.
	copy.removeAttribute( HIDDEN_SLIDE );
	copy.removeAttribute( 'id' );
	copy.querySelectorAll( '[id]' ).forEach( ( element ) =>
		element.removeAttribute( 'id' )
	);
	// A video that was started plays in its own slide only.
	copy.querySelectorAll( '.gslider-embed-video' ).forEach( ( box ) => {
		box.querySelectorAll( 'iframe, video' ).forEach( ( player ) =>
			player.remove()
		);
		box.querySelectorAll< HTMLElement >( '[hidden]' ).forEach(
			( element ) => ( element.hidden = false )
		);
	} );
	copy.querySelectorAll( FOCUSABLE ).forEach( ( element ) => {
		element.setAttribute( 'tabindex', '-1' );
		element.removeAttribute( SAVED_TABINDEX );
	} );

	const selector = `[${ LEGACY_GROUP_ATTRIBUTE }]`;
	const originals = slide.querySelectorAll( selector );
	copy.querySelectorAll( selector ).forEach( ( link, index ) => {
		link.removeAttribute( LEGACY_GROUP_ATTRIBUTE );
		passClicks( link, originals[ index ] );
	} );
	return copy;
};

/**
 * The slides of a marquee without the copies.
 *
 * @param wrapperEl The `.swiper-wrapper` element.
 */
export const originalSlides = ( wrapperEl: Element ) =>
	[ ...wrapperEl.children ].filter( ( child ) =>
		child.matches( `.swiper-slide:not(.${ COPY_CLASS })` )
	) as HTMLElement[];

/**
 * Repeat the slides of a marquee, so that it can go around. Call it before the
 * Swiper is created, or while its loop is taken apart.
 *
 * @param wrapperEl The `.swiper-wrapper` element.
 * @param times     How many times, from copiesNeeded() or copiesForWidth().
 * @return Takes the copies out again. Call it after the Swiper is destroyed.
 */
export const fillMarquee = (
	wrapperEl: Element,
	times: number
): ( () => void ) => {
	const slides = originalSlides( wrapperEl );
	const copies = Array.from( { length: times }, () =>
		slides.map( copySlide )
	).flat();
	wrapperEl.append( ...copies );
	return () => copies.forEach( ( copy ) => copy.remove() );
};
