import type { SliderImage } from './types';

/**
 * React key of a slide. A slide that was written by hand or by a script can
 * have no ID, and has its place as the key.
 *
 * @param slide    The slide.
 * @param slide.id
 * @param index    Its place in the list.
 * @return The key.
 */
const slideKey = ( { id }: SliderImage, index: number ) =>
	id || `place-${ index }`;

export default slideKey;
