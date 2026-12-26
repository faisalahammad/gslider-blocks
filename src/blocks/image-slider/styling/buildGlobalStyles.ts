/**
 * Image Slider Block - rules of the wrapper and of its slides
 */

import { hasBlockOverlay, imageOverlayColorOn } from '../imageOverlay';
import { preInitDeclarations } from './helpers';
import type { Device, ImageSliderAttributes, Styles } from '../types';

/**
 * Get global background normal styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS properties and their values.
 */
const getGlobalBackgroundNormalStyles = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const {
		globalNormalBackgroundType,
		globalNormalClassicColor,
		globalNormalGradientColor,
		globalNormalCustomGradientSwitcher,
		globalNormalCustomGradientInputValue,
		globalNormalBackgroundImageUrl,
		globalNormalBackgroundImagePosition,
		globalNormalBackgroundImageAttachment,
		globalNormalBackgroundImageRepeat,
		globalNormalBackgroundImageSize,
	} = attributes;

	const bgType = globalNormalBackgroundType;
	const bgColor = globalNormalClassicColor;
	const bgGradient = globalNormalGradientColor;
	const customGradient = globalNormalCustomGradientInputValue;
	const customGradientEnabled = globalNormalCustomGradientSwitcher;

	const bgImageUrl = globalNormalBackgroundImageUrl?.[ device ];
	// A smaller screen without an image of its own shows this one.
	const largerImageUrl =
		( device === 'Mobile' && globalNormalBackgroundImageUrl?.Tablet ) ||
		( device !== 'Desktop' && globalNormalBackgroundImageUrl?.Desktop );
	const bgImagePosition = globalNormalBackgroundImagePosition?.[ device ];
	const bgAttachment = globalNormalBackgroundImageAttachment?.[ device ];
	const bgRepeat = globalNormalBackgroundImageRepeat?.[ device ];
	const bgSize = globalNormalBackgroundImageSize?.[ device ];

	if ( bgType === 'gradient' ) {
		if ( customGradientEnabled && customGradient ) {
			return { background: customGradient };
		} else if ( bgGradient ) {
			return { background: bgGradient };
		} else if ( bgColor ) {
			return { background: bgColor };
		}
		return {};
	}

	// The `background` shorthand would remove that image.
	const colorProperty =
		! bgImageUrl && largerImageUrl ? 'background-color' : 'background';
	let styles: Styles = bgColor ? { [ colorProperty ]: bgColor } : {};

	if ( bgType !== 'gradient' && bgImageUrl ) {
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

	return styles;
};

/**
 * Get global background hover styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS properties and their values.
 */
const getGlobalBackgroundHoverStyles = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const {
		globalHoverBackgroundType,
		globalHoverClassicColor,
		globalHoverGradientColor,
		globalHoverCustomGradientSwitcher,
		globalHoverCustomGradientInputValue,
		globalHoverBackgroundImageUrl,
		globalHoverBackgroundImagePosition,
		globalHoverBackgroundImageAttachment,
		globalHoverBackgroundImageRepeat,
		globalHoverBackgroundImageSize,
	} = attributes;

	const bgType = globalHoverBackgroundType;
	const bgColor = globalHoverClassicColor;
	const bgGradient = globalHoverGradientColor;
	const customGradient = globalHoverCustomGradientInputValue;
	const customGradientEnabled = globalHoverCustomGradientSwitcher;

	const bgImageUrl = globalHoverBackgroundImageUrl?.[ device ];
	// A smaller screen without an image of its own shows this one.
	const largerImageUrl =
		( device === 'Mobile' && globalHoverBackgroundImageUrl?.Tablet ) ||
		( device !== 'Desktop' && globalHoverBackgroundImageUrl?.Desktop );
	const bgImagePosition = globalHoverBackgroundImagePosition?.[ device ];
	const bgAttachment = globalHoverBackgroundImageAttachment?.[ device ];
	const bgRepeat = globalHoverBackgroundImageRepeat?.[ device ];
	const bgSize = globalHoverBackgroundImageSize?.[ device ];

	if ( bgType === 'gradient' ) {
		if ( customGradientEnabled && customGradient ) {
			return { background: customGradient };
		} else if ( bgGradient ) {
			return { background: bgGradient };
		} else if ( bgColor ) {
			return { background: bgColor };
		}
		return {};
	}

	// The `background` shorthand would remove that image.
	const colorProperty =
		! bgImageUrl && largerImageUrl ? 'background-color' : 'background';
	let styles: Styles = bgColor ? { [ colorProperty ]: bgColor } : {};

	if ( bgType !== 'gradient' && bgImageUrl ) {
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

	return styles;
};

/**
 * Convert object to string
 *
 * @param styleObj CSS properties and their values.
 * @return Declarations.
 */
const globalBackgroundStyleObjectToString = ( styleObj: Styles ) =>
	Object.entries( styleObj )
		.map( ( [ key, value ] ) => `${ key }: ${ value };` )
		.join( ' ' );

/**
 * The color of the block over the images. See
 * src/carousel/styles/_image-overlay.scss.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declaration, or an empty string without an overlay.
 */
