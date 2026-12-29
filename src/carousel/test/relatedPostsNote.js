/**
 * The note under the related posts setting.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * WordPress dependencies
 */
import { createReduxStore, register } from '@wordpress/data';

/**
 * Internal dependencies
 */
import RelatedPostsNote from '../inspector/RelatedPostsNote';

let open = {};
register(
	createReduxStore( 'core/editor', {
		reducer: ( state = {} ) => state,
		selectors: { getEditedPostAttribute: ( state, name ) => open[ name ] },
	} )
);

const noteFor = ( terms, relatedPostsTaxonomy ) => {
	open = terms;
	const container = document.createElement( 'div' );
	const root = createRoot( container );
	act( () =>
		root.render(
			createElement( RelatedPostsNote, { relatedPostsTaxonomy } )
		)
	);
	const text = container.textContent;
	act( () => root.unmount() );
	return text;
};

describe( 'RelatedPostsNote', () => {
	beforeAll( () => {
		global.IS_REACT_ACT_ENVIRONMENT = true;
	} );

	it( 'shows on a page and in a template', () => {
		expect( noteFor( {}, 'category' ) ).toContain(
			'Related posts need a single post'
		);
	} );

	it( 'stays away on a post, also without terms', () => {
		expect( noteFor( { categories: [], tags: [] }, 'both' ) ).toBe( '' );
	} );

	it( 'follows the chosen taxonomy', () => {
		expect( noteFor( { categories: [ 1 ] }, 'post_tag' ) ).not.toBe( '' );
		expect( noteFor( { categories: [ 1 ] }, 'category' ) ).toBe( '' );
	} );
} );
