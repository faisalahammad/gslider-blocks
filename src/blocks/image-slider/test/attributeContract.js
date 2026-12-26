/**
 * The attributes a saved Image Slider depends on: a post stores them by name,
 * and leaves out each one that equals its default. The frozen list is
 * fixtures/attributes.contract.json. It is changed by hand only:
 *
 * - A pull request that adds an attribute does not edit it. The new attribute
 *   passes without an entry, and may still change until it is released.
 * - The pull request of a release appends the attributes that release adds,
 *   once, copied from packages/mcp-server/src/core/schemas/image-slider.json.
 * - An entry that is there changes only together with an entry in the block's
 *   deprecated file whose `migrate` handles that attribute, as the one for
 *   `enableLightbox` does.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import contract from './fixtures/attributes.contract.json';
import { attributeContractProblems } from '../../../test/helpers/attributeContract';

describe( 'Image Slider attributes', () => {
	it( 'keep every name, type and default that saved sliders use', () => {
		expect(
			attributeContractProblems( attributes, contract.attributes )
		).toEqual( [] );
	} );
} );
