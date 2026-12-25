/**
 * New, Featured, Best seller, Top rated and custom badges in the editor
 * preview, following GSlider\Blocks\ProductCarousel\ProductBadges.
 *
 * The Store API product has the rating, categories and tags, but not the
 * publish date, the featured flag or the sales. For those the preview asks
 * the Store API once per block for the matching product IDs: products
 * published after the cut-off, featured products, and the shop's most
 * popular products. The page also leaves out products with no sale from
 * the best sellers, which the Store API cannot filter.
 */

/* eslint-disable import/no-unresolved */
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { addQueryArgs } from '@wordpress/url';
import { STORE_PRODUCTS_PATH } from '@Utils/getProductQueryArgs';
import BADGE_KEYS, { badgePrefix } from '../attributes/badgeKeys';

/** Corners a badge can sit in. */
export const BADGE_POSITIONS = [
	'top-left',
	'top-right',
	'bottom-left',
	'bottom-right',
];

/** Corner of a badge without a valid position. */
const DEFAULT_POSITION = 'top-right';

/** Default wording of the badges; the custom badge has none. */
const LABELS = {
	new: __( 'New', 'gslider-blocks' ),
	featured: __( 'Featured', 'gslider-blocks' ),
	best_seller: __( 'Best seller', 'gslider-blocks' ),
	top_rated: __( 'Top rated', 'gslider-blocks' ),
	custom: '',
};

/** The badges, in the order they stack, with their default wording. */
export const BADGES = BADGE_KEYS.map( ( badge ) => ( {
	...badge,
	label: LABELS[ badge.key ],
} ) );

export { badgePrefix };

/**
 * Whether a per-device toggle is on for any device.
 *
 * @param {Object} toggle Responsive toggle.
 * @return {boolean} Whether it shows anywhere.
 */
const onAnyDevice = ( toggle ) =>
	!! toggle &&
	typeof toggle === 'object' &&
	[ 'Desktop', 'Tablet', 'Mobile' ].some( ( device ) => !! toggle[ device ] );

/**
 * A number setting from the Desktop key, kept within its range.
 *
 * @param {*}      raw      Stored responsive map or number.
 * @param {number} fallback Default.
 * @param {number} min      Lowest value.
 * @param {number} max      Highest value.
 * @return {number} Number.
 */
const readNumber = ( raw, fallback, min, max ) => {
	const value = parseFloat(
		raw && typeof raw === 'object' ? raw.Desktop : raw
	);
	return Number.isFinite( value )
		? Math.min( max, Math.max( min, value ) )
		: fallback;
};

/**
 * Plain text of a badge, without tags.
 *
 * @param {*} text Stored text.
 * @return {string} Text.
 */
const plainText = ( text ) =>
	String( text || '' )
		// As wp_strip_all_tags(): script and style content goes too.
		.replace( /<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '' )
		.replace( /<[^>]*>/g, '' )
		.trim();

/**
 * Badge settings of a block, as ProductBadges::parse() reads them.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object|null} Settings, or null when no badge is on.
 */
export const parseBadges = ( attributes ) => {
	const items = BADGES.filter( ( { name } ) =>
		onAnyDevice( attributes[ `show${ name }` ] )
	)
		.map( ( badge ) => {
			const prefix = badgePrefix( badge.name );
			const position = attributes[ `${ prefix }Position` ];
			return {
				key: badge.key,
				className: badge.className,
				text:
					plainText( attributes[ `${ prefix }Text` ] ) || badge.label,
				position: BADGE_POSITIONS.includes( position )
					? position
					: DEFAULT_POSITION,
			};
		} )
		.filter( ( item ) => item.text );

	if ( ! items.length ) {
		return null;
	}
	const ids = ( list ) =>
		( Array.isArray( list ) ? list : [] )
			.map( ( id ) => parseInt( id, 10 ) )
			.filter( ( id ) => id > 0 );

	return {
		items,
		newDays: readNumber( attributes.newBadgeDays, 30, 1, 365 ),
		bestSellerCount: readNumber(
			attributes.bestSellerBadgeCount,
			10,
			1,
			100
		),
		topRatedMin: readNumber( attributes.topRatedBadgeMin, 4, 1, 5 ),
		customCategories: ids( attributes.customBadgeCategories ),
		customTags: ids( attributes.customBadgeTags ),
	};
};

