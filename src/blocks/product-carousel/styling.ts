/**
 * Product Carousel Block - Style Generation
 * Builds the block CSS for Desktop, Tablet and Mobile from its attributes.
 *
 * The wrapper rules (Advanced tab) follow News Ticker's `styling.js`. The
 * arrow and pagination rules come from the shared carousel style builders,
 * as in Post Carousel. The card rules come from `styling/buildCardStyles.js`.
 */

/* eslint-disable import/no-unresolved */
import {
	buildNavigationStyles,
	buildPaginationStyles,
} from '@Carousel/styling/buildNavPaginationStyles';
import verticalHeightProperty from '@Carousel/styling/verticalHeight';
import {
	buildCardStyles,
	buildCardDeviceStyles,
} from './styling/buildCardStyles';
import buildStartStyles from './styling/buildStartStyles';
import buildCardHoverStyles from '@Carousel/styling/buildCardHoverStyles';
import type { Device, ProductCarouselAttributes } from './types';

/** Default space between cards per device, as SwiperSettingsBuilder reads it. */
const DEFAULT_GAP = { Desktop: 20, Tablet: 20, Mobile: 0 };

/** Class of the block wrapper, as ProductCarouselRenderer prints it. */
const WRAPPER_CLASS = 'gslider-product-carousel-wrapper';

const DEVICES = {
	Tablet: '1024px',
	Mobile: '767px',
};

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
 * Get global background normal styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getGlobalBackgroundNormalStyles = (
	attributes: ProductCarouselAttributes,
	device: Device
) => {
	const bgType = attributes.globalNormalBackgroundType;
	const bgColor = attributes.globalNormalClassicColor;
	const bgGradient = attributes.globalNormalGradientColor;
	const customGradient = attributes.globalNormalCustomGradientInputValue;
	const customGradientEnabled = attributes.globalNormalCustomGradientSwitcher;

	const bgImageUrl = attributes.globalNormalBackgroundImageUrl?.[ device ];
	// A smaller screen without an image of its own shows this one.
	const largerImageUrl =
		( device === 'Mobile' &&
			attributes.globalNormalBackgroundImageUrl?.Tablet ) ||
		( device !== 'Desktop' &&
			attributes.globalNormalBackgroundImageUrl?.Desktop );
	const bgImagePosition =
		attributes.globalNormalBackgroundImagePosition?.[ device ];
	const bgAttachment =
		attributes.globalNormalBackgroundImageAttachment?.[ device ];
	const bgRepeat = attributes.globalNormalBackgroundImageRepeat?.[ device ];
	const bgSize = attributes.globalNormalBackgroundImageSize?.[ device ];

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

	// The `background` shorthand would remove that image.
	const colorProperty =
		! bgImageUrl && largerImageUrl ? 'background-color' : 'background';
	let styles: Record< string, string | undefined > = bgColor
		? { [ colorProperty ]: bgColor }
		: {};

	if ( bgImageUrl ) {
		styles = {
			...styles,
			'background-image': `url(${ bgImageUrl })`,
			'background-position': bgImagePosition
				? `${ bgImagePosition.x * 100 }% ${ bgImagePosition.y * 100 }%`
				: '50% 50%',
			'background-attachment': bgAttachment || undefined,
			'background-repeat': bgRepeat || undefined,
			'background-size': bgSize || undefined,
		};
	}

	return Object.entries( styles )
		.map( ( [ key, value ] ) => `${ key }: ${ value };` )
		.join( ' ' );
};

/**
 * Get global background hover styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getGlobalBackgroundHoverStyles = (
	attributes: ProductCarouselAttributes,
	device: Device
) => {
	const bgType = attributes.globalHoverBackgroundType;
	const bgColor = attributes.globalHoverClassicColor;
	const bgGradient = attributes.globalHoverGradientColor;
	const customGradient = attributes.globalHoverCustomGradientInputValue;
	const customGradientEnabled = attributes.globalHoverCustomGradientSwitcher;

	const bgImageUrl = attributes.globalHoverBackgroundImageUrl?.[ device ];
	const bgImagePosition =
		attributes.globalHoverBackgroundImagePosition?.[ device ];
	const bgAttachment =
		attributes.globalHoverBackgroundImageAttachment?.[ device ];
	const bgRepeat = attributes.globalHoverBackgroundImageRepeat?.[ device ];
	const bgSize = attributes.globalHoverBackgroundImageSize?.[ device ];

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

	let styles: Record< string, string | undefined > = bgColor
		? { background: bgColor }
		: {};

	if ( bgImageUrl ) {
		styles = {
			...styles,
			'background-image': `url(${ bgImageUrl })`,
			'background-position': bgImagePosition
				? `${ bgImagePosition.x * 100 }% ${ bgImagePosition.y * 100 }%`
				: '50% 50%',
			'background-attachment': bgAttachment || undefined,
			'background-repeat': bgRepeat || undefined,
			'background-size': bgSize || undefined,
		};
	}

	return Object.entries( styles )
		.map( ( [ key, value ] ) => `${ key }: ${ value };` )
		.join( ' ' );
};

/**
 * Wrapper rules that change per device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param wrapper    Wrapper selector.
 * @return CSS rules.
 */
