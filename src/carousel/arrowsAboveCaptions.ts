/**
 * Keeps centred arrows level with the images while the captions are below them.
 * The rules are in `styles/_caption-position.scss`.
 */

import { ARROW_OFFSET_PROPERTY, offsetTopWithin } from './arrowPosition';

/**
 * The `top` value that puts the arrows level with the images. All images start
 * at the top. If their heights differ, the lowest one counts, so an arrow never
 * stands on a caption.
 *
 * @param wrapper       The block wrapper.
 * @param imageSelector Selector of the image of a slide.
 * @return A pixel length, or an empty string to keep Swiper's 50%.
 */
const getOffset = ( wrapper: HTMLElement, imageSelector: string ) => {
	const parent = wrapper.querySelector< HTMLElement >(
		'.swiper-button-prev, .swiper-button-next'
	)?.offsetParent as HTMLElement | null | undefined;
	// Beside its text an image is as high as the slide, so its middle is right too.
	// The preview in the editor has a class of its own for that.
	if (
		! parent ||
		! wrapper.matches(
			':is(.is-caption-below, .is-caption-split, .is-caption-split-beside).center'
		)
	) {
		return '';
	}
	const centres: number[] = [];
	wrapper
		.querySelectorAll< HTMLElement >( imageSelector )
		.forEach( ( image ) => {
			// Inside or beside the slider, the arrows' parent holds the images.
			const top = offsetTopWithin( image, parent );
			if ( image.offsetHeight && top !== null ) {
				centres.push( top + image.offsetHeight / 2 );
			}
		} );
	return centres.length ? `${ Math.round( Math.min( ...centres ) ) }px` : '';
};

/**
 * Place the arrows now and whenever the slider or an image changes its size.
 *
 * @param wrapper       The block wrapper.
 * @param imageSelector Selector of the image of a slide.
 * @return Stops it.
 */
const keepArrowsAboveCaptions = (
	wrapper: HTMLElement,
	imageSelector: string
) => {
	const place = () =>
		wrapper.style.setProperty(
			ARROW_OFFSET_PROPERTY,
			getOffset( wrapper, imageSelector )
		);
	place();
	// The wrapper can live in the editor's canvas iframe, so use its window.
	const view = wrapper.ownerDocument.defaultView;
	if ( ! view?.ResizeObserver ) {
		return () => {};
	}
	const observer = new view.ResizeObserver( place );
	observer.observe( wrapper );
	wrapper
		.querySelectorAll( imageSelector )
		.forEach( ( image ) => observer.observe( image ) );
	return () => observer.disconnect();
};

export default keepArrowsAboveCaptions;