const overlayDeclaration = (
	attributes: ImageSliderAttributes,
	device: Device
) =>
	hasBlockOverlay( attributes )
		? `--gslider-image-overlay: ${ imageOverlayColorOn(
				attributes,
				device
		  ) };`
		: '';

/**
 * The rules of the wrapper and of its slides.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildGlobalDesktop = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		globalMarginDesktopCssStyle,
		globalPaddingDesktopCssStyle,
		globalZIndex,
		globalBorder,
		globalBorderColor,
		globalBorderHoverColor,
		globalBorderDesktopCssStyle,
		globalBorderRadiusDesktopCssStyle,
		globalBoxShadowCssValue,
		globalBoxShadowHoverCssValue,
	} = attributes;

	const globalDesktopBackgroundNormalStyles =
		globalBackgroundStyleObjectToString(
			getGlobalBackgroundNormalStyles( attributes, 'Desktop' )
		);
	const globalDesktopBackgroundHoverStyles =
		globalBackgroundStyleObjectToString(
			getGlobalBackgroundHoverStyles( attributes, 'Desktop' )
		);

	return `
        .${ blockId }.gslider-image-slider-wrapper {
            ${ globalDesktopBackgroundNormalStyles }${ preInitDeclarations(
				attributes,
				'Desktop'
			) }${ overlayDeclaration( attributes, 'Desktop' ) }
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
            transition: background-color .3s ease-in-out, border-color .3s ease-in-out, box-shadow .3s ease-in-out;
        }
        .${ blockId }.gslider-image-slider-wrapper:hover {
            ${ globalDesktopBackgroundHoverStyles }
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
            align-items: center;
            justify-content: center;
        }
	`;
};

/**
 * The rules of the wrapper on a tablet.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildGlobalTablet = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		globalMarginTabletCssStyle,
		globalPaddingTabletCssStyle,
		globalZIndex,
		globalBorderTabletCssStyle,
		globalBorderRadiusTabletCssStyle,
	} = attributes;

	const globalTabletBackgroundNormalStyles =
		globalBackgroundStyleObjectToString(
			getGlobalBackgroundNormalStyles( attributes, 'Tablet' )
		);
	const globalTabletBackgroundHoverStyles =
		globalBackgroundStyleObjectToString(
			getGlobalBackgroundHoverStyles( attributes, 'Tablet' )
		);

	return `
            .${ blockId }.gslider-image-slider-wrapper {
                ${ globalTabletBackgroundNormalStyles }${ preInitDeclarations(
					attributes,
					'Tablet'
				) }${ overlayDeclaration( attributes, 'Tablet' ) }
                ${
					globalMarginTabletCssStyle
						? `margin: ${ globalMarginTabletCssStyle };`
						: ''
				} 
                ${
					globalPaddingTabletCssStyle
						? `padding: ${ globalPaddingTabletCssStyle };`
						: ''
				}
                ${
					globalBorderTabletCssStyle
						? `border-width: ${ globalBorderTabletCssStyle };`
						: ''
				}  
                ${
					globalBorderRadiusTabletCssStyle
						? `border-radius: ${ globalBorderRadiusTabletCssStyle } !important;`
						: ''
				}
                ${
					globalZIndex.Tablet
						? `z-index: ${ globalZIndex.Tablet };`
						: ''
				}
            }
            .${ blockId }.gslider-image-slider-wrapper:hover { 
                ${ globalTabletBackgroundHoverStyles }
            }
	`;
};

/**
 * The rules of the wrapper on a phone.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildGlobalMobile = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		globalMarginMobileCssStyle,
		globalPaddingMobileCssStyle,
		globalZIndex,
		globalBorderMobileCssStyle,
		globalBorderRadiusMobileCssStyle,
	} = attributes;

	const globalMobileBackgroundNormalStyles =
		globalBackgroundStyleObjectToString(
			getGlobalBackgroundNormalStyles( attributes, 'Mobile' )
		);
	const globalMobileBackgroundHoverStyles =
		globalBackgroundStyleObjectToString(
			getGlobalBackgroundHoverStyles( attributes, 'Mobile' )
		);

	return `
            .${ blockId }.gslider-image-slider-wrapper {
                ${ globalMobileBackgroundNormalStyles }${ preInitDeclarations(
					attributes,
					'Mobile'
				) }${ overlayDeclaration( attributes, 'Mobile' ) }
                ${
					globalMarginMobileCssStyle
						? `margin: ${ globalMarginMobileCssStyle };`
						: ''
				} 
                ${
					globalPaddingMobileCssStyle
						? `padding: ${ globalPaddingMobileCssStyle };`
						: ''
				}
                ${
					globalBorderMobileCssStyle
						? `border-width: ${ globalBorderMobileCssStyle };`
						: ''
				}  
                ${
					globalBorderRadiusMobileCssStyle
						? `border-radius: ${ globalBorderRadiusMobileCssStyle } !important;`
						: ''
				}
                ${
					globalZIndex.Mobile
						? `z-index: ${ globalZIndex.Mobile };`
						: ''
				}
            }
            .${ blockId }.gslider-image-slider-wrapper:hover { 
                ${ globalMobileBackgroundHoverStyles }
            }
	`;
};
