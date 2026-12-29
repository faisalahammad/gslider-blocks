import type { BlockDeprecation } from '@wordpress/blocks';
import type { BeforeAfterAttributes } from './types';

/**
 * Deprecated versions of the Before/After block.
 *
 * The block is rendered in PHP and `save` returns null, so a change to its
 * markup needs no entry here. The list stays empty: a released attribute, or a
 * key of an item, is never renamed, removed or reshaped.
 */
const deprecated: BlockDeprecation< BeforeAfterAttributes >[] = [];

export default deprecated;
