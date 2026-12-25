/**
 * The custom field values of the preview products, for the editor.
 *
 * The Store API has no custom fields, so the preview asks WooCommerce's REST
 * API (`/wc/v3/products`), which answers only users who can edit products and
 * already leaves out protected fields. For other users the line stays empty
 * in the editor; the page always prints it.
 */

/* eslint-disable import/no-unresolved */
import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { addQueryArgs } from '@wordpress/url';

/** Responses kept for the editor session. */
const cache = new Map();

/**
 * Whether a meta key may show: not empty and not protected.
 *
 * @param {string} key Meta key.
 * @return {boolean} Whether it is public.
 */
export const isPublicKey = ( key ) => {
	const trimmed = String( key || '' ).trim();
	return (
		trimmed !== '' &&
		trimmed.length <= 255 &&
		! trimmed.startsWith( '_' ) &&
		! trimmed.toLowerCase().startsWith( 'wp_' )
	);
};

/**
 * Plain text of a meta value, as ProductCardBuilder::custom_field_value()
 * reads it: text and numbers only.
 *
 * @param {*} value Meta value.
 * @return {string} Text.
 */
const plainValue = ( value ) =>
	typeof value === 'string' || typeof value === 'number'
		? String( value )
				.replace( /<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '' )
				.replace( /<[^>]*>/g, '' )
				.trim()
		: '';

/**
 * Values of one custom field for the preview products, by product ID.
 *
 * @param {string}  key      Meta key.
 * @param {Array}   products Store API products.
 * @param {boolean} enabled  Whether the line shows.
 * @return {Object} Values by product ID.
 */
export const useCustomField = ( key, products, enabled ) => {
	const trimmed = String( key || '' ).trim();
	const ids = products.map( ( product ) => product.id );
	const path =
		enabled && isPublicKey( trimmed ) && ids.length
			? addQueryArgs( '/wc/v3/products', {
					include: ids.join( ',' ),
					per_page: ids.length,
					_fields: 'id,meta_data',
			  } )
			: null;
	const [ state, setState ] = useState( { path: null, rows: [] } );

	useEffect( () => {
		if ( ! path ) {
			return;
		}
		if ( cache.has( path ) ) {
			setState( { path, rows: cache.get( path ) } );
			return;
		}
		let active = true;
		apiFetch( { path } )
			.then( ( rows ) => {
				const list = Array.isArray( rows ) ? rows : [];
				cache.set( path, list );
				if ( active ) {
					setState( { path, rows: list } );
				}
			} )
			// Users who cannot edit products get an error: no values.
			.catch( () => active && setState( { path, rows: [] } ) );
		return () => {
			active = false;
		};
	}, [ path ] );

	if ( ! path || state.path !== path ) {
		return {};
	}
	return Object.fromEntries(
		state.rows.map( ( row ) => [
			row.id,
			plainValue(
				( row.meta_data || [] ).find( ( meta ) => meta.key === trimmed )
					?.value
			),
		] )
	);
};
