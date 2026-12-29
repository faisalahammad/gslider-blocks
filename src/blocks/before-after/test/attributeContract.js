/**
 * The attributes a saved Before/After block depends on: a post stores them by
 * name, and leaves out each one that equals its default. The frozen list is
 * fixtures/attributes.contract.json. It is empty until the block is released,
 * and it is changed by hand only:
 *
 * - A pull request that adds an attribute does not edit it. The new attribute
 *   passes without an entry, and may still change until it is released.
 * - The pull request of a release appends the attributes that release adds.
 * - An entry that is there never changes, and neither does a key of an item.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import contract from './fixtures/attributes.contract.json';
import { attributeContractProblems } from '../../../test/helpers/attributeContract';

describe( 'Before/After attributes', () => {
	it( 'keep every name, type and default that saved blocks use', () => {
		expect(
			attributeContractProblems( attributes, contract.attributes )
		).toEqual( [] );
	} );
} );