const deviceRules = (
	attributes: ProductCarouselAttributes,
	device: Device,
	wrapper: string
) => {
	const globalMarginCssStyle = {
		Desktop: attributes.globalMarginDesktopCssStyle,
		Tablet: attributes.globalMarginTabletCssStyle,
		Mobile: attributes.globalMarginMobileCssStyle,
	}[ device ];
	const globalPaddingCssStyle = {
		Desktop: attributes.globalPaddingDesktopCssStyle,
		Tablet: attributes.globalPaddingTabletCssStyle,
		Mobile: attributes.globalPaddingMobileCssStyle,
	}[ device ];
	const globalBorderCssStyle = {
		Desktop: attributes.globalBorderDesktopCssStyle,
		Tablet: attributes.globalBorderTabletCssStyle,
		Mobile: attributes.globalBorderMobileCssStyle,
	}[ device ];
	const globalBorderRadiusCssStyle = {
		Desktop: attributes.globalBorderRadiusDesktopCssStyle,
		Tablet: attributes.globalBorderRadiusTabletCssStyle,
		Mobile: attributes.globalBorderRadiusMobileCssStyle,
	}[ device ];

	return `
        ${ wrapper } {
            ${ verticalHeightProperty( attributes, device ) }
            ${
				device === 'Desktop'
					? ''
					: getGlobalBackgroundNormalStyles( attributes, device )
			}
            ${ declare( 'margin', globalMarginCssStyle ) }
            ${ declare( 'padding', globalPaddingCssStyle ) }
            ${ declare( 'border-width', globalBorderCssStyle ) }
            ${ declare( 'border-radius', globalBorderRadiusCssStyle ) }
            ${ declare( 'z-index', attributes.globalZIndex?.[ device ] ) }
            --gslider-hover-room-x: ${ Math.min(
				8,
				Math.max(
					0,
					parseFloat(
						( attributes.carouselPerColumnGap?.[ device ] ??
							DEFAULT_GAP[ device ] ) as string
					) / 2 || 0
				)
			) }px;
        }
	`;
};

/**
 * Generate the block CSS.
 *
 * @param attributes Block attributes.
 * @return Minified CSS string.
 */
const generateProductCarouselStyle = (
	attributes: ProductCarouselAttributes
) => {
	const {
		blockId,
		globalBorder,
		globalBorderColor,
		globalBorderHoverColor,
		globalBoxShadowCssValue,
		globalBoxShadowHoverCssValue,
	} = attributes;
	const wrapper = `.${ blockId }.${ WRAPPER_CLASS }`;

	const css = `
        ${ wrapper } {
            --gslider-desktop-grid-columns: ${
				attributes.desktopGridColumns ?? 3
			};
            --gslider-desktop-grid-gap: ${ attributes.desktopGridGap ?? 24 }px;
            ${ getGlobalBackgroundNormalStyles( attributes, 'Desktop' ) }
            ${
				globalBorder && globalBorder !== 'none'
					? `border-style: ${ globalBorder };`
					: ''
			}
            ${ declare( 'border-color', globalBorderColor ) }
            ${ declare( 'box-shadow', globalBoxShadowCssValue ) }
        }
        ${ wrapper }:hover {
            ${ getGlobalBackgroundHoverStyles( attributes, 'Desktop' ) }
            ${ declare( 'border-color', globalBorderHoverColor ) }
            ${ declare( 'box-shadow', globalBoxShadowHoverCssValue ) }
        }
        ${ buildCardStyles( attributes, wrapper ) }
        ${ buildCardHoverStyles(
			attributes,
			`${ wrapper } .gslider-product-carousel-card`
		) }
        ${ deviceRules( attributes, 'Desktop', wrapper ) }
        ${ buildStartStyles( attributes, 'Desktop', wrapper ) }
        ${ buildCardDeviceStyles( attributes, 'Desktop', wrapper ) }
        ${ buildNavigationStyles( attributes, 'Desktop', WRAPPER_CLASS ) }
        ${ buildPaginationStyles( attributes, 'Desktop', WRAPPER_CLASS ) }
        ${ ( Object.entries( DEVICES ) as [ Device, string ][] )
			.map(
				( [ device, maxWidth ] ) =>
					`@media only screen and (max-width: ${ maxWidth }) { ${ deviceRules(
						attributes,
						device,
						wrapper
					) } ${ buildStartStyles(
						attributes,
						device,
						wrapper
					) } ${ buildCardDeviceStyles(
						attributes,
						device,
						wrapper
					) } ${ buildNavigationStyles(
						attributes,
						device,
						WRAPPER_CLASS
					) } ${ buildPaginationStyles(
						attributes,
						device,
						WRAPPER_CLASS
					) } }`
			)
			.join( '' ) }
	`;

	return css.replace( /\s+/g, ' ' ).trim();
};

export default generateProductCarouselStyle;
