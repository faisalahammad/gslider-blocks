/**
 * Product Carousel card styles: which card parts show on each device, the
 * card box, the name, the price and the sale badge. Every value comes from
 * the block attributes (`attributes/elementAttributes.ts`); a value left
 * empty adds no rule, so the theme decides.
 */

/* eslint-disable import/no-unresolved */
import { buildContentPositionStyles } from './buildContentPositionStyles';
import type { Device, ProductCarouselAttributes } from '../types';

/** Card parts that can be hidden per device. */
const TOGGLED_PARTS = [
	[ 'showProductImage', '.gslider-product-carousel-image' ],
	[ 'showProductName', '.gslider-product-carousel-name' ],
	[ 'showProductPrice', '.gslider-product-carousel-price' ],
	[ 'showSaleBadge', '.gslider-product-carousel-image .onsale' ],
	[ 'showAddToCart', '.gslider-product-carousel-actions' ],
	[ 'showProductRating', '.gslider-product-carousel-rating' ],
	[ 'showStockLabel', '.gslider-product-carousel-stock .stock' ],
	[ 'showStockBar', '.gslider-product-carousel-stock-bar' ],
	[ 'showCategoryLabel', '.gslider-product-carousel-categories' ],
	[ 'showTagLabel', '.gslider-product-carousel-tags' ],
	[ 'showProductSku', '.gslider-product-carousel-meta-item.is-sku' ],
	[ 'showProductBrand', '.gslider-product-carousel-meta-item.is-brand' ],
	[ 'showProductWeight', '.gslider-product-carousel-meta-item.is-weight' ],
	[
		'showProductDimensions',
		'.gslider-product-carousel-meta-item.is-dimensions',
	],
	[
		'showCustomField',
		'.gslider-product-carousel-meta-item.is-custom-field',
	],
	[ 'showShareButton', '.gslider-product-carousel-share' ],
	[ 'showQuantity', '.gslider-product-carousel-quantity' ],
	[ 'showVariations', '.gslider-product-carousel-variations' ],
	[ 'showBuyNow', '.gslider-product-carousel-buy-now' ],
	[ 'showQuickView', '.gslider-product-carousel-quick-view-button' ],
	[ 'showSaleCountdown', '.gslider-product-carousel-countdown' ],
	[ 'showProductDescription', '.gslider-product-carousel-description' ],
	[
		'showOutOfStockBadge',
		'.gslider-product-carousel-image .gslider-product-carousel-out-of-stock',
	],
	[ 'showNewBadge', '.gslider-product-carousel-badge.is-new' ],
	[ 'showFeaturedBadge', '.gslider-product-carousel-badge.is-featured' ],
	[ 'showBestSellerBadge', '.gslider-product-carousel-badge.is-best-seller' ],
	[ 'showTopRatedBadge', '.gslider-product-carousel-badge.is-top-rated' ],
	[ 'showCustomBadge', '.gslider-product-carousel-badge.is-custom' ],
] as const;

/** The exact screen range of each device, so a hidden part stays on the others. */
const DEVICE_MEDIA = {
	Desktop: '(min-width: 1025px)',
	Tablet: '(min-width: 768px) and (max-width: 1024px)',
	Mobile: '(max-width: 767px)',
};

/** Aspect ratios of the image; `original` keeps each photo's own shape. */
const IMAGE_RATIOS: Record< string, string > = {
	'1/1': '1 / 1',
	'5/4': '5 / 4',
	'4/5': '4 / 5',
	'3/4': '3 / 4',
	'2/3': '2 / 3',
	'4/3': '4 / 3',
	'16/9': '16 / 9',
};

/**
 * A line clamp of 1 to 10 lines, when the limit type is `lines`.
 *
 * @param type  Limit type.
 * @param lines Lines for the device.
 * @return Declaration or an empty string.
 */
const lineClamp = ( type: string, lines: string | number ) =>
	type === 'lines' && lines
		? `-webkit-line-clamp: ${ Math.min(
				10,
				Math.max( 1, parseInt( lines as string, 10 ) || 2 )
		  ) };`
		: '';

/**
 * A declaration when the value is set.
 *
 * @param property CSS property.
 * @param value    Value, skipped when empty.
 * @return Declaration or an empty string.
 */
const declare = ( property: string, value: unknown ) =>
	value !== undefined && value !== null && value !== ''
		? `${ property }: ${ value };`
		: '';

/**
 * A rule, or nothing when it has no declarations.
 *
 * @param selector     Selector list.
 * @param declarations Declarations.
 * @return CSS rule or an empty string.
 */
