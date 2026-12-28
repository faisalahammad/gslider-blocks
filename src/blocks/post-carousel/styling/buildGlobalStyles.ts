/**
 * Global wrapper and content-wrapper CSS builders for the Post Carousel block.
 */

import verticalHeightProperty from '@Carousel/styling/verticalHeight';
import slideLayout from '../slideLayout';
import type { Device, PostCarouselAttributes } from '../types';

/**
 * Get global background normal styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getGlobalBackgroundNormalStyles = (
	attributes: PostCarouselAttributes,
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
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const bgType = attributes.globalHoverBackgroundType;
	const bgColor = attributes.globalHoverClassicColor;
	const bgGradient = attributes.globalHoverGradientColor;
	const customGradient = attributes.globalHoverCustomGradientInputValue;
	const customGradientEnabled = attributes.globalHoverCustomGradientSwitcher;

	const bgImageUrl = attributes.globalHoverBackgroundImageUrl?.[ device ];
	// A smaller screen without an image of its own shows this one.
	const largerImageUrl =
		( device === 'Mobile' &&
			attributes.globalHoverBackgroundImageUrl?.Tablet ) ||
		( device !== 'Desktop' &&
			attributes.globalHoverBackgroundImageUrl?.Desktop );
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
 * Build desktop wrapper, wrapper:hover, and .swiper-slide CSS rules.
 *
 * @param attributes Block attributes.
 * @return Desktop CSS string.
 */
export const buildGlobalDesktop = ( attributes: PostCarouselAttributes ) => {
	const {
		blockId,
		globalMarginDesktopCssStyle,
		globalPaddingDesktopCssStyle,
		globalBorder,
		globalBorderDesktopCssStyle,
		globalBorderRadiusDesktopCssStyle,
		globalBorderColor,
		globalBorderHoverColor,
		globalBoxShadowCssValue,
		globalBoxShadowHoverCssValue,
		globalZIndex,
	} = attributes;

	const bgNormal = getGlobalBackgroundNormalStyles( attributes, 'Desktop' );
	const bgHover = getGlobalBackgroundHoverStyles( attributes, 'Desktop' );

	const isEqualHeight = attributes.equalHeight ?? true;

	return `
        .${ blockId }.gslider-post-carousel-wrapper {
            --gslider-autoplay-progress-color: ${
				attributes.autoplayProgressColor || '#007cba'
			};
            --gslider-autoplay-progress-height: ${
				attributes.autoplayProgressHeight || 4
			}px;
            --gslider-desktop-grid-columns: ${
				attributes.desktopGridColumns ?? 3
			};
            --gslider-desktop-grid-gap: ${ attributes.desktopGridGap ?? 24 }px;
            ${ verticalHeightProperty(
				attributes,
				'Desktop',
				slideLayout( attributes )
			) }
            ${ bgNormal }
            ${
				globalMarginDesktopCssStyle
					? `margin: ${ globalMarginDesktopCssStyle };`
					: ''
			}
            ${
				globalPaddingDesktopCssStyle
					? `padding: ${ globalPaddingDesktopCssStyle };`
					: ''
			}
            ${ globalBorder ? `border: ${ globalBorder };` : '' }
            ${
				globalBorderDesktopCssStyle
					? `border-width: ${ globalBorderDesktopCssStyle };`
					: ''
			}
            ${
				globalBorderRadiusDesktopCssStyle
					? `border-radius: ${ globalBorderRadiusDesktopCssStyle } !important;`
					: ''
			}
            ${
				globalBorderColor ? `border-color: ${ globalBorderColor };` : ''
			}
            ${
				globalBoxShadowCssValue
					? `box-shadow: ${ globalBoxShadowCssValue } !important;`
					: ''
			}
            ${
				globalZIndex.Desktop
					? `z-index: ${ globalZIndex.Desktop };`
					: ''
			}
            box-sizing: border-box;
            position: relative;
            transition: all .3s ease-in-out;
        }
        .${ blockId }.gslider-post-carousel-wrapper:hover {
            ${ bgHover }
            ${
				globalBorderHoverColor
					? `border-color: ${ globalBorderHoverColor };`
					: ''
			}
            ${
				globalBoxShadowHoverCssValue
					? `box-shadow: ${ globalBoxShadowHoverCssValue } !important;`
					: ''
			}
        }

        .${ blockId } .swiper-slide {
            display: flex;
            align-items: ${ isEqualHeight ? 'stretch' : 'center' };
            justify-content: center;
            ${ isEqualHeight ? 'height: auto;' : '' }
        }
	`;
};

/**
 * Build responsive wrapper CSS rules for Tablet or Mobile breakpoints.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint ('Tablet' or 'Mobile').
 * @return Responsive CSS string.
 */
export const buildGlobalResponsive = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const { blockId, globalZIndex } = attributes;
	const margin = {
		Desktop: attributes.globalMarginDesktopCssStyle,
		Tablet: attributes.globalMarginTabletCssStyle,
		Mobile: attributes.globalMarginMobileCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.globalPaddingDesktopCssStyle,
		Tablet: attributes.globalPaddingTabletCssStyle,
		Mobile: attributes.globalPaddingMobileCssStyle,
	}[ device ];
	const borderWidth = {
		Desktop: attributes.globalBorderDesktopCssStyle,
		Tablet: attributes.globalBorderTabletCssStyle,
		Mobile: attributes.globalBorderMobileCssStyle,
	}[ device ];
	const borderRadius = {
		Desktop: attributes.globalBorderRadiusDesktopCssStyle,
		Tablet: attributes.globalBorderRadiusTabletCssStyle,
		Mobile: attributes.globalBorderRadiusMobileCssStyle,
	}[ device ];

	const bgNormal = getGlobalBackgroundNormalStyles( attributes, device );
	const bgHover = getGlobalBackgroundHoverStyles( attributes, device );

	return `
        .${ blockId }.gslider-post-carousel-wrapper {
            ${ bgNormal }
            ${ verticalHeightProperty(
				attributes,
				device,
				slideLayout( attributes )
			) }
            ${ margin ? `margin: ${ margin };` : '' }
            ${ padding ? `padding: ${ padding };` : '' }
            ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
            ${ borderRadius ? `border-radius: ${ borderRadius };` : '' }
            ${
				globalZIndex[ device ]
					? `z-index: ${ globalZIndex[ device ] };`
					: ''
			}
        }
        .${ blockId }.gslider-post-carousel-wrapper:hover {
            ${ bgHover }
        }
	`;
};

/**
 * Build .gslider-post-carousel-content-wrapper CSS rules for any breakpoint.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildContentWrapperStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		layoutHeight,
		layoutHeightUnits,
		verticalAlign,
		equalHeight,
	} = attributes;
	const isEqualHeight = equalHeight ?? true;
	const hasLayoutHeight = Boolean( layoutHeight?.[ device ] );

	return `
        .${ blockId }.gslider-post-carousel-wrapper .gslider-post-carousel-content-wrapper {
            ${
				hasLayoutHeight
					? `height: ${ layoutHeight[ device ] }${ layoutHeightUnits[ device ] };`
					: ''
			}
            display: flex;
            align-items: ${ isEqualHeight ? 'stretch' : 'center' };
            justify-content: ${
				isEqualHeight
					? 'flex-start'
					: verticalAlign?.[ device ] || 'center'
			};
            ${ isEqualHeight ? 'width: 100%;' : '' }
            ${ isEqualHeight && ! hasLayoutHeight ? 'height: 100%;' : '' }
            ${ device === 'Desktop' ? 'transition: all .3s ease-in-out;' : '' }
        }
	`;
};
