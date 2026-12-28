import { prefersReducedMotion } from '@Utils/animation-utils';
import type { A11yOptions, PaginationOptions, Swiper } from 'swiper/types';

/** What save.tsx writes for an image without a text. */
const NO_TEXT = /^(image|video) \d+$/;

/** Class of a name that is no caption, for a design with room for short texts. */
const NO_CAPTION_CLASS = 'has-no-caption';

const captionOf = ( slide?: HTMLElement ): string => {
	const caption =
		slide?.querySelector( '.gslider-image-slider-caption-text' ) ??
		slide?.querySelector(
			'.gslider-image-slider-caption:not(.has-button)'
		);
	return caption?.textContent?.trim() ?? '';
};

const altOf = ( slide?: HTMLElement ): string => {
	const alt =
		slide
			?.querySelector( '.gslider-image-item img' )
			?.getAttribute( 'alt' )
			?.trim() ?? '';
	return NO_TEXT.test( alt ) ? '' : alt;
};

/**
 * One name of the list: the caption of the slide, or the alternative text of its
 * image, or its place. Swiper calls it with itself as `this`.
 *
 * @param this      Swiper instance.
 * @param index     Place of the slide.
 * @param className Class of a bullet.
 * @return Markup. The name is set as text, so it can hold any character.
 */
function renderName( this: Swiper, index: number, className: string ): string {
	const { params } = this;
	const slides: HTMLElement[] = Array.from( this.slides );
	// A loop moves the slides around.
	const slide = params.loop
		? slides.find(
				( { dataset } ) => dataset.swiperSlideIndex === String( index )
		  )
		: slides[ index ];
	const { slideLabelMessage } = ( params.a11y ?? {} ) as A11yOptions;
	const button = document.createElement( 'button' );
	button.type = 'button';
	const caption = captionOf( slide );
	button.className = caption
		? className
		: `${ className } ${ NO_CAPTION_CLASS }`;
	const name = document.createElement( 'span' );
	name.textContent =
		caption ||
		altOf( slide ) ||
		( slideLabelMessage || '{{index}}' )
			.replace( '{{index}}', String( index + 1 ) )
			.replace( '{{slidesLength}}', String( slides.length ) );
	button.append( name );
	return button.outerHTML;
}

/** Pagination settings of Swiper that make the list. */
export const namesPagination: PaginationOptions = {
	type: 'bullets',
	dynamicBullets: false,
	renderBullet: renderName,
};

/**
 * Keep the current name in view in a list that scrolls. Only the list moves,
 * never the page.
 *
 * @param swiper Swiper instance.
 */
export const followNames = ( swiper: Swiper ) => {
	const follow = ( behavior: ScrollBehavior ) => {
		const list = swiper.pagination?.el as HTMLElement | undefined;
		const current = list?.querySelector(
			'.swiper-pagination-bullet-active'
		);
		if (
			! list ||
			! current ||
			( list.scrollHeight <= list.clientHeight &&
				list.scrollWidth <= list.clientWidth )
		) {
			return;
		}
		const frame = list.getBoundingClientRect();
		const name = current.getBoundingClientRect();
		if (
			name.top >= frame.top &&
			name.bottom <= frame.bottom &&
			name.left >= frame.left &&
			name.right <= frame.right
		) {
			return;
		}
		list.scrollBy( {
			top: ( name.top + name.bottom - frame.top - frame.bottom ) / 2,
			left: ( name.left + name.right - frame.left - frame.right ) / 2,
			behavior,
		} );
	};
	swiper.on( 'paginationUpdate', () =>
		follow( prefersReducedMotion() ? 'auto' : 'smooth' )
	);
	follow( 'auto' );
};

/**
 * Give the list the part of the time that has passed, for a line that fills at
 * the current name. Without autoplay the list has none, and the line is full.
 *
 * @param swiper Swiper instance.
 */
export const timeNames = ( swiper: Swiper ) => {
	swiper.on(
		'autoplayTimeLeft',
		( _swiper, _time, left ) =>
			(
				swiper.pagination?.el as HTMLElement | undefined
			 )?.style.setProperty(
				'--gslider-name-time',
				String( Math.min( 1, Math.max( 0, 1 - left ) ) )
			)
	);
	// The time stands still from here, and the next name would take it over.
	swiper.on(
		'autoplayStop',
		() =>
			(
				swiper.pagination?.el as HTMLElement | undefined
			 )?.style.removeProperty( '--gslider-name-time' )
	);
};