const rule = ( selector: string, declarations: string ) =>
	declarations.trim() ? `${ selector } { ${ declarations.trim() } }` : '';

/**
 * Whether a per-device toggle is on; a missing value means on.
 *
 * @param attributes Block attributes.
 * @param key        Toggle attribute.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return True when the part shows.
 */
const isShown = (
	attributes: ProductCarouselAttributes,
	key: ( typeof TOGGLED_PARTS )[ number ][ 0 ],
	device: Device
) => attributes[ key ]?.[ device ] !== false;

/**
 * The rule that hides the parts turned off on one device.
 *
 * It holds only inside that device's screen range, and only for the cards: a
 * part that shows gets no display rule, so the preset's layout decides, and
 * the quick view dialog keeps its price and buttons.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param wrapper    Wrapper selector.
 * @return CSS rule or an empty string.
 */
const buildHiddenPartsRule = (
	attributes: ProductCarouselAttributes,
	device: Device,
	wrapper: string
) => {
	const card = `${ wrapper } .gslider-product-carousel-card`;
	const hidden = TOGGLED_PARTS.filter(
		( [ key ] ) => ! isShown( attributes, key, device )
	).map( ( [ , selector ] ) => `${ card } ${ selector }` );

	/* The quick view icon hides with the image it sits on. Where the image is
	   off, the text button in the actions row takes its place. */
	if (
		attributes.quickViewStyle === 'icon' &&
		isShown( attributes, 'showProductImage', device ) &&
		( Object.keys( DEVICE_MEDIA ) as Device[] ).some(
			( each ) => ! isShown( attributes, 'showProductImage', each )
		)
	) {
		hidden.push(
			`${ card } .gslider-product-carousel-actions > .gslider-product-carousel-quick-view-button`
		);
	}

	/* Big Sale's button ends its card, so without it the text needs a space
	   there (style.scss reads this one). */
	const noButton = isShown( attributes, 'showAddToCart', device )
		? ''
		: `${ card } { --gslider-pc-no-button: block; }`;

	// Presets lay the parts out with stronger selectors, hence `!important`.
	return hidden.length
		? `@media only screen and ${ DEVICE_MEDIA[ device ] } { ${ hidden.join(
				', '
		  ) } { display: none !important; } ${ noButton } }`
		: '';
};

/**
 * Card rules that do not change per device: colours, backgrounds, borders
 * and shadows, normal and hover. Also which parts are hidden on which device.
 *
 * @param attributes Block attributes.
 * @param wrapper    Wrapper selector.
 * @return CSS rules.
 */
