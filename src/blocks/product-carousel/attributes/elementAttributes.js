/* eslint-disable import/no-unresolved */
import { DEFAULT_PRODUCT_ELEMENT_ORDER } from '../content-order';

/**
 * Card element attributes of the Product Carousel: which parts of the card
 * show on each device, the card layout, and the styles of the card, the
 * name, the price and the sale badge.
 *
 * Read by `styling.js` (styles) and by the PHP renderer (which parts print).
 * Colours left empty follow the theme; the sale badge has its own colours,
 * so its text meets 4.5:1 contrast (white on #b32d2e is 6.1:1).
 */
const elementAttributes = {
	/** Show / hide per device */
	showProductImage: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showProductName: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showProductPrice: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showSaleBadge: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showAddToCart: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showProductRating: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showStockLabel: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showStockBar: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showOutOfStockBadge: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	showCategoryLabel: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showTagLabel: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showProductDescription: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showProductSku: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showProductBrand: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showProductWeight: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showProductDimensions: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showCustomField: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showShareButton: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showQuantity: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showVariations: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showBuyNow: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showQuickView: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	showSaleCountdown: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},

	/**
	 * Image: a registered size, an aspect ratio with cover or contain (and a
	 * background behind contained images), a height, radius and border per
	 * device, and a placeholder for products without an image.
	 */
	productImageSize: { type: 'string', default: 'woocommerce_thumbnail' },
	productImageRatio: { type: 'string', default: 'original' },
	productImageFit: { type: 'string', default: 'cover' },
	productImageBackground: { type: 'string', default: '' },
	productImageHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productImageBorder: { type: 'string', default: 'none' },
	productImageBorderColorSwitcher: { type: 'string', default: 'normal' },
	productImageBorderColor: { type: 'string', default: '' },
	productImageBorderHoverColor: { type: 'string', default: '' },
	productImageBorderUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productImageBorderDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productImageBorderDesktopCssStyle: { type: 'string', default: '' },
	productImageBorderTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productImageBorderTabletCssStyle: { type: 'string', default: '' },
	productImageBorderMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productImageBorderMobileCssStyle: { type: 'string', default: '' },
	productImageBorderLink: { type: 'boolean', default: true },
	productImageBorderRadiusUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productImageBorderRadiusDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productImageBorderRadiusDesktopCssStyle: { type: 'string', default: '' },
	productImageBorderRadiusTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productImageBorderRadiusTabletCssStyle: { type: 'string', default: '' },
	productImageBorderRadiusMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productImageBorderRadiusMobileCssStyle: { type: 'string', default: '' },
	productImageBorderRadiusLink: { type: 'boolean', default: true },
	productPlaceholderId: { type: 'number', default: 0 },
	productPlaceholderUrl: { type: 'string', default: '' },

	/**
	 * Image hover effect (none, zoom in, zoom out, fade) and colour mode
	 * (normal, grayscale, grayscale until hover, colour until hover, tint).
	 */
	imageHoverZoom: { type: 'string', default: 'none' },
	/* The image opens the product image and its gallery in a lightbox. */
	imageLightbox: { type: 'boolean', default: false },
	/* Product custom field with a YouTube or Vimeo link or a media library
	   video (its ID or URL); a play button over the image loads it on click. */
	productVideoKey: { type: 'string', default: '' },
	imageColorMode: { type: 'string', default: 'normal' },
	imageTintColor: { type: 'string', default: 'rgba(0, 0, 0, 0.3)' },

	/** The first gallery image on hover and keyboard focus: none, fade, slide, zoom or flip */
	imageHoverEffect: { type: 'string', default: 'none' },

	/** Card: the block's own card, or the theme's shop card (WooCommerce's loop template) */
	cardSource: { type: 'string', default: 'gslider' },

	/** Card layout */
	equalHeight: { type: 'boolean', default: true },
	/** A click anywhere on the card opens the product; the button stays its own control */
	wholeCardLink: { type: 'boolean', default: false },

	/** Devices the whole block is hidden on, with CSS at the plugin breakpoints */
	hideOnDevice: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	productTextAlign: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/* The cards take these four background colours in turn; an empty one keeps
	   the card's own background. */
	cardColors: { type: 'boolean', default: false },
	cardColorOne: { type: 'string', default: '' },
	cardColorTwo: { type: 'string', default: '' },
	cardColorThree: { type: 'string', default: '' },
	cardColorFour: { type: 'string', default: '' },
	/* Where the name, price and button sit: below, above, left of, right of
	   or over the image. */
	contentPosition: {
		type: 'object',
		default: { Desktop: 'below', Tablet: 'below', Mobile: 'below' },
	},
	/* What the content sits on over the image: `caption`, a rounded panel, or
	   `fade`, the card colour fading into the photo. */
	contentOverStyle: { type: 'string', default: 'caption' },
	/* The buttons sit over the bottom of the image and show on hover and
	   keyboard focus (always on touch screens); content below the image only. */
	actionsOverImage: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	/* How the buttons over the image appear: `fade` in, or `slide` up from
	   the bottom of the image. */
	actionsOverImageMotion: { type: 'string', default: 'fade' },
	/* What the buttons over the image sit on: a `panel` in the card colour,
	   or `floating` on the photo itself, with a margin around them. */
	actionsOverImageStyle: { type: 'string', default: 'panel' },
	/* Full-width buttons, per device: in the card each part of the buttons
	   row takes a line across the card; over the image the buttons fill its
	   bottom edge as one bar. On phones by default, for the thumb. */
	actionsFullWidth: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: true },
	},
	/* Order of the parts of the card body (content-order.js). */
	cardElementOrder: {
		type: 'array',
		default: [ ...DEFAULT_PRODUCT_ELEMENT_ORDER ],
	},

	/** Card */
	productCardPaddingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productCardPaddingDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardPaddingDesktopCssStyle: { type: 'string', default: '' },
	productCardPaddingTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardPaddingTabletCssStyle: { type: 'string', default: '' },
	productCardPaddingMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardPaddingMobileCssStyle: { type: 'string', default: '' },
	productCardPaddingLink: { type: 'boolean', default: true },
	productCardNormalBackgroundType: { type: 'string', default: 'classic' },
	productCardNormalClassicColor: { type: 'string', default: '' },
	productCardNormalGradientColor: { type: 'string', default: '' },
	productCardNormalCustomGradientSwitcher: {
		type: 'boolean',
		default: false,
	},
	productCardNormalCustomGradientInputValue: { type: 'string', default: '' },
	productCardHoverBackgroundType: { type: 'string', default: 'classic' },
	productCardHoverClassicColor: { type: 'string', default: '' },
	productCardHoverGradientColor: { type: 'string', default: '' },
	productCardHoverCustomGradientSwitcher: { type: 'boolean', default: false },
	productCardHoverCustomGradientInputValue: { type: 'string', default: '' },
	productCardBorder: { type: 'string', default: 'none' },
	productCardBorderColorSwitcher: { type: 'string', default: 'normal' },
	productCardBorderColor: { type: 'string', default: '' },
	productCardBorderHoverColor: { type: 'string', default: '' },
	productCardBorderUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productCardBorderDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardBorderDesktopCssStyle: { type: 'string', default: '' },
	productCardBorderTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardBorderTabletCssStyle: { type: 'string', default: '' },
	productCardBorderMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardBorderMobileCssStyle: { type: 'string', default: '' },
	productCardBorderLink: { type: 'boolean', default: true },
	productCardBorderRadiusUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productCardBorderRadiusDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardBorderRadiusDesktopCssStyle: { type: 'string', default: '' },
	productCardBorderRadiusTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardBorderRadiusTabletCssStyle: { type: 'string', default: '' },
	productCardBorderRadiusMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productCardBorderRadiusMobileCssStyle: { type: 'string', default: '' },
	productCardBorderRadiusLink: { type: 'boolean', default: true },
	productCardBoxShadowValuesSwitcher: { type: 'string', default: 'normal' },
	productCardBoxShadowValues: { type: 'array', default: [] },
	productCardBoxShadowCssValue: { type: 'string', default: '' },
	productCardBoxShadowHoverValues: { type: 'array', default: [] },
	productCardBoxShadowHoverCssValue: { type: 'string', default: '' },

	/** Category and tag labels above the name */
	categoryLabelMax: {
		type: 'object',
		default: { Desktop: 2, Tablet: 2, Mobile: 2 },
	},
	tagLabelMax: {
		type: 'object',
		default: { Desktop: 2, Tablet: 2, Mobile: 2 },
	},
	termLabelLink: { type: 'boolean', default: true },
	termLabelFontFamily: { type: 'string', default: '' },
	termLabelFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	termLabelFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	termLabelFontWeight: { type: 'string', default: '' },
	termLabelFontStyle: { type: 'string', default: '' },
	termLabelTextTransform: { type: 'string', default: '' },
	termLabelTextDecoration: { type: 'string', default: '' },
	termLabelLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	termLabelLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	termLabelLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	termLabelLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	termLabelWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	termLabelWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	termLabelColorSwitcher: { type: 'string', default: 'normal' },
	termLabelColor: { type: 'string', default: '' },
	termLabelColorHover: { type: 'string', default: '' },

	/** Name: its tag, and a limit by lines (clamped), words or characters */
	productNameTag: { type: 'string', default: 'h3' },
	productNameLimitType: { type: 'string', default: 'lines' },
	productNameLimit: {
		type: 'object',
		default: { Desktop: 2, Tablet: 2, Mobile: 2 },
	},

	/** Name */
	productNameFontFamily: { type: 'string', default: '' },
	productNameFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productNameFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productNameFontWeight: { type: 'string', default: '' },
	productNameFontStyle: { type: 'string', default: '' },
	productNameTextTransform: { type: 'string', default: '' },
	productNameTextDecoration: { type: 'string', default: '' },
	productNameLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productNameLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productNameLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productNameLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productNameWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productNameWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productNameColorSwitcher: { type: 'string', default: 'normal' },
	productNameColor: { type: 'string', default: '' },
	productNameColorHover: { type: 'string', default: '' },

	/**
	 * Description under the name: the short description (or the start of the
	 * full one) or the full description, cut to words or characters on the
	 * server, or clamped to lines by the styles. "Read more" links the product.
	 */
	productDescriptionSource: { type: 'string', default: 'short' },
	productDescriptionLimitType: { type: 'string', default: 'words' },
	productDescriptionLimit: {
		type: 'object',
		default: { Desktop: 20, Tablet: 20, Mobile: 20 },
	},
	productDescriptionFontFamily: { type: 'string', default: '' },
	productDescriptionFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productDescriptionFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productDescriptionFontWeight: { type: 'string', default: '' },
	productDescriptionFontStyle: { type: 'string', default: '' },
	productDescriptionTextTransform: { type: 'string', default: '' },
	productDescriptionTextDecoration: { type: 'string', default: '' },
	productDescriptionLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productDescriptionLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productDescriptionLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productDescriptionLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productDescriptionWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productDescriptionWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productDescriptionColor: { type: 'string', default: '' },
	showReadMore: { type: 'boolean', default: false },
	readMoreText: { type: 'string', default: '' },
	readMoreFontFamily: { type: 'string', default: '' },
	readMoreFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	readMoreFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	readMoreFontWeight: { type: 'string', default: '' },
	readMoreFontStyle: { type: 'string', default: '' },
	readMoreTextTransform: { type: 'string', default: '' },
	readMoreTextDecoration: { type: 'string', default: '' },
	readMoreLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	readMoreLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	readMoreLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	readMoreLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	readMoreWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	readMoreWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	readMoreColorSwitcher: { type: 'string', default: 'normal' },
	readMoreColor: { type: 'string', default: '' },
	readMoreColorHover: { type: 'string', default: '' },

	/** Details under the price: an empty label keeps "SKU:", "Brand:" and so on */
	skuLabel: { type: 'string', default: '' },
	brandLabel: { type: 'string', default: '' },
	weightLabel: { type: 'string', default: '' },
	dimensionsLabel: { type: 'string', default: '' },
	/** One public custom field (no key that starts with "_"), with an optional label */
	customFieldKey: { type: 'string', default: '' },
	customFieldLabel: { type: 'string', default: '' },
	/* `inline`: "Label: value"; `table`: rows with the value at the end. */
	productMetaStyle: { type: 'string', default: 'inline' },
	productMetaFontFamily: { type: 'string', default: '' },
	productMetaFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productMetaFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productMetaFontWeight: { type: 'string', default: '' },
	productMetaFontStyle: { type: 'string', default: '' },
	productMetaTextTransform: { type: 'string', default: '' },
	productMetaTextDecoration: { type: 'string', default: '' },
	productMetaLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productMetaLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productMetaLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productMetaLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productMetaWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productMetaWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productMetaColor: { type: 'string', default: '' },
	productMetaLabelColor: { type: 'string', default: '' },

	/** Share: the browser's share sheet or a copied link, and plain network links */
	shareButtonText: { type: 'string', default: '' },
	shareNetworks: { type: 'array', default: [] },

	/** Sale countdown: inline text or boxed days, hours, minutes and seconds */
	saleCountdownStyle: { type: 'string', default: 'inline' },
	saleCountdownFontFamily: { type: 'string', default: '' },
	saleCountdownFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleCountdownFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleCountdownFontWeight: { type: 'string', default: '' },
	saleCountdownFontStyle: { type: 'string', default: '' },
	saleCountdownTextTransform: { type: 'string', default: '' },
	saleCountdownTextDecoration: { type: 'string', default: '' },
	saleCountdownLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleCountdownLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleCountdownLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleCountdownLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleCountdownWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleCountdownWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleCountdownColor: { type: 'string', default: '' },
	saleCountdownBoxColor: { type: 'string', default: '' },
	/* Empty keeps the countdown's colour in the boxes. */
	saleCountdownBoxTextColor: { type: 'string', default: '' },

	/** "Buy now": adds and opens the checkout; empty keeps "Buy now" */
	buyNowText: { type: 'string', default: '' },
	quickViewText: { type: 'string', default: '' },
	/* `text`: a button with the add to cart button; `icon`: a round button
	   in the top corner of the image. */
	quickViewStyle: { type: 'string', default: 'text' },

	/** Price */
	productPriceFontFamily: { type: 'string', default: '' },
	productPriceFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productPriceFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productPriceFontWeight: { type: 'string', default: '' },
	productPriceFontStyle: { type: 'string', default: '' },
	productPriceTextTransform: { type: 'string', default: '' },
	productPriceTextDecoration: { type: 'string', default: '' },
	productPriceLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productPriceLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productPriceLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productPriceLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productPriceWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productPriceWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productPriceColor: { type: 'string', default: '' },
	productRegularPriceColor: { type: 'string', default: '' },
	/* The price now, on sale; empty keeps the price colour. */
	productSalePriceColor: { type: 'string', default: '' },
	/* The price now comes before the crossed-out price. */
	salePriceFirst: { type: 'boolean', default: false },
	/* The price at the end of the name's line. */
	priceBesideName: { type: 'boolean', default: false },
	/* The price before the buttons, on their line. */
	priceBesideButton: { type: 'boolean', default: false },

	/** Add to cart button: WooCommerce's loop button. An empty text keeps WooCommerce's. */
	addToCartText: { type: 'string', default: '' },
	/* `text`, or `icon`: a small button with a plus, or an arrow when the
	   button opens the product. */
	addToCartStyle: { type: 'string', default: 'text' },
	productButtonFontFamily: { type: 'string', default: '' },
	productButtonFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productButtonFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonFontWeight: { type: 'string', default: '' },
	productButtonFontStyle: { type: 'string', default: '' },
	productButtonTextTransform: { type: 'string', default: '' },
	productButtonTextDecoration: { type: 'string', default: '' },
	productButtonLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productButtonLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productButtonLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productButtonWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonColorSwitcher: { type: 'string', default: 'normal' },
	productButtonColor: { type: 'string', default: '' },
	productButtonColorHover: { type: 'string', default: '' },
	productButtonBackgroundColorSwitcher: { type: 'string', default: 'normal' },
	productButtonBackgroundColor: { type: 'string', default: '' },
	productButtonBackgroundColorHover: { type: 'string', default: '' },
	productButtonPaddingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonPaddingDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonPaddingDesktopCssStyle: { type: 'string', default: '' },
	productButtonPaddingTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonPaddingTabletCssStyle: { type: 'string', default: '' },
	productButtonPaddingMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonPaddingMobileCssStyle: { type: 'string', default: '' },
	productButtonPaddingLink: { type: 'boolean', default: true },
	productButtonBorder: { type: 'string', default: 'none' },
	productButtonBorderColorSwitcher: { type: 'string', default: 'normal' },
	productButtonBorderColor: { type: 'string', default: '' },
	productButtonBorderHoverColor: { type: 'string', default: '' },
	productButtonBorderUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonBorderDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonBorderDesktopCssStyle: { type: 'string', default: '' },
	productButtonBorderTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonBorderTabletCssStyle: { type: 'string', default: '' },
	productButtonBorderMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonBorderMobileCssStyle: { type: 'string', default: '' },
	productButtonBorderLink: { type: 'boolean', default: true },
	productButtonBorderRadiusUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productButtonBorderRadiusDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonBorderRadiusDesktopCssStyle: { type: 'string', default: '' },
	productButtonBorderRadiusTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonBorderRadiusTabletCssStyle: { type: 'string', default: '' },
	productButtonBorderRadiusMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	productButtonBorderRadiusMobileCssStyle: { type: 'string', default: '' },
	productButtonBorderRadiusLink: { type: 'boolean', default: true },

	/** Rating: WooCommerce's stars, shown when the store has ratings on */
	showReviewCount: { type: 'boolean', default: false },
	showEmptyRating: { type: 'boolean', default: false },
	/* On hover and keyboard focus the rating takes the place of the price;
	   products without a rating keep their price. */
	swapPriceWithRating: { type: 'boolean', default: false },
	/* `stars`: WooCommerce's five stars; `compact`: one star and the number. */
	ratingStyle: { type: 'string', default: 'stars' },
	/* The rating shares the line of the category and tag labels. */
	ratingBesideLabels: { type: 'boolean', default: false },
	ratingStarColor: { type: 'string', default: '' },
	ratingStarSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},

	/** Stock: WooCommerce's stock text and a sold / left bar */
	productStockFontFamily: { type: 'string', default: '' },
	productStockFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productStockFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productStockFontWeight: { type: 'string', default: '' },
	productStockFontStyle: { type: 'string', default: '' },
	productStockTextTransform: { type: 'string', default: '' },
	productStockTextDecoration: { type: 'string', default: '' },
	productStockLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productStockLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productStockLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productStockLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productStockWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	productStockWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	productStockColor: { type: 'string', default: '' },
	stockBarColor: { type: 'string', default: '#b32d2e' },
	stockBarTrackColor: { type: 'string', default: '#dcdcde' },
	stockBarHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},

	/** Sale badge: "Sale!", the discount ("-25%") or both */
	saleBadgeContent: { type: 'string', default: 'text' },
	/** Empty keeps "Sale!"; position and shape empty keep the theme's badge. */
	saleBadgeText: { type: 'string', default: '' },
	saleBadgePosition: { type: 'string', default: '' },
	saleBadgeShape: { type: 'string', default: '' },
	saleBadgeFontFamily: { type: 'string', default: '' },
	saleBadgeFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleBadgeFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleBadgeFontWeight: { type: 'string', default: '' },
	saleBadgeFontStyle: { type: 'string', default: '' },
	saleBadgeTextTransform: { type: 'string', default: '' },
	saleBadgeTextDecoration: { type: 'string', default: '' },
	saleBadgeLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleBadgeLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleBadgeLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleBadgeLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleBadgeWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	saleBadgeWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleBadgeColor: { type: 'string', default: '#ffffff' },
	saleBadgeBackgroundColor: { type: 'string', default: '#b32d2e' },
	saleBadgeBorderRadiusUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	saleBadgeBorderRadiusDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	saleBadgeBorderRadiusDesktopCssStyle: { type: 'string', default: '' },
	saleBadgeBorderRadiusTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	saleBadgeBorderRadiusTabletCssStyle: { type: 'string', default: '' },
	saleBadgeBorderRadiusMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	saleBadgeBorderRadiusMobileCssStyle: { type: 'string', default: '' },
	saleBadgeBorderRadiusLink: { type: 'boolean', default: true },

	/** Out-of-stock badge: shown instead of the sale badge on sold-out products */
	outOfStockBadgeText: { type: 'string', default: '' },
	outOfStockBadgePosition: { type: 'string', default: 'top-left' },
	dimOutOfStockImage: { type: 'boolean', default: false },
	outOfStockBadgeFontFamily: { type: 'string', default: '' },
	outOfStockBadgeFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	outOfStockBadgeFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	outOfStockBadgeFontWeight: { type: 'string', default: '' },
	outOfStockBadgeFontStyle: { type: 'string', default: '' },
	outOfStockBadgeTextTransform: { type: 'string', default: '' },
	outOfStockBadgeTextDecoration: { type: 'string', default: '' },
	outOfStockBadgeLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	outOfStockBadgeLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	outOfStockBadgeLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	outOfStockBadgeLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	outOfStockBadgeWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	outOfStockBadgeWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	outOfStockBadgeColor: { type: 'string', default: '#ffffff' },
	outOfStockBadgeBackgroundColor: { type: 'string', default: '#1e1e1e' },

	/**
	 * More badges, off by default: New (published in the last N days),
	 * Featured, Best seller (top N by sales), Top rated (average rating at or
	 * above a minimum) and a custom text on chosen categories or tags.
	 */
	showNewBadge: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	newBadgeText: { type: 'string', default: '' },
	newBadgePosition: { type: 'string', default: 'top-right' },
	newBadgeColor: { type: 'string', default: '#ffffff' },
	newBadgeBackgroundColor: { type: 'string', default: '#00703c' },
	showFeaturedBadge: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	featuredBadgeText: { type: 'string', default: '' },
	featuredBadgePosition: { type: 'string', default: 'top-right' },
	featuredBadgeColor: { type: 'string', default: '#ffffff' },
	featuredBadgeBackgroundColor: { type: 'string', default: '#5b2a86' },
	showBestSellerBadge: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	bestSellerBadgeText: { type: 'string', default: '' },
	bestSellerBadgePosition: { type: 'string', default: 'top-right' },
	bestSellerBadgeColor: { type: 'string', default: '#ffffff' },
	bestSellerBadgeBackgroundColor: { type: 'string', default: '#a04000' },
	showTopRatedBadge: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	topRatedBadgeText: { type: 'string', default: '' },
	topRatedBadgePosition: { type: 'string', default: 'top-right' },
	topRatedBadgeColor: { type: 'string', default: '#ffffff' },
	topRatedBadgeBackgroundColor: { type: 'string', default: '#005a9c' },
	showCustomBadge: {
		type: 'object',
		default: { Desktop: false, Tablet: false, Mobile: false },
	},
	customBadgeText: { type: 'string', default: '' },
	customBadgePosition: { type: 'string', default: 'top-right' },
	customBadgeColor: { type: 'string', default: '#ffffff' },
	customBadgeBackgroundColor: { type: 'string', default: '#1e1e1e' },
	newBadgeDays: {
		type: 'object',
		default: { Desktop: 30, Tablet: 30, Mobile: 30 },
	},
	bestSellerBadgeCount: {
		type: 'object',
		default: { Desktop: 10, Tablet: 10, Mobile: 10 },
	},
	topRatedBadgeMin: {
		type: 'object',
		default: { Desktop: 4, Tablet: 4, Mobile: 4 },
	},
	customBadgeCategories: { type: 'array', default: [] },
	customBadgeTags: { type: 'array', default: [] },
};

export default elementAttributes;
