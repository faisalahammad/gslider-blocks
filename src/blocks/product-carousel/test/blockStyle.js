/**
 * The editor saves the generated CSS in the post, and replaces it when it
 * differs by one character. So the CSS of settings that exist must not change.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import generateProductCarouselStyle from '../styling';
import cases from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';

describe( 'Product Carousel blockStyle', () => {
	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( cases )( 'is the frozen one: $name', ( { name, attributes } ) => {
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'style', `${ name }.txt` ),
			generateProductCarouselStyle( attributes )
		);
	} );
} );