/** ID lists kept for the editor session. */
const cache = new Map();

/**
 * IDs of the products a Store API request returns.
 *
 * @param {Object|null} args Query arguments, or null for no request.
 * @return {Set<number>|null} IDs, or null while loading.
 */
const useProductIds = ( args ) => {
	const path = args
		? addQueryArgs( STORE_PRODUCTS_PATH, { ...args, _fields: 'id' } )
		: null;
	const [ ids, setIds ] = useState( () => cache.get( path ) || null );

	useEffect( () => {
		if ( ! path ) {
			setIds( null );
			return;
		}
		if ( cache.has( path ) ) {
			setIds( cache.get( path ) );
			return;
		}
		let active = true;
		setIds( null );
		apiFetch( { path } )
			.then( ( products ) => {
				const list = new Set(
					( Array.isArray( products ) ? products : [] ).map(
						( product ) => product.id
					)
				);
				cache.set( path, list );
				if ( active ) {
					setIds( list );
				}
			} )
			.catch( () => active && setIds( new Set() ) );
		return () => {
			active = false;
		};
	}, [ path ] );

	return path ? ids : null;
};

/**
 * The data the New, Featured and Best seller badges need, for the products
 * of the preview: one Store API request each, only for badges that are on.
 *
 * @param {Object|null} settings Settings from parseBadges().
 * @param {Array}       products Store API products of the preview.
 * @return {Object} Sets of matching product IDs.
 */
export const useBadgeData = ( settings, products ) => {
	const on = ( key ) =>
		!! settings?.items.some( ( item ) => item.key === key );
	const include = products.map( ( product ) => product.id ).join( ',' );
	const perPage = Math.max( 1, products.length );

	// Whole minutes, so the cut-off does not change on every render.
	const after = useMemo( () => {
		if ( ! settings ) {
			return '';
		}
		const minute = Math.floor( Date.now() / 60000 ) * 60000;
		return new Date( minute - settings.newDays * 86400000 )
			.toISOString()
			.slice( 0, 19 );
	}, [ settings?.newDays ] ); // eslint-disable-line react-hooks/exhaustive-deps

	return {
		fresh: useProductIds(
			on( 'new' ) && include
				? {
						include,
						per_page: perPage,
						after,
						date_column: 'date_gmt',
				  }
				: null
		),
		featured: useProductIds(
			on( 'featured' ) && include
				? { include, per_page: perPage, featured: true }
				: null
		),
		bestSellers: useProductIds(
			on( 'best_seller' )
				? {
						orderby: 'popularity',
						order: 'desc',
						per_page: settings.bestSellerCount,
				  }
				: null
		),
	};
};

/**
 * Whether a product meets one badge's rule.
 *
 * @param {Object} product  Store API product.
 * @param {string} key      Badge key.
 * @param {Object} settings Settings from parseBadges().
 * @param {Object} data     Data from useBadgeData().
 * @return {boolean} Whether the product earns the badge.
 */
const earns = ( product, key, settings, data ) => {
	switch ( key ) {
		case 'new':
			return !! data.fresh?.has( product.id );
		case 'featured':
			return !! data.featured?.has( product.id );
		case 'best_seller':
			return !! data.bestSellers?.has( product.id );
		case 'top_rated':
			return (
				( product.review_count || 0 ) > 0 &&
				parseFloat( product.average_rating ) >= settings.topRatedMin
			);
		case 'custom':
			return (
				( product.categories || [] ).some( ( term ) =>
					settings.customCategories.includes( term.id )
				) ||
				( product.tags || [] ).some( ( term ) =>
					settings.customTags.includes( term.id )
				)
			);
	}
	return false;
};

/**
 * The badges a product earns, in stacking order.
 *
 * @param {Object}      product  Store API product.
 * @param {Object|null} settings Settings from parseBadges().
 * @param {Object}      data     Data from useBadgeData().
 * @return {Array<{key: string, className: string, text: string, position: string}>} Badges.
 */
export const badgesFor = ( product, settings, data ) =>
	settings
		? settings.items.filter( ( item ) =>
				earns( product, item.key, settings, data )
		  )
		: [];
