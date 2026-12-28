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
import type { MetaRow, MetaRows, Product } from '../types';

/** Responses kept for the editor session. */
const cache = new Map< string, MetaRow[] >();

/**
 * Whether a meta key may show: not empty and not protected.
 *
 * @param key Meta key.
 * @return Whether it is public.
 */
export const isPublicKey = ( key: string ) => {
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
 * @param value Meta value.
 * @return Text.
 */
const plainValue = ( value: unknown ) =>
	typeof value === 'string' || typeof value === 'number'
		? String( value )
				.replace( /<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '' )
				.replace( /<[^>]*>/g, '' )
				.trim()
		: '';

/**
 * Values of one custom field for the preview products, by product ID.
 *
 * @param key      Meta key.
 * @param products Store API products.
 * @param enabled  Whether the line shows.
 * @return Values by product ID.
 */
export const useCustomField = (
	key: string,
	products: Product[],
	enabled: boolean
) => {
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
	const [ state, setState ] = useState< MetaRows >( {
		path: null,
		rows: [],
	} );

	useEffect( () => {
		if ( ! path ) {
			return;
		}
		if ( cache.has( path ) ) {
			setState( { path, rows: cache.get( path )! } );
			return;
		}
		let active = true;
		apiFetch< MetaRow[] >( { path } )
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
