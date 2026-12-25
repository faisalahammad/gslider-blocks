/**
 * WordPress dependencies
 */
import { __, _n, sprintf } from '@wordpress/i18n';
import { decodeEntities } from '@wordpress/html-entities';
import { Fragment } from '@wordpress/element';
import { descriptionText, cutDescription } from './productDescription';
import { META_FIELDS } from './metaFields';
import { SHARE_NETWORKS } from './shareNetworks';
import {
	DEFAULT_PRODUCT_ELEMENT_ORDER,
	normalizeElementOrder,
} from '../content-order';

/** Tags the product name may use, as ProductCardBuilder::NAME_TAGS. */
const NAME_TAGS = [ 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span' ];

/** Transitions of the hover image, as ProductCardBuilder::HOVER_EFFECTS. */
const HOVER_EFFECTS = [ 'fade', 'slide', 'zoom', 'flip' ];

/**
 * Links in the canvas select the block instead of leaving the editor.
 *
 * @param {Event} event Click event.
 */
const stay = ( event ) => event.preventDefault();

/**
 * Plain text of a Store API name: entities decoded, tags removed, as the
 * PHP card prints the name through wp_strip_all_tags().
 *
 * @param {string} name Store API product name.
 * @return {string} Name text.
 */
const nameText = ( name = '' ) =>
	decodeEntities( String( name ).replace( /<[^>]*>/g, '' ) ).trim();

/**
 * The classes WooCommerce's wc_get_product_class() gives the product, as far
 * as the Store API tells them: post, status, stock, terms, thumbnail, sale,
 * purchasable and type. `featured`, `shipping-taxable`, `downloadable` and
 * `virtual` are not in the Store API response; `first` and `last` are left
 * out on the front end too.
 *
 * @param {Object} product Store API product.
 * @return {string[]} Class names.
 */
export const productClasses = ( product ) => {
	let stock = 'outofstock';
	if ( product.is_on_backorder ) {
		stock = 'onbackorder';
	} else if ( product.is_in_stock ) {
		stock = 'instock';
	}

	return [
		'gslider-product-carousel-card',
		'product',
		'type-product',
		`post-${ product.id }`,
		'status-publish',
		stock,
		...( product.categories || [] ).map(
			( term ) => `product_cat-${ term.slug }`
		),
		...( product.tags || [] ).map(
			( term ) => `product_tag-${ term.slug }`
		),
		product.images?.length ? 'has-post-thumbnail' : '',
		product.on_sale ? 'sale' : '',
		product.is_purchasable ? 'purchasable' : '',
		product.type ? `product-type-${ product.type }` : '',
	].filter( Boolean );
};

/**
 * The product image the PHP card prints with WC_Product::get_image(): the
 * chosen size, the chosen placeholder, or WooCommerce's placeholder.
 *
 * @param {Object}  props                Component props.
 * @param {Object}  props.product        Store API product.
 * @param {boolean} props.lazyLoad       Whether the image loads lazily.
 * @param {string}  props.size           Image size slug.
 * @param {string}  props.placeholderUrl Chosen placeholder, or empty.
 * @return {Element|null} Image.
 */
const ProductImage = ( { product, lazyLoad, size, placeholderUrl } ) => {
	const image = product.images?.[ 0 ];
	if ( image ) {
		// The Store API gives the thumbnail and the full image; other sizes use
		// the full image's srcset, so the browser picks a fitting file.
		const thumbnail = ! size || size === 'woocommerce_thumbnail';
		return (
			<img
				src={ ( thumbnail && image.thumbnail ) || image.src }
				srcSet={
					( thumbnail && image.thumbnail_srcset ) ||
					image.srcset ||
					undefined
				}
				sizes={
					( thumbnail && image.thumbnail_sizes ) ||
					image.sizes ||
					undefined
				}
				className={ `attachment-${
					size || 'woocommerce_thumbnail'
				} size-${ size || 'woocommerce_thumbnail' }` }
				alt={ image.alt || '' }
				loading={ lazyLoad ? 'lazy' : 'eager' }
				decoding="async"
			/>
		);
	}
	if ( placeholderUrl ) {
		return (
			<img
				src={ placeholderUrl }
				className="woocommerce-placeholder wp-post-image"
				alt={ __( 'Placeholder', 'gslider-blocks' ) }
				loading={ lazyLoad ? 'lazy' : 'eager' }
				decoding="async"
			/>
		);
	}

	const placeholder =
		typeof window !== 'undefined'
			? window.wcSettings?.placeholderImgSrc
			: '';
	return placeholder ? (
		<img
			src={ placeholder }
			className="woocommerce-placeholder wp-post-image"
			alt={ __( 'Placeholder', 'gslider-blocks' ) }
			loading={ lazyLoad ? 'lazy' : 'eager' }
			decoding="async"
		/>
	) : null;
};

/**
 * The sale badge text, as ProductCardBuilder::sale_badge_text() builds it:
 * "Sale!", the discount ("-25%") or both. The Store API gives one regular
 * and one sale price, so for variable and grouped products the editor
 * shows that pair's discount as "Up to"; the page uses the largest
 * discount of all variations or children.
 *
 * @param {Object} product Store API product.
 * @param {string} content `text`, `percentage` or `both`.
 * @param {string} custom  Custom text for "Sale!", or empty.
 * @return {string} Badge text.
 */
export const saleBadgeText = ( product, content = 'text', custom = '' ) => {
	const sale =
		String( custom || '' )
			.replace( /<[^>]*>/g, '' )
			.trim() || __( 'Sale!', 'gslider-blocks' );
	if ( content !== 'percentage' && content !== 'both' ) {
		return sale;
	}
	const regular = parseFloat( product.prices?.regular_price ) || 0;
	const price = parseFloat( product.prices?.sale_price ) || 0;
	const percent =
		regular > 0 && price < regular
			? Math.round( ( ( regular - price ) / regular ) * 100 )
			: 0;
	if ( percent <= 0 ) {
		return sale;
	}
	const text = [ 'variable', 'grouped' ].includes( product.type )
		? /* translators: %d: discount in percent. */
		  sprintf( __( 'Up to -%d%%', 'gslider-blocks' ), percent )
		: /* translators: %d: discount in percent. */
		  sprintf( __( '-%d%%', 'gslider-blocks' ), percent );
	return content === 'both' ? `${ sale } ${ text }` : text;
};

/**
 * The product name, cut to words or characters when asked, with the full
 * name kept for screen readers, as ProductCardBuilder::name_html() prints it.
 *
 * @param {Object} props       Component properties.
 * @param {string} props.name  Plain name.
 * @param {string} props.type  Limit type.
 * @param {number} props.limit Most words or characters.
 * @return {Element|string} Name.
 */
const NameText = ( { name, type, limit } ) => {
	if ( type !== 'words' && type !== 'characters' ) {
		return name;
	}
	const cut = cutDescription( name, type, limit );
	if ( cut === name ) {
		return name;
	}
	return (
		<>
			<span aria-hidden="true">{ cut }</span>
			<span className="screen-reader-text">{ name }</span>
		</>
	);
};

/**
 * The description and "Read more" link, as
 * ProductCardBuilder::render_description() prints them.
 *
 * @param {Object}   props              Component properties.
 * @param {Object}   props.product      Store API product.
 * @param {string}   props.source       `short` or `full`.
 * @param {string}   props.limitType    `words`, `characters` or `lines`.
 * @param {number}   props.limit        Most words or characters.
 * @param {boolean}  props.showReadMore Whether the link shows.
 * @param {string}   props.readMoreText Custom link text, or empty.
 * @param {string}   props.link         Product URL.
 * @param {string}   props.name         Plain product name.
 * @param {Function} props.onClick      Link click handler.
 * @return {Element|null} Description.
 */
const ProductDescription = ( {
	product,
	source,
	limitType,
	limit,
	showReadMore,
	readMoreText,
	link,
	name,
	onClick,
} ) => {
	const text = descriptionText( product, source );
	if ( ! text ) {
		return null;
	}
	const label =
		String( readMoreText || '' )
			.replace( /<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '' )
			.replace( /<[^>]*>/g, '' )
			.trim() || __( 'Read more', 'gslider-blocks' );
	return (
		<div className="gslider-product-carousel-description">
			<p
				className={ `gslider-product-carousel-description-text${
					limitType === 'lines' ? ' is-clamped' : ''
				}` }
			>
				{ cutDescription( text, limitType, limit ) }
			</p>
			{ showReadMore && (
				<a
					className="gslider-product-carousel-read-more"
					href={ link }
					onClick={ onClick }
				>
					{ label }
					<span className="screen-reader-text">: { name }</span>
				</a>
			) }
		</div>
	);
};

/**
 * The value of one product detail from the Store API product, as
 * ProductCardBuilder::meta_value() reads it.
 *
 * @param {Object} product Store API product.
 * @param {string} key     `sku`, `brand`, `weight` or `dimensions`.
 * @return {string} Plain text.
 */
const metaValue = ( product, key ) => {
	switch ( key ) {
		case 'sku':
			return String( product.sku || '' ).trim();
		case 'brand':
			return ( product.brands || [] )
				.map( ( brand ) => decodeEntities( brand.name ) )
				.join( ', ' );
		case 'weight':
			return product.weight
				? decodeEntities( product.formatted_weight || '' )
				: '';
		case 'dimensions': {
			const set = Object.values( product.dimensions || {} ).some(
				( value ) => String( value ?? '' ) !== ''
			);
			return set
				? decodeEntities( product.formatted_dimensions || '' )
				: '';
		}
	}
	return '';
};

/**
 * SKU, brand, weight and dimensions, as ProductCardBuilder::render_meta()
 * prints them.
 *
 * @param {Object}  props             Component properties.
 * @param {Object}  props.product     Store API product.
 * @param {Object}  props.shown       Which details show, by key.
 * @param {Object}  props.labels      Custom labels, by key.
 * @param {Object}  props.customField The custom field line: `{ label, value }`, or null.
 * @param {boolean} props.isTable     Whether the details are the rows of a table.
 * @return {Element|null} Details.
 */
const ProductMeta = ( { product, shown, labels, customField, isTable } ) => {
	const items = META_FIELDS.filter( ( { key } ) => shown[ key ] )
		.map( ( field ) => ( {
			...field,
			value: metaValue( product, field.key ),
		} ) )
		.filter( ( { value } ) => value );
	if ( customField?.value ) {
		items.push( {
			key: 'custom-field',
			label: '',
			custom: customField.label,
			value: customField.value,
		} );
	}
	if ( ! items.length ) {
		return null;
	}
	return (
		<dl
			className={ `gslider-product-carousel-meta${
				isTable ? ' is-table' : ''
			}` }
		>
			{ items.map( ( { key, label, value, custom } ) => {
				const text =
					String(
						( key === 'custom-field' ? custom : labels[ key ] ) ||
							''
					)
						.replace( /<[^>]*>/g, '' )
						.trim() ||
					// In a table the columns part label and value, not a colon.
					( isTable ? label.replace( /\s*[:：]\s*$/, '' ) : label );
				return (
					<div
						key={ key }
						className={ `gslider-product-carousel-meta-item is-${ key }` }
					>
						{ text && (
							<>
								<dt>{ text }</dt>{ ' ' }
							</>
						) }
						<dd>{ value }</dd>
					</div>
				);
			} ) }
		</dl>
	);
};

/**
 * Category and tag labels, as ProductCardBuilder::render_terms() prints
 * them: the first terms, linked or plain, and how many are left out.
 *
 * @param {Object}   props                Component properties.
 * @param {Object}   props.product        Store API product.
 * @param {boolean}  props.showCategories Whether categories show.
 * @param {boolean}  props.showTags       Whether tags show.
 * @param {number}   props.categoryMax    Most categories.
 * @param {number}   props.tagMax         Most tags.
 * @param {boolean}  props.linked         Whether terms are links.
 * @param {Function} props.onClick        Link click handler.
 * @return {Element|null} Labels.
 */
const ProductTerms = ( {
	product,
	showCategories,
	showTags,
	categoryMax,
	tagMax,
	linked,
	onClick,
} ) => {
	const groups = [
		showCategories && {
			className: 'categories',
			terms: product.categories || [],
			max: categoryMax,
			more: ( count ) =>
				sprintf(
					/* translators: %d: number of categories not shown. */
					_n(
						'%d more category',
						'%d more categories',
						count,
						'gslider-blocks'
					),
					count
				),
		},
		showTags && {
			className: 'tags',
			terms: product.tags || [],
			max: tagMax,
			more: ( count ) =>
				sprintf(
					/* translators: %d: number of tags not shown. */
					_n(
						'%d more tag',
						'%d more tags',
						count,
						'gslider-blocks'
					),
					count
				),
		},
	].filter( ( group ) => group && group.terms.length );
	if ( ! groups.length ) {
		return null;
	}
	return (
		<div className="gslider-product-carousel-terms">
			{ groups.map( ( { className, terms, max, more } ) => {
				const shown = terms.slice(
					0,
					Math.min( 10, Math.max( 1, parseInt( max, 10 ) || 2 ) )
				);
				const left = terms.length - shown.length;
				return (
					<span
						key={ className }
						className={ `gslider-product-carousel-${ className }` }
					>
						{ shown.map( ( term, index ) => (
							<Fragment key={ term.id }>
								{ index > 0 && ', ' }
								{ linked && term.link ? (
									<a
										href={ term.link }
										rel="tag"
										onClick={ onClick }
									>
										{ decodeEntities( term.name ) }
									</a>
								) : (
									decodeEntities( term.name )
								) }
							</Fragment>
						) ) }
						{ left > 0 && (
							<>
								{ ' ' }
								<span className="gslider-product-carousel-terms-more">
									<span aria-hidden="true">+{ left }</span>
									<span className="screen-reader-text">
										{ more( left ) }
									</span>
								</span>
							</>
						) }
					</span>
				);
			} ) }
		</div>
	);
};

/**
 * Whether the store shows star ratings (reviews and ratings both on), as
 * WooCommerce tells its blocks; assumed on when the setting is missing.
 *
 * @return {boolean} True when ratings show.
 */
const ratingsEnabled = () =>
	typeof window === 'undefined' ||
	window.wcSettings?.reviewRatingsEnabled !== false;

/**
 * Whether the card prints a star rating for the product, as the PHP card's
 * render_rating(): the store has ratings on, and the product has a rating or
 * unrated products show empty stars.
 *
 * @param {Object}  product         Store API product.
 * @param {boolean} showEmptyRating Whether unrated products show empty stars.
 * @return {boolean} True when the rating prints.
 */
const ratingPrints = ( product, showEmptyRating ) =>
	ratingsEnabled() &&
	( ( parseFloat( product.average_rating ) || 0 ) > 0 || showEmptyRating );

/**
 * The star rating the PHP card prints with wc_get_rating_html(): the stars
 * with WooCommerce's text alternative, an optional review count, or empty
 * stars for a product without reviews when asked.
 *
 * @param {Object}  props                 Component props.
 * @param {Object}  props.product         Store API product.
 * @param {boolean} props.showReviewCount Whether the review count shows.
 * @param {boolean} props.showEmptyRating Whether unrated products show empty stars.
 * @param {boolean} props.shownOnHover    Whether it waits for hover, in the price's place.
 * @param {boolean} props.isCompact       Whether one star and the number show in place of the stars.
 * @return {Element|null} Rating.
 */
const ProductRating = ( {
	product,
	showReviewCount,
	showEmptyRating,
	shownOnHover = false,
	isCompact = false,
} ) => {
	const average = parseFloat( product.average_rating ) || 0;
	const count = parseInt( product.review_count, 10 ) || 0;
	if ( ! ratingPrints( product, showEmptyRating ) ) {
		return null;
	}

	const shown = average.toFixed( 2 );
	const label =
		average > 0
			? /* translators: %s: rating. */
			  sprintf( __( 'Rated %s out of 5', 'gslider-blocks' ), shown )
			: __( 'Not yet rated', 'gslider-blocks' );

	return (
		<div
			className={ `gslider-product-carousel-rating${
				isCompact ? ' is-compact' : ''
			}${ shownOnHover ? ' is-shown-on-hover' : '' }` }
		>
			{ isCompact && average > 0 && (
				<>
					<span
						className="gslider-product-carousel-rating-star"
						aria-hidden="true"
					>
						★
					</span>
					<span aria-hidden="true">{ average.toFixed( 1 ) }</span>
					<span className="screen-reader-text">{ label }</span>
				</>
			) }
			{ isCompact && average <= 0 && label }
			{ ! isCompact && (
				<div className="star-rating" role="img" aria-label={ label }>
					<span style={ { width: `${ ( average / 5 ) * 100 }%` } } />
				</div>
			) }
			{ showReviewCount && count > 0 && (
				<span className="gslider-product-carousel-review-count">
					<span aria-hidden="true">({ count })</span>
					<span className="screen-reader-text">
						{ sprintf(
							/* translators: %s: number of customer reviews. */
							_n(
								'%s customer review',
								'%s customer reviews',
								count,
								'gslider-blocks'
							),
							count
						) }
					</span>
				</span>
			) }
		</div>
	);
};

/**
 * The stock text and bar the PHP card prints. The text is the Store API's
 * `stock_availability`, the same text wc_get_stock_html() prints. The
 * Store API has no stock or sales count, so the editor bar is a sample
 * (half full) for in-stock products that show a stock text, which with
 * WooCommerce's default stock format are the products that track stock;
 * the page shows the real bar.
 *
 * Without the stock text, a product on backorder still shows WooCommerce's
 * note when WooCommerce has one (its `stock_availability` text is empty for
 * backorders allowed without a notice), as the PHP card does.
 *
 * @param {Object}  props           Component props.
 * @param {Object}  props.product   Store API product.
 * @param {boolean} props.showLabel Whether the stock text shows.
 * @param {boolean} props.showBar   Whether the stock bar shows.
 * @return {Element|null} Stock.
 */
const ProductStock = ( { product, showLabel, showBar } ) => {
	const availability = product.stock_availability || {};
	const label = showLabel && availability.text ? availability.text : '';
	const backorder =
		! showLabel && product.is_on_backorder && availability.text
			? availability.text
			: '';
	const bar =
		showBar && availability.class === 'in-stock' && !! availability.text;
	if ( ! label && ! backorder && ! bar ) {
		return null;
	}

	return (
		<div className="gslider-product-carousel-stock">
			{ backorder && (
				<p className="gslider-product-carousel-backorder">
					{ decodeEntities(
						backorder.replace( /<[^>]*>/g, '' )
					).trim() }
				</p>
			) }
			{ label && (
				<p className={ `stock ${ availability.class || '' }`.trim() }>
					{ decodeEntities( label ) }
				</p>
			) }
			{ bar && (
				<div
					className="gslider-product-carousel-stock-bar is-sample"
					role="img"
					aria-label={ __(
						'Stock bar: the page shows how many were sold and how many are left.',
						'gslider-blocks'
					) }
				>
					<span
						className="gslider-product-carousel-stock-bar-fill"
						style={ { width: '50%' } }
					/>
				</div>
			) }
		</div>
	);
};

/**
 * The add to cart button WooCommerce prints in the shop loop
 * (`woocommerce_template_loop_add_to_cart()`), from the Store API's
 * `add_to_cart` text and description. A custom text replaces the visible
 * text and starts the accessible name, as on the front end. The link never
 * leaves the editor.
 *
 * @param {Object} props            Component props.
 * @param {Object} props.product    Store API product.
 * @param {string} props.buttonText Custom text, or empty.
 * @return {Element} Button.
 */
const AddToCartButton = ( { product, buttonText } ) => {
	const custom = String( buttonText || '' ).trim();
	const buyable = product.is_purchasable && product.is_in_stock;
	const text = custom || decodeEntities( product.add_to_cart?.text || '' );
	const label = custom
		? `${ custom }: “${ nameText( product.name ) }”`
		: decodeEntities( product.add_to_cart?.description || text );
	const className = [
		'button',
		'wp-element-button',
		product.type ? `product_type_${ product.type }` : '',
		buyable ? 'add_to_cart_button' : '',
		buyable && product.type === 'simple' ? 'ajax_add_to_cart' : '',
	]
		.filter( Boolean )
		.join( ' ' );

	return (
		<a
			href={ product.permalink || '#' }
			className={ className }
			aria-label={ label }
			onClick={ stay }
		>
			{ text }
		</a>
	);
};

/**
 * Whether a product gets the variation chooser, as on the page: a buyable
 * variable product with one or two attributes and at most 30 variations.
 *
 * @param {Object} product Store API product.
 * @return {boolean} True when the chooser shows.
 */
const hasVariationChooser = ( product ) => {
	const attributes = ( product.attributes || [] ).filter(
		( attribute ) => attribute.has_variations
	);
	return (
		product.type === 'variable' &&
		!! product.is_purchasable &&
		!! product.is_in_stock &&
		attributes.length >= 1 &&
		attributes.length <= 2 &&
		( product.variations || [] ).length <= 30
	);
};

/**
 * The variation choice, as ProductVariations::render() prints it, from the
 * Store API's attributes: buttons per attribute, a select past six values.
 * The editor shows it without choosing.
 *
 * @param {Object} props         Component properties.
 * @param {Object} props.product Store API product.
 * @return {Element|null} Choice.
 */
const VariationChooser = ( { product } ) => {
	if ( ! hasVariationChooser( product ) ) {
		return null;
	}
	const attributes = ( product.attributes || [] ).filter(
		( attribute ) => attribute.has_variations
	);
	return (
		<div className="gslider-product-carousel-variations">
			{ attributes.map( ( attribute ) => {
				const terms = attribute.terms || [];
				return terms.length > 6 ? (
					<div
						key={ attribute.id || attribute.name }
						className="gslider-product-carousel-variation"
					>
						<span className="gslider-product-carousel-variation-label">
							{ decodeEntities( attribute.name ) }
						</span>
						<select
							className="gslider-product-carousel-variation-select"
							aria-label={ decodeEntities( attribute.name ) }
						>
							<option value="">
								{ __( 'Choose an option', 'gslider-blocks' ) }
							</option>
							{ terms.map( ( term ) => (
								<option key={ term.slug } value={ term.slug }>
									{ decodeEntities( term.name ) }
								</option>
							) ) }
						</select>
					</div>
				) : (
					<div
						key={ attribute.id || attribute.name }
						className="gslider-product-carousel-variation"
						role="group"
						aria-label={ decodeEntities( attribute.name ) }
					>
						<span
							className="gslider-product-carousel-variation-label"
							aria-hidden="true"
						>
							{ decodeEntities( attribute.name ) }
						</span>
						{ terms.map( ( term ) => (
							<button
								key={ term.slug }
								type="button"
								className="gslider-product-carousel-swatch"
								aria-pressed="false"
							>
								{ decodeEntities( term.name ) }
							</button>
						) ) }
					</div>
				);
			} ) }
		</div>
	);
};

/**
 * The quantity field, as ProductCardBuilder::render_quantity() prints it,
 * with the Store API's minimum, maximum and step.
 *
 * @param {Object} props         Component properties.
 * @param {Object} props.product Store API product.
 * @param {string} props.name    Plain product name.
 * @return {Element} Field.
 */
const QuantityField = ( { product, name } ) => {
	const limits = product.add_to_cart || {};
	const min = Math.max( 1, parseInt( limits.minimum, 10 ) || 1 );
	return (
		<div className="gslider-product-carousel-quantity">
			<button
				type="button"
				className="gslider-product-carousel-quantity-minus"
				aria-label={ sprintf(
					/* translators: %s: product name. */
					__( 'Fewer of %s', 'gslider-blocks' ),
					name
				) }
			>
				<span aria-hidden="true">−</span>
			</button>
			<input
				type="number"
				className="gslider-product-carousel-quantity-input"
				inputMode="numeric"
				defaultValue={ min }
				min={ min }
				max={ parseInt( limits.maximum, 10 ) || undefined }
				step={ parseInt( limits.multiple_of, 10 ) || 1 }
				aria-label={ sprintf(
					/* translators: %s: product name. */
					__( 'Quantity of %s', 'gslider-blocks' ),
					name
				) }
			/>
			<button
				type="button"
				className="gslider-product-carousel-quantity-plus"
				aria-label={ sprintf(
					/* translators: %s: product name. */
					__( 'More of %s', 'gslider-blocks' ),
					name
				) }
			>
				<span aria-hidden="true">+</span>
			</button>
		</div>
	);
};

/**
 * The share area, as ProductCardBuilder::render_share() prints it. The
 * editor shows the button the page reveals with its script.
 *
 * @param {Object}   props          Component properties.
 * @param {string}   props.name     Plain product name.
 * @param {string}   props.link     Product URL (the editor does not follow it).
 * @param {string}   props.text     Custom button text, or empty.
 * @param {Array}    props.networks Chosen network links.
 * @param {Function} props.onClick  Link click handler.
 * @return {Element} Share area.
 */
const ShareArea = ( { name, link, text, networks, onClick } ) => {
	const label =
		String( text || '' )
			.replace( /<[^>]*>/g, '' )
			.trim() || __( 'Share', 'gslider-blocks' );
	return (
		<div className="gslider-product-carousel-share">
			<button
				type="button"
				className="gslider-product-carousel-share-button"
				aria-label={ sprintf(
					/* translators: 1: button text, such as "Share", 2: product name. */
					__( '%1$s %2$s', 'gslider-blocks' ),
					label,
					name
				) }
			>
				<svg
					aria-hidden="true"
					focusable="false"
					width="16"
					height="16"
					viewBox="0 0 24 24"
				>
					<path
						fill="currentColor"
						d="M18 16.1c-.8 0-1.4.3-2 .8l-7.1-4.2c.1-.2.1-.5.1-.7s0-.5-.1-.7L16 7.2c.5.5 1.2.8 2 .8 1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3c0 .2 0 .5.1.7L8 9.8C7.5 9.3 6.8 9 6 9c-1.7 0-3 1.3-3 3s1.3 3 3 3c.8 0 1.5-.3 2-.8l7.1 4.2c-.1.2-.1.4-.1.6 0 1.6 1.3 2.9 2.9 2.9s2.9-1.3 2.9-2.9-1.2-2.9-2.8-2.9z"
					/>
				</svg>
				<span>{ label }</span>
			</button>
			{ SHARE_NETWORKS.filter( ( { value } ) =>
				( networks || [] ).includes( value )
			).map( ( { value, label: network } ) => (
				<a
					key={ value }
					className={ `gslider-product-carousel-share-link is-${ value }` }
					href={ link }
					onClick={ onClick }
				>
					{ network }
				</a>
			) ) }
		</div>
	);
};

/**
 * The quick view button, as ProductCardBuilder::render_quick_view_button()
 * prints it: a text button, or a round icon button in the image's corner.
 *
 * @param {Object}   props         Component properties.
 * @param {string}   props.text    Custom button text, or empty.
 * @param {string}   props.name    Plain product name.
 * @param {boolean}  props.isIcon  Whether the button is the icon.
 * @param {Function} props.onClick Click handler.
 * @return {Element} Button.
 */
const QuickViewButton = ( { text, name, isIcon, onClick } ) => {
	const label =
		String( text || '' )
			.replace( /<[^>]*>/g, '' )
			.trim() || __( 'Quick view', 'gslider-blocks' );
	return (
		<button
			type="button"
			className={ `gslider-product-carousel-quick-view-button${
				isIcon ? ' is-icon' : ''
			}` }
			aria-label={ sprintf(
				/* translators: 1: button text, such as "Quick view", 2: product name. */
				__( '%1$s: %2$s', 'gslider-blocks' ),
				label,
				name
			) }
			onClick={ onClick }
		>
			{ isIcon ? (
				<svg
					aria-hidden="true"
					focusable="false"
					width="20"
					height="20"
					viewBox="0 0 24 24"
				>
					<path
						fill="currentColor"
						d="M12 5c-5 0-8.6 3.6-10 7 1.4 3.4 5 7 10 7s8.6-3.6 10-7c-1.4-3.4-5-7-10-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"
					/>
				</svg>
			) : (
				label
			) }
		</button>
	);
};

/**
 * Editor card of a Product Carousel slide: the markup of
 * GSlider\Blocks\ProductCarousel\ProductCardBuilder (PHP) drawn from a Store
 * API product. The price is WooCommerce's `price_html`, printed as the
 * Store API returns it; it matches get_price_html() on the front end.
 *
 * Plugins that change the sale badge or other card markup through PHP
 * filters only change the front end, so for those the preview is an
 * approximation.
 *
 * @param {Object}  props                      Component props.
 * @param {Object}  props.product              Store API product.
 * @param {string}  props.nameTag              Tag of the product name.
 * @param {string}  props.hoverEffect          `none`, `fade`, `slide`, `zoom` or `flip`.
 * @param {string}  props.imageSize            Image size slug.
 * @param {string}  props.placeholderUrl       Chosen placeholder, or empty for the store's.
 * @param {string}  props.nameLimitType        `none`, `lines`, `words` or `characters`.
 * @param {number}  props.nameLimit            Most lines, words or characters.
 * @param {boolean} props.showImage            Whether the image (and the sale badge on it) shows.
 * @param {boolean} props.showName             Whether the name shows.
 * @param {boolean} props.showPrice            Whether the price shows.
 * @param {boolean} props.showBadge            Whether the sale badge shows.
 * @param {boolean} props.showButton           Whether the add to cart button shows.
 * @param {string}  props.buttonText           Custom button text, or empty.
 * @param {boolean} props.showRating           Whether the star rating shows.
 * @param {boolean} props.showReviewCount      Whether the review count shows.
 * @param {boolean} props.showEmptyRating      Whether unrated products show empty stars.
 * @param {boolean} props.swapPriceWithRating  Whether the rating takes the price's place on hover.
 * @param {string}  props.ratingStyle          `stars`, or `compact` for one star and the number.
 * @param {boolean} props.ratingBesideLabels   Whether the rating shares the line of the category and tag labels.
 * @param {boolean} props.priceBesideName      Whether the price stands at the end of the name's line.
 * @param {boolean} props.priceBesideButton    Whether the price stands before the buttons, on their line.
 * @param {string}  props.metaStyle            `inline` or `table`.
 * @param {boolean} props.showStock            Whether the stock text shows.
 * @param {boolean} props.showShare            Whether the share area shows.
 * @param {boolean} props.showQuantity         Whether the quantity field shows.
 * @param {boolean} props.showVariations       Whether the variation choice shows.
 * @param {boolean} props.showBuyNow           Whether the Buy now button shows.
 * @param {string}  props.buyNowText           Custom Buy now text, or empty.
 * @param {boolean} props.showQuickView        Whether the quick view button shows.
 * @param {string}  props.quickViewText        Custom quick view text, or empty.
 * @param {string}  props.quickViewStyle       `text`, or `icon` for a round button on the image.
 * @param {boolean} props.imageOnEveryDevice   Whether no device hides the image.
 * @param {string}  props.shareText            Custom share button text, or empty.
 * @param {Array}   props.shareNetworks        Chosen share network links.
 * @param {Object}  props.metaShown            Which details show: `{ sku, brand, weight, dimensions }`.
 * @param {Object}  props.metaLabels           Custom labels of the details, by key.
 * @param {Object}  props.customField          The custom field line, `{ label, value }`, or null.
 * @param {boolean} props.showStockBar         Whether the stock bar shows.
 * @param {string}  props.badgeContent         `text`, `percentage` or `both` on the sale badge.
 * @param {string}  props.badgeText            Custom sale badge text, or empty.
 * @param {boolean} props.showOutOfStockBadge  Whether sold-out products show the out-of-stock badge.
 * @param {string}  props.outOfStockText       Custom out-of-stock badge text, or empty.
 * @param {string}  props.salePosition         Corner of the sale badge.
 * @param {string}  props.outOfStockPosition   Corner of the out-of-stock badge.
 * @param {Array}   props.badges               Other badges the product earns, from badgesFor().
 * @param {boolean} props.showCategories       Whether the category label shows.
 * @param {boolean} props.showTags             Whether the tag label shows.
 * @param {number}  props.categoryMax          Most categories shown.
 * @param {number}  props.tagMax               Most tags shown.
 * @param {boolean} props.termLinks            Whether terms link to their archives.
 * @param {boolean} props.lazyLoad             Whether the image loads lazily.
 * @param {number}  props.colorNumber          Which of the four card colours it takes, 0 for none.
 * @param {string}  props.slideClass           Class of the outer element.
 * @param {boolean} props.showDescription      Whether the description shows.
 * @param {string}  props.descriptionSource    `short` or `full`.
 * @param {string}  props.descriptionLimitType `words`, `characters` or `lines`.
 * @param {number}  props.descriptionLimit     Most words or characters.
 * @param {boolean} props.showReadMore         Whether the "Read more" link shows.
 * @param {string}  props.readMoreText         Custom link text, or empty.
 * @param {Array}   props.elementOrder         Order of the body parts (content-order.js).
 * @param {boolean} props.imageLightbox        Whether the image opens a lightbox.
 * @param {Object}  props.video                The product video, `{ type, id }`, or null.
 * @return {Element} Slide.
 */
const ProductCard = ( {
	product,
	nameTag = 'h3',
	hoverEffect = 'none',
	imageSize = 'woocommerce_thumbnail',
	placeholderUrl = '',
	nameLimitType = 'lines',
	nameLimit = 2,
	showImage = true,
	showName = true,
	showPrice = true,
	showBadge = true,
	showButton = true,
	buttonText = '',
	showRating = true,
	showReviewCount = false,
	showEmptyRating = false,
	swapPriceWithRating = false,
	ratingStyle = 'stars',
	ratingBesideLabels = false,
	priceBesideName = false,
	priceBesideButton = false,
	showStock = false,
	showShare = false,
	showQuantity = false,
	showVariations = false,
	showBuyNow = false,
	buyNowText = '',
	showQuickView = false,
	quickViewText = '',
	quickViewStyle = 'text',
	imageOnEveryDevice = true,
	shareText = '',
	shareNetworks = [],
	metaStyle = 'inline',
	metaShown = {},
	metaLabels = {},
	customField = null,
	showStockBar = false,
	badgeContent = 'text',
	badgeText = '',
	showOutOfStockBadge = true,
	outOfStockText = '',
	salePosition = 'top-left',
	outOfStockPosition = 'top-left',
	badges = [],
	showCategories = false,
	showTags = false,
	categoryMax = 2,
	tagMax = 2,
	termLinks = true,
	showDescription = false,
	descriptionSource = 'short',
	descriptionLimitType = 'words',
	descriptionLimit = 20,
	showReadMore = false,
	readMoreText = '',
	elementOrder = DEFAULT_PRODUCT_ELEMENT_ORDER,
	imageLightbox = false,
	video = null,
	lazyLoad = true,
	colorNumber = 0,
	slideClass = 'swiper-slide',
} ) => {
	const name = nameText( product.name );
	// The Store API lists the main image first, then the gallery.
	const hoverImage = HOVER_EFFECTS.includes( hoverEffect )
		? product.images?.[ 1 ]
		: null;
	const link = product.permalink || '#';
	const NameTag = NAME_TAGS.includes( String( nameTag ).toLowerCase() )
		? String( nameTag ).toLowerCase()
		: 'h3';

	// One link per card: with the name linked, the image link is a pointer-only duplicate.
	// The sale or out-of-stock badge; other badges in its corner stack under it.
	let primary = null;
	if ( showOutOfStockBadge && ! product.is_in_stock ) {
		primary = {
			corner: outOfStockPosition,
			element: (
				<span className="gslider-product-carousel-out-of-stock">
					{ String( outOfStockText || '' )
						.replace( /<[^>]*>/g, '' )
						.trim() || __( 'Out of stock', 'gslider-blocks' ) }
				</span>
			),
		};
	} else if ( showBadge && product.on_sale ) {
		primary = {
			corner: salePosition,
			element: (
				<span className="onsale">
					{ saleBadgeText( product, badgeContent, badgeText ) }
				</span>
			),
		};
	}
	const stacks = {};
	badges
		.filter( ( item ) => item.key !== 'top_rated' || ratingsEnabled() )
		.forEach( ( item ) => {
			stacks[ item.position ] = [
				...( stacks[ item.position ] || [] ),
				item,
			];
		} );

	// With the lightbox, the image opens the photos: a link of its own, as on the front end.
	const lightboxSources = imageLightbox
		? [
				...new Set(
					( product.images || [] )
						.map( ( image ) => image?.src )
						.filter( Boolean )
				),
		  ]
		: [];
	let imageLinkProps = showName
		? { tabIndex: -1, 'aria-hidden': true }
		: { 'aria-label': name };
	if ( lightboxSources.length ) {
		imageLinkProps = {
			'aria-haspopup': 'dialog',
			'aria-label': sprintf(
				/* translators: %s: product name. */
				__( 'View larger images of %s', 'gslider-blocks' ),
				name
			),
			'data-gslider-lightbox': JSON.stringify( lightboxSources ),
		};
	}

	// The rating takes the price's place on hover only when the product shows both.
	const swapPrice =
		swapPriceWithRating &&
		! ratingBesideLabels &&
		! priceBesideName &&
		! priceBesideButton &&
		showRating &&
		showPrice &&
		Boolean( product.price_html ) &&
		ratingPrints( product, showEmptyRating );

	const hasTerms =
		( showCategories && product.categories?.length > 0 ) ||
		( showTags && product.tags?.length > 0 );
	const terms = (
		<ProductTerms
			product={ product }
			showCategories={ showCategories }
			showTags={ showTags }
			categoryMax={ categoryMax }
			tagMax={ tagMax }
			linked={ termLinks }
			onClick={ stay }
		/>
	);
	const rating = showRating && ratingPrints( product, showEmptyRating ) && (
		<ProductRating
			product={ product }
			showReviewCount={ showReviewCount }
			showEmptyRating={ showEmptyRating }
			shownOnHover={ swapPrice }
			isCompact={ ratingStyle === 'compact' }
		/>
	);
	// The icon sits on the image; without an image the button keeps its text.
	const quickViewOnImage =
		showQuickView && showImage && quickViewStyle === 'icon';
	// A device that hides the image shows the text button; styling.js picks one.
	const quickViewInRow =
		showQuickView && ( ! quickViewOnImage || ! imageOnEveryDevice );

	const nameElement = showName && (
		<NameTag
			className={ `gslider-product-carousel-name${
				nameLimitType === 'lines' ? ' is-clamped' : ''
			}` }
		>
			<a
				className="gslider-product-carousel-name-link"
				href={ link }
				onClick={ stay }
			>
				<NameText
					name={ name }
					type={ nameLimitType }
					limit={ nameLimit }
				/>
			</a>
		</NameTag>
	);
	const price =
		showPrice && product.price_html ? (
			<div
				className={ `gslider-product-carousel-price${
					swapPrice ? ' is-hidden-on-hover' : ''
				}` }
			>
				<span
					className="price"
					dangerouslySetInnerHTML={ {
						__html: product.price_html,
					} }
				/>
			</div>
		) : null;
	const actionsElement = ( showButton || quickViewInRow || showShare ) && (
		<div className="gslider-product-carousel-actions">
			{ showButton && showVariations && (
				<VariationChooser product={ product } />
			) }
			{ showButton &&
				showQuantity &&
				( product.type === 'simple' ||
					( showVariations && hasVariationChooser( product ) ) ) &&
				product.is_purchasable &&
				product.is_in_stock &&
				! product.sold_individually && (
					<QuantityField product={ product } name={ name } />
				) }
			{ showButton && (
				<AddToCartButton
					product={ product }
					buttonText={ buttonText }
				/>
			) }
			{ showButton &&
				showBuyNow &&
				product.type === 'simple' &&
				product.is_purchasable &&
				product.is_in_stock && (
					<a
						className="button gslider-product-carousel-buy-now"
						href={ product.permalink || '#' }
						onClick={ stay }
					>
						{ String( buyNowText || '' )
							.replace( /<[^>]*>/g, '' )
							.trim() || __( 'Buy now', 'gslider-blocks' ) }
					</a>
				) }
			{ quickViewInRow && (
				<QuickViewButton
					text={ quickViewText }
					name={ name }
					isIcon={ false }
					onClick={ stay }
				/>
			) }
			{ showShare && (
				<ShareArea
					name={ name }
					link={ link }
					text={ shareText }
					networks={ shareNetworks }
					onClick={ stay }
				/>
			) }
		</div>
	);
	const priceIsBesideName = priceBesideName && nameElement && price;
	const priceIsBesideButton =
		priceBesideButton && ! priceIsBesideName && actionsElement && price;

	// The parts of the body, printed in the order the block sets.
	const parts = {
		// The rating beside the labels takes their place in the order. The
		// line is the same on a card with only one of the two.
		terms:
			ratingBesideLabels && ( rating || hasTerms ) ? (
				<div className="gslider-product-carousel-top-line">
					{ terms }
					{ rating }
				</div>
			) : (
				terms
			),
		// The price beside the name shares its line.
		name: priceIsBesideName ? (
			<div className="gslider-product-carousel-name-line">
				{ nameElement }
				{ price }
			</div>
		) : (
			nameElement
		),
		description: showDescription && (
			<ProductDescription
				product={ product }
				source={ descriptionSource }
				limitType={ descriptionLimitType }
				limit={ descriptionLimit }
				showReadMore={ showReadMore }
				readMoreText={ readMoreText }
				link={ link }
				name={ name }
				onClick={ stay }
			/>
		),
		rating: ! ratingBesideLabels && rating,
		price: ! priceIsBesideName && ! priceIsBesideButton && price,
		meta: (
			<ProductMeta
				product={ product }
				shown={ metaShown }
				labels={ metaLabels }
				customField={ customField }
				isTable={ metaStyle === 'table' }
			/>
		),
		stock: (
			<ProductStock
				product={ product }
				showLabel={ showStock }
				showBar={ showStockBar }
			/>
		),
		// The price beside the buttons shares their line.
		button: priceIsBesideButton ? (
			<div className="gslider-product-carousel-buy-line">
				{ price }
				{ actionsElement }
			</div>
		) : (
			actionsElement
		),
	};

	return (
		<div className={ slideClass }>
			<article
				className={ [
					...productClasses( product ),
					colorNumber ? `is-color-${ colorNumber }` : '',
				]
					.filter( Boolean )
					.join( ' ' ) }
			>
				{ showImage && (
					<div
						className={ `gslider-product-carousel-image${
							hoverImage
								? ` has-hover-image is-hover-${ hoverEffect }`
								: ''
						}${ video ? ' has-video' : '' }` }
					>
						<a
							className="gslider-product-carousel-image-link"
							href={ lightboxSources[ 0 ] || link }
							onClick={ stay }
							{ ...imageLinkProps }
						>
							<ProductImage
								product={ product }
								lazyLoad={ lazyLoad }
								size={ imageSize }
								placeholderUrl={ placeholderUrl }
							/>
							{ hoverImage && (
								<img
									src={
										hoverImage.thumbnail || hoverImage.src
									}
									className="gslider-product-carousel-hover-image"
									alt=""
									aria-hidden="true"
									loading="lazy"
									decoding="async"
								/>
							) }
						</a>
						{ video && (
							<div
								className="gslider-embed-video gslider-product-carousel-video gslider-embed-video-editor"
								data-embed-type={ video.type }
								data-embed-id={ video.id }
							>
								<button
									type="button"
									className="gslider-embed-video-play"
									aria-label={ sprintf(
										/* translators: %s: product name. */
										__(
											'Play video: %s',
											'gslider-blocks'
										),
										name
									) }
									tabIndex={ -1 }
								></button>
							</div>
						) }
						{ primary &&
							! stacks[ primary.corner ] &&
							primary.element }
						{ Object.entries( stacks ).map(
							( [ corner, items ] ) => (
								<div
									key={ corner }
									className={ `gslider-product-carousel-badges is-${ corner }` }
								>
									{ primary?.corner === corner &&
										primary.element }
									{ items.map( ( item ) => (
										<span
											key={ item.key }
											className={ `gslider-product-carousel-badge is-${ item.className }` }
										>
											{ item.text }
										</span>
									) ) }
								</div>
							)
						) }
						{ quickViewOnImage && (
							<QuickViewButton
								text={ quickViewText }
								name={ name }
								isIcon
								onClick={ stay }
							/>
						) }
					</div>
				) }
				<div className="gslider-product-carousel-body">
					{ normalizeElementOrder( elementOrder ).map( ( part ) => (
						<Fragment key={ part }>{ parts[ part ] }</Fragment>
					) ) }
				</div>
			</article>
		</div>
	);
};

export default ProductCard;
