import type { BlockDeprecation } from '@wordpress/blocks';
import type { ProductCarouselAttributes } from './types';

/**
 * Deprecated versions of the Product Carousel block.
 *
 * The block is rendered in PHP and `save` returns null, so a change to its
 * markup needs no entry here. Add one when a released attribute is renamed,
 * removed or changes its shape: the old `attributes`, a `save` that returns
 * null, and a `migrate` function that returns the new attributes.
 *
 * No released attribute has been renamed, removed or reshaped so far, so the
 * list is empty.
 */
const deprecated: BlockDeprecation< ProductCarouselAttributes >[] = [];

export default deprecated;