export const buildCardStyles = (
	attributes: ProductCarouselAttributes,
	wrapper: string
) => {
	const card = `${ wrapper } .gslider-product-carousel-card`;
	const border = attributes.productCardBorder;
	const nameLink = `${ wrapper } .gslider-product-carousel-name-link`;
	const button = `${ wrapper } .gslider-product-carousel-actions .button`;
	const buttonBorder = attributes.productButtonBorder;
	const imageBorder = attributes.productImageBorder;
	const ratio = IMAGE_RATIOS[ attributes.productImageRatio ];
	const fit = attributes.productImageFit === 'contain' ? 'contain' : 'cover';

	/**
	 * Get product card background normal styles
	 *
	 * @return Declaration or an empty string.
	 */
	const getProductCardBackgroundNormalStyles = () => {
		const bgType = attributes.productCardNormalBackgroundType;
		const bgColor = attributes.productCardNormalClassicColor;
		const bgGradient = attributes.productCardNormalGradientColor;
		const customGradient =
			attributes.productCardNormalCustomGradientInputValue;
		const customGradientEnabled =
			attributes.productCardNormalCustomGradientSwitcher;

		if ( bgType === 'gradient' ) {
			if ( customGradientEnabled && customGradient ) {
				return `background: ${ customGradient };`;
			} else if ( bgGradient ) {
				return `background: ${ bgGradient };`;
			} else if ( bgColor ) {
				return `background: ${ bgColor };`;
			}
			return '';
		}

		return bgColor ? `background: ${ bgColor };` : '';
	};

	/**
	 * Get product card background hover styles
	 *
	 * @return Declaration or an empty string.
	 */
	const getProductCardBackgroundHoverStyles = () => {
		const bgType = attributes.productCardHoverBackgroundType;
		const bgColor = attributes.productCardHoverClassicColor;
		const bgGradient = attributes.productCardHoverGradientColor;
		const customGradient =
			attributes.productCardHoverCustomGradientInputValue;
		const customGradientEnabled =
			attributes.productCardHoverCustomGradientSwitcher;

		if ( bgType === 'gradient' ) {
			if ( customGradientEnabled && customGradient ) {
				return `background: ${ customGradient };`;
			} else if ( bgGradient ) {
				return `background: ${ bgGradient };`;
			} else if ( bgColor ) {
				return `background: ${ bgColor };`;
			}
			return '';
		}

		return bgColor ? `background: ${ bgColor };` : '';
	};

	/** The cards' own backgrounds, before the hover background. */
	const cardColorRules = attributes.cardColors
		? [
				attributes.cardColorOne,
				attributes.cardColorTwo,
				attributes.cardColorThree,
				attributes.cardColorFour,
		  ].map( ( color, index ) =>
				rule(
					`${ card }.is-color-${ index + 1 }`,
					declare( 'background', color )
				)
		  )
		: [];

	return [
		rule(
			`${ wrapper } .gslider-product-carousel-image img`,
			// A ratio crops (cover) or fits (contain) every image to one shape.
			ratio ? `aspect-ratio: ${ ratio }; object-fit: ${ fit };` : ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image::after`,
			attributes.imageColorMode === 'tint'
				? declare( 'background-color', attributes.imageTintColor )
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image-link`,
			fit === 'contain'
				? declare(
						'background-color',
						attributes.productImageBackground
				  )
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image`,
			[
				imageBorder && imageBorder !== 'none'
					? `border-style: ${ imageBorder };`
					: '',
				declare( 'border-color', attributes.productImageBorderColor ),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-card:hover .gslider-product-carousel-image`,
			declare( 'border-color', attributes.productImageBorderHoverColor )
		),
		rule(
			card,
			[
				getProductCardBackgroundNormalStyles(),
				border && border !== 'none' ? `border-style: ${ border };` : '',
				declare( 'border-color', attributes.productCardBorderColor ),
				declare(
					'box-shadow',
					attributes.productCardBoxShadowCssValue
				),
			].join( ' ' )
		),
		...cardColorRules,
		rule(
			`${ card }:hover`,
			[
				getProductCardBackgroundHoverStyles(),
				declare(
					'border-color',
					attributes.productCardBorderHoverColor
				),
				declare(
					'box-shadow',
					attributes.productCardBoxShadowHoverCssValue
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-terms, ${ wrapper } .gslider-product-carousel-terms a`,
			declare( 'color', attributes.termLabelColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-terms a:hover, ${ wrapper } .gslider-product-carousel-terms a:focus-visible`,
			declare( 'color', attributes.termLabelColorHover )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-description-text`,
			declare( 'color', attributes.productDescriptionColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-read-more`,
			declare( 'color', attributes.readMoreColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-read-more:hover, ${ wrapper } .gslider-product-carousel-read-more:focus-visible`,
			declare( 'color', attributes.readMoreColorHover )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-meta dd`,
			declare( 'color', attributes.productMetaColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-meta dt`,
			declare( 'color', attributes.productMetaLabelColor )
		),
		/* The parts of the buttons row without a colour of their own (the
		   View cart link, the "Added to cart" message and the quick view
		   outline button) take the colour of the card's small text, or else of
		   the product name, so they follow the card's colours. Cards only: the quick view dialog keeps
		   its own colours. */
		rule(
			`${ wrapper } .gslider-product-carousel-card .gslider-product-carousel-actions`,
			declare(
				'color',
				attributes.productMetaColor || attributes.productNameColor
			)
		),
		rule(
			`${ wrapper } .gslider-product-carousel-countdown`,
			declare( 'color', attributes.saleCountdownColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-countdown.is-boxed .gslider-product-carousel-countdown-part`,
			[
				declare( 'color', attributes.saleCountdownBoxTextColor ),
				declare( 'background-color', attributes.saleCountdownBoxColor ),
			].join( ' ' )
		),
		rule( nameLink, declare( 'color', attributes.productNameColor ) ),
		/* The dots of a shortened name take the colour of the name's element.
		   With `inherit` that is the theme's heading colour, as the link's. */
		rule(
			`${ wrapper } .gslider-product-carousel-name.is-clamped`,
			attributes.productNameColor === 'inherit'
				? ''
				: declare( 'color', attributes.productNameColor )
		),
		rule(
			`${ nameLink }:hover, ${ nameLink }:focus-visible`,
			declare( 'color', attributes.productNameColorHover )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price .price`,
			declare( 'color', attributes.productPriceColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price del`,
			declare( 'color', attributes.productRegularPriceColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price ins`,
			declare( 'color', attributes.productSalePriceColor )
		),
		rule(
			button,
			[
				declare( 'color', attributes.productButtonColor ),
				declare(
					'background-color',
					attributes.productButtonBackgroundColor
				),
				buttonBorder && buttonBorder !== 'none'
					? `border-style: ${ buttonBorder };`
					: '',
				declare( 'border-color', attributes.productButtonBorderColor ),
			].join( ' ' )
		),
		rule(
			`${ button }:hover, ${ button }:focus-visible`,
			[
				declare( 'color', attributes.productButtonColorHover ),
				declare(
					'background-color',
					attributes.productButtonBackgroundColorHover
				),
				declare(
					'border-color',
					attributes.productButtonBorderHoverColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock .stock`,
			declare( 'color', attributes.productStockColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock-bar`,
			declare( 'background-color', attributes.stockBarTrackColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock-bar-fill`,
			declare( 'background-color', attributes.stockBarColor )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-rating .star-rating span::before`,
			declare( 'color', attributes.ratingStarColor )
		),
		/* The compact rating is small text of the card, as the details are. */
		...( attributes.ratingStyle === 'compact'
			? [
					rule(
						`${ wrapper } .gslider-product-carousel-rating-star`,
						declare( 'color', attributes.ratingStarColor )
					),
					rule(
						`${ wrapper } .gslider-product-carousel-rating.is-compact`,
						declare( 'color', attributes.productMetaColor )
					),
			  ]
			: [] ),
		rule(
			`${ wrapper } .gslider-product-carousel-image .onsale`,
			[
				declare( 'color', attributes.saleBadgeColor ),
				declare(
					'background-color',
					attributes.saleBadgeBackgroundColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-badge.is-new`,
			[
				declare( 'color', attributes.newBadgeColor ),
				declare(
					'background-color',
					attributes.newBadgeBackgroundColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-badge.is-featured`,
			[
				declare( 'color', attributes.featuredBadgeColor ),
				declare(
					'background-color',
					attributes.featuredBadgeBackgroundColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-badge.is-best-seller`,
			[
				declare( 'color', attributes.bestSellerBadgeColor ),
				declare(
					'background-color',
					attributes.bestSellerBadgeBackgroundColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-badge.is-top-rated`,
			[
				declare( 'color', attributes.topRatedBadgeColor ),
				declare(
					'background-color',
					attributes.topRatedBadgeBackgroundColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-badge.is-custom`,
			[
				declare( 'color', attributes.customBadgeColor ),
				declare(
					'background-color',
					attributes.customBadgeBackgroundColor
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-out-of-stock`,
			[
				declare( 'color', attributes.outOfStockBadgeColor ),
				declare(
					'background-color',
					attributes.outOfStockBadgeBackgroundColor
				),
			].join( ' ' )
		),
		...( Object.keys( DEVICE_MEDIA ) as Device[] ).map( ( device ) =>
			buildHiddenPartsRule( attributes, device, wrapper )
		),
	]
		.filter( Boolean )
		.join( ' ' );
};

/**
 * Card rules for one device: shown parts, alignment, spacing, radius and type.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param wrapper    Wrapper selector.
 * @return CSS rules.
 */
export const buildCardDeviceStyles = (
	attributes: ProductCarouselAttributes,
	device: Device,
	wrapper: string
) => {
	/* Family, weight, style, transform and decoration are set once, on Desktop; sizes and spacing per device. */
	const isDesktop = device === 'Desktop';

	/** Start Spacing, Border & Radius */
	const productCardPaddingCssStyle = {
		Desktop: attributes.productCardPaddingDesktopCssStyle,
		Tablet: attributes.productCardPaddingTabletCssStyle,
		Mobile: attributes.productCardPaddingMobileCssStyle,
	}[ device ];
	const productCardBorderCssStyle = {
		Desktop: attributes.productCardBorderDesktopCssStyle,
		Tablet: attributes.productCardBorderTabletCssStyle,
		Mobile: attributes.productCardBorderMobileCssStyle,
	}[ device ];
	const productCardBorderRadiusCssStyle = {
		Desktop: attributes.productCardBorderRadiusDesktopCssStyle,
		Tablet: attributes.productCardBorderRadiusTabletCssStyle,
		Mobile: attributes.productCardBorderRadiusMobileCssStyle,
	}[ device ];
	const productImageBorderCssStyle = {
		Desktop: attributes.productImageBorderDesktopCssStyle,
		Tablet: attributes.productImageBorderTabletCssStyle,
		Mobile: attributes.productImageBorderMobileCssStyle,
	}[ device ];
	const productImageBorderRadiusCssStyle = {
		Desktop: attributes.productImageBorderRadiusDesktopCssStyle,
		Tablet: attributes.productImageBorderRadiusTabletCssStyle,
		Mobile: attributes.productImageBorderRadiusMobileCssStyle,
	}[ device ];
	const saleBadgeBorderRadiusCssStyle = {
		Desktop: attributes.saleBadgeBorderRadiusDesktopCssStyle,
		Tablet: attributes.saleBadgeBorderRadiusTabletCssStyle,
		Mobile: attributes.saleBadgeBorderRadiusMobileCssStyle,
	}[ device ];
	const productButtonPaddingCssStyle = {
		Desktop: attributes.productButtonPaddingDesktopCssStyle,
		Tablet: attributes.productButtonPaddingTabletCssStyle,
		Mobile: attributes.productButtonPaddingMobileCssStyle,
	}[ device ];
	const productButtonBorderCssStyle = {
		Desktop: attributes.productButtonBorderDesktopCssStyle,
		Tablet: attributes.productButtonBorderTabletCssStyle,
		Mobile: attributes.productButtonBorderMobileCssStyle,
	}[ device ];
	const productButtonBorderRadiusCssStyle = {
		Desktop: attributes.productButtonBorderRadiusDesktopCssStyle,
		Tablet: attributes.productButtonBorderRadiusTabletCssStyle,
		Mobile: attributes.productButtonBorderRadiusMobileCssStyle,
	}[ device ];
	/** End Spacing, Border & Radius */

	/** Start Typography */
	const productNameTypography = `
		${
			isDesktop && attributes.productNameFontFamily
				? `font-family: ${ attributes.productNameFontFamily };`
				: ''
		}
		${
			attributes.productNameFontSize?.[ device ] &&
			attributes.productNameFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.productNameFontSize[ device ] }${ attributes.productNameFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.productNameFontWeight
				? `font-weight: ${ attributes.productNameFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.productNameFontStyle
				? `font-style: ${ attributes.productNameFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.productNameTextTransform
				? `text-transform: ${ attributes.productNameTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.productNameTextDecoration
				? `text-decoration: ${ attributes.productNameTextDecoration };`
				: ''
		}
		${
			attributes.productNameLineHeight?.[ device ] &&
			attributes.productNameLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.productNameLineHeight[ device ] }${ attributes.productNameLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.productNameLetterSpacing?.[ device ] &&
			attributes.productNameLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.productNameLetterSpacing[ device ] }${ attributes.productNameLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.productNameWordSpacing?.[ device ] &&
			attributes.productNameWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.productNameWordSpacing[ device ] }${ attributes.productNameWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const termLabelTypography = `
		${
			isDesktop && attributes.termLabelFontFamily
				? `font-family: ${ attributes.termLabelFontFamily };`
				: ''
		}
		${
			attributes.termLabelFontSize?.[ device ] &&
			attributes.termLabelFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.termLabelFontSize[ device ] }${ attributes.termLabelFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.termLabelFontWeight
				? `font-weight: ${ attributes.termLabelFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.termLabelFontStyle
				? `font-style: ${ attributes.termLabelFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.termLabelTextTransform
				? `text-transform: ${ attributes.termLabelTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.termLabelTextDecoration
				? `text-decoration: ${ attributes.termLabelTextDecoration };`
				: ''
		}
		${
			attributes.termLabelLineHeight?.[ device ] &&
			attributes.termLabelLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.termLabelLineHeight[ device ] }${ attributes.termLabelLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.termLabelLetterSpacing?.[ device ] &&
			attributes.termLabelLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.termLabelLetterSpacing[ device ] }${ attributes.termLabelLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.termLabelWordSpacing?.[ device ] &&
			attributes.termLabelWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.termLabelWordSpacing[ device ] }${ attributes.termLabelWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const saleCountdownTypography = `
		${
			isDesktop && attributes.saleCountdownFontFamily
				? `font-family: ${ attributes.saleCountdownFontFamily };`
				: ''
		}
		${
			attributes.saleCountdownFontSize?.[ device ] &&
			attributes.saleCountdownFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.saleCountdownFontSize[ device ] }${ attributes.saleCountdownFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.saleCountdownFontWeight
				? `font-weight: ${ attributes.saleCountdownFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.saleCountdownFontStyle
				? `font-style: ${ attributes.saleCountdownFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.saleCountdownTextTransform
				? `text-transform: ${ attributes.saleCountdownTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.saleCountdownTextDecoration
				? `text-decoration: ${ attributes.saleCountdownTextDecoration };`
				: ''
		}
		${
			attributes.saleCountdownLineHeight?.[ device ] &&
			attributes.saleCountdownLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.saleCountdownLineHeight[ device ] }${ attributes.saleCountdownLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.saleCountdownLetterSpacing?.[ device ] &&
			attributes.saleCountdownLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.saleCountdownLetterSpacing[ device ] }${ attributes.saleCountdownLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.saleCountdownWordSpacing?.[ device ] &&
			attributes.saleCountdownWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.saleCountdownWordSpacing[ device ] }${ attributes.saleCountdownWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const productMetaTypography = `
		${
			isDesktop && attributes.productMetaFontFamily
				? `font-family: ${ attributes.productMetaFontFamily };`
				: ''
		}
		${
			attributes.productMetaFontSize?.[ device ] &&
			attributes.productMetaFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.productMetaFontSize[ device ] }${ attributes.productMetaFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.productMetaFontWeight
				? `font-weight: ${ attributes.productMetaFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.productMetaFontStyle
				? `font-style: ${ attributes.productMetaFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.productMetaTextTransform
				? `text-transform: ${ attributes.productMetaTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.productMetaTextDecoration
				? `text-decoration: ${ attributes.productMetaTextDecoration };`
				: ''
		}
		${
			attributes.productMetaLineHeight?.[ device ] &&
			attributes.productMetaLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.productMetaLineHeight[ device ] }${ attributes.productMetaLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.productMetaLetterSpacing?.[ device ] &&
			attributes.productMetaLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.productMetaLetterSpacing[ device ] }${ attributes.productMetaLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.productMetaWordSpacing?.[ device ] &&
			attributes.productMetaWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.productMetaWordSpacing[ device ] }${ attributes.productMetaWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const productDescriptionTypography = `
		${
			isDesktop && attributes.productDescriptionFontFamily
				? `font-family: ${ attributes.productDescriptionFontFamily };`
				: ''
		}
		${
			attributes.productDescriptionFontSize?.[ device ] &&
			attributes.productDescriptionFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.productDescriptionFontSize[ device ] }${ attributes.productDescriptionFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.productDescriptionFontWeight
				? `font-weight: ${ attributes.productDescriptionFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.productDescriptionFontStyle
				? `font-style: ${ attributes.productDescriptionFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.productDescriptionTextTransform
				? `text-transform: ${ attributes.productDescriptionTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.productDescriptionTextDecoration
				? `text-decoration: ${ attributes.productDescriptionTextDecoration };`
				: ''
		}
		${
			attributes.productDescriptionLineHeight?.[ device ] &&
			attributes.productDescriptionLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.productDescriptionLineHeight[ device ] }${ attributes.productDescriptionLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.productDescriptionLetterSpacing?.[ device ] &&
			attributes.productDescriptionLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.productDescriptionLetterSpacing[ device ] }${ attributes.productDescriptionLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.productDescriptionWordSpacing?.[ device ] &&
			attributes.productDescriptionWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.productDescriptionWordSpacing[ device ] }${ attributes.productDescriptionWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const readMoreTypography = `
		${
			isDesktop && attributes.readMoreFontFamily
				? `font-family: ${ attributes.readMoreFontFamily };`
				: ''
		}
		${
			attributes.readMoreFontSize?.[ device ] &&
			attributes.readMoreFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.readMoreFontSize[ device ] }${ attributes.readMoreFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.readMoreFontWeight
				? `font-weight: ${ attributes.readMoreFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.readMoreFontStyle
				? `font-style: ${ attributes.readMoreFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.readMoreTextTransform
				? `text-transform: ${ attributes.readMoreTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.readMoreTextDecoration
				? `text-decoration: ${ attributes.readMoreTextDecoration };`
				: ''
		}
		${
			attributes.readMoreLineHeight?.[ device ] &&
			attributes.readMoreLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.readMoreLineHeight[ device ] }${ attributes.readMoreLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.readMoreLetterSpacing?.[ device ] &&
			attributes.readMoreLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.readMoreLetterSpacing[ device ] }${ attributes.readMoreLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.readMoreWordSpacing?.[ device ] &&
			attributes.readMoreWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.readMoreWordSpacing[ device ] }${ attributes.readMoreWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const productPriceTypography = `
		${
			isDesktop && attributes.productPriceFontFamily
				? `font-family: ${ attributes.productPriceFontFamily };`
				: ''
		}
		${
			attributes.productPriceFontSize?.[ device ] &&
			attributes.productPriceFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.productPriceFontSize[ device ] }${ attributes.productPriceFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.productPriceFontWeight
				? `font-weight: ${ attributes.productPriceFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.productPriceFontStyle
				? `font-style: ${ attributes.productPriceFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.productPriceTextTransform
				? `text-transform: ${ attributes.productPriceTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.productPriceTextDecoration
				? `text-decoration: ${ attributes.productPriceTextDecoration };`
				: ''
		}
		${
			attributes.productPriceLineHeight?.[ device ] &&
			attributes.productPriceLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.productPriceLineHeight[ device ] }${ attributes.productPriceLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.productPriceLetterSpacing?.[ device ] &&
			attributes.productPriceLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.productPriceLetterSpacing[ device ] }${ attributes.productPriceLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.productPriceWordSpacing?.[ device ] &&
			attributes.productPriceWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.productPriceWordSpacing[ device ] }${ attributes.productPriceWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const saleBadgeTypography = `
		${
			isDesktop && attributes.saleBadgeFontFamily
				? `font-family: ${ attributes.saleBadgeFontFamily };`
				: ''
		}
		${
			attributes.saleBadgeFontSize?.[ device ] &&
			attributes.saleBadgeFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.saleBadgeFontSize[ device ] }${ attributes.saleBadgeFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.saleBadgeFontWeight
				? `font-weight: ${ attributes.saleBadgeFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.saleBadgeFontStyle
				? `font-style: ${ attributes.saleBadgeFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.saleBadgeTextTransform
				? `text-transform: ${ attributes.saleBadgeTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.saleBadgeTextDecoration
				? `text-decoration: ${ attributes.saleBadgeTextDecoration };`
				: ''
		}
		${
			attributes.saleBadgeLineHeight?.[ device ] &&
			attributes.saleBadgeLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.saleBadgeLineHeight[ device ] }${ attributes.saleBadgeLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.saleBadgeLetterSpacing?.[ device ] &&
			attributes.saleBadgeLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.saleBadgeLetterSpacing[ device ] }${ attributes.saleBadgeLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.saleBadgeWordSpacing?.[ device ] &&
			attributes.saleBadgeWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.saleBadgeWordSpacing[ device ] }${ attributes.saleBadgeWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const outOfStockBadgeTypography = `
		${
			isDesktop && attributes.outOfStockBadgeFontFamily
				? `font-family: ${ attributes.outOfStockBadgeFontFamily };`
				: ''
		}
		${
			attributes.outOfStockBadgeFontSize?.[ device ] &&
			attributes.outOfStockBadgeFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.outOfStockBadgeFontSize[ device ] }${ attributes.outOfStockBadgeFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.outOfStockBadgeFontWeight
				? `font-weight: ${ attributes.outOfStockBadgeFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.outOfStockBadgeFontStyle
				? `font-style: ${ attributes.outOfStockBadgeFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.outOfStockBadgeTextTransform
				? `text-transform: ${ attributes.outOfStockBadgeTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.outOfStockBadgeTextDecoration
				? `text-decoration: ${ attributes.outOfStockBadgeTextDecoration };`
				: ''
		}
		${
			attributes.outOfStockBadgeLineHeight?.[ device ] &&
			attributes.outOfStockBadgeLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.outOfStockBadgeLineHeight[ device ] }${ attributes.outOfStockBadgeLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.outOfStockBadgeLetterSpacing?.[ device ] &&
			attributes.outOfStockBadgeLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.outOfStockBadgeLetterSpacing[ device ] }${ attributes.outOfStockBadgeLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.outOfStockBadgeWordSpacing?.[ device ] &&
			attributes.outOfStockBadgeWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.outOfStockBadgeWordSpacing[ device ] }${ attributes.outOfStockBadgeWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const productStockTypography = `
		${
			isDesktop && attributes.productStockFontFamily
				? `font-family: ${ attributes.productStockFontFamily };`
				: ''
		}
		${
			attributes.productStockFontSize?.[ device ] &&
			attributes.productStockFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.productStockFontSize[ device ] }${ attributes.productStockFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.productStockFontWeight
				? `font-weight: ${ attributes.productStockFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.productStockFontStyle
				? `font-style: ${ attributes.productStockFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.productStockTextTransform
				? `text-transform: ${ attributes.productStockTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.productStockTextDecoration
				? `text-decoration: ${ attributes.productStockTextDecoration };`
				: ''
		}
		${
			attributes.productStockLineHeight?.[ device ] &&
			attributes.productStockLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.productStockLineHeight[ device ] }${ attributes.productStockLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.productStockLetterSpacing?.[ device ] &&
			attributes.productStockLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.productStockLetterSpacing[ device ] }${ attributes.productStockLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.productStockWordSpacing?.[ device ] &&
			attributes.productStockWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.productStockWordSpacing[ device ] }${ attributes.productStockWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	const productButtonTypography = `
		${
			isDesktop && attributes.productButtonFontFamily
				? `font-family: ${ attributes.productButtonFontFamily };`
				: ''
		}
		${
			attributes.productButtonFontSize?.[ device ] &&
			attributes.productButtonFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.productButtonFontSize[ device ] }${ attributes.productButtonFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.productButtonFontWeight
				? `font-weight: ${ attributes.productButtonFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.productButtonFontStyle
				? `font-style: ${ attributes.productButtonFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.productButtonTextTransform
				? `text-transform: ${ attributes.productButtonTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.productButtonTextDecoration
				? `text-decoration: ${ attributes.productButtonTextDecoration };`
				: ''
		}
		${
			attributes.productButtonLineHeight?.[ device ] &&
			attributes.productButtonLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.productButtonLineHeight[ device ] }${ attributes.productButtonLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.productButtonLetterSpacing?.[ device ] &&
			attributes.productButtonLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.productButtonLetterSpacing[ device ] }${ attributes.productButtonLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.productButtonWordSpacing?.[ device ] &&
			attributes.productButtonWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.productButtonWordSpacing[ device ] }${ attributes.productButtonWordSpacingUnits[ device ] };`
				: ''
		}
	`;
	/** End Typography */

	return [
		buildContentPositionStyles( attributes, device, wrapper ),
		/* Where the quantity is off, Market's button has room for its text
		   (style.scss reads these two). */
		attributes.addToCartStyle === 'icon' &&
		( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).some( ( each ) =>
			isShown( attributes, 'showQuantity', each )
		) &&
		( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).some(
			( each ) => ! isShown( attributes, 'showQuantity', each )
		)
			? rule(
					`${ wrapper } .gslider-product-carousel-actions`,
					isShown( attributes, 'showQuantity', device )
						? '--gslider-pc-lone-text: initial; --gslider-pc-lone-icon: initial;'
						: '--gslider-pc-lone-text: 14px; --gslider-pc-lone-icon: none;'
			  )
			: '',
		rule(
			`${ wrapper } .gslider-product-carousel-card`,
			[
				declare(
					'text-align',
					attributes.productTextAlign?.[ device ]
				),
				declare( 'padding', productCardPaddingCssStyle ),
				declare( 'border-width', productCardBorderCssStyle ),
				declare( 'border-radius', productCardBorderRadiusCssStyle ),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image`,
			[
				declare( 'border-width', productImageBorderCssStyle ),
				productImageBorderRadiusCssStyle
					? `border-radius: ${ productImageBorderRadiusCssStyle }; overflow: hidden;`
					: '',
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image img`,
			attributes.productImageHeight?.[ device ]
				? `height: ${ parseFloat(
						attributes.productImageHeight[ device ]
				  ) }px; object-fit: ${
						attributes.productImageFit === 'contain'
							? 'contain'
							: 'cover'
				  };`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-name`,
			productNameTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-terms`,
			termLabelTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-countdown`,
			saleCountdownTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-meta`,
			productMetaTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-name.is-clamped`,
			lineClamp(
				attributes.productNameLimitType,
				attributes.productNameLimit?.[ device ]
			)
		),
		rule(
			`${ wrapper } .gslider-product-carousel-description-text`,
			[
				productDescriptionTypography,
				lineClamp(
					attributes.productDescriptionLimitType,
					attributes.productDescriptionLimit?.[ device ]
				),
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-read-more`,
			readMoreTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-price .price`,
			productPriceTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-image .onsale`,
			[
				declare( 'border-radius', saleBadgeBorderRadiusCssStyle ),
				saleBadgeTypography,
			].join( ' ' )
		),
		rule(
			`${ wrapper } .gslider-product-carousel-out-of-stock`,
			outOfStockBadgeTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-rating .star-rating`,
			attributes.ratingStarSize?.[ device ]
				? `font-size: ${ attributes.ratingStarSize[ device ] }px;`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-rating-star`,
			attributes.ratingStyle === 'compact' &&
				attributes.ratingStarSize?.[ device ]
				? `font-size: ${ attributes.ratingStarSize[ device ] }px;`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock .stock`,
			productStockTypography
		),
		rule(
			`${ wrapper } .gslider-product-carousel-stock-bar`,
			attributes.stockBarHeight?.[ device ]
				? `height: ${ attributes.stockBarHeight[ device ] }px;`
				: ''
		),
		rule(
			`${ wrapper } .gslider-product-carousel-actions .button`,
			[
				productButtonTypography,
				declare( 'padding', productButtonPaddingCssStyle ),
				declare( 'border-width', productButtonBorderCssStyle ),
				declare( 'border-radius', productButtonBorderRadiusCssStyle ),
			].join( ' ' )
		),
	]
		.filter( Boolean )
		.join( ' ' );
};
