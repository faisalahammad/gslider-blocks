/**
 * Image Slider Block - rules of the image and of the box around it
 */

import {
	boxSizeDeclarations,
	imageFitRules,
	loopingVideoRules,
} from './helpers';
import type { ImageSliderAttributes, Styles } from '../types';

/**
 * The room around the image. In the preset Theatre the room at the sides holds
 * the arrows. In narrow slides, as with several columns, it would leave hardly
 * anything of the image, so there it is a share of the width.
 *
 * @param attributes             Block attributes.
 * @param attributes.presetStyle
 * @param padding                Padding of one device, in the order of CSS.
 * @return Declaration, or nothing without a padding.
 */
const boxPadding = (
	{ presetStyle }: ImageSliderAttributes,
	padding?: string
): string => {
	if ( ! padding ) {
		return '';
	}
	const sides = padding.split( ' ' );
	if ( presetStyle !== 'theatre' || sides.length !== 4 ) {
		return `padding: ${ padding };`;
	}
	const [ top, right, bottom, left ] = sides;
	const limit = ( side: string ) =>
		parseFloat( side ) > 0 ? `min(${ side }, 15%)` : side;
	return `padding: ${ top } ${ limit( right ) } ${ bottom } ${ limit(
		left
	) };`;
};

/**
 * Get image background normal styles
 *
 * @param attributes Block attributes.
 * @return CSS properties and their values.
 */
const getImageBackgroundNormalStyles = (
	attributes: ImageSliderAttributes
) => {
	const {
		imageNormalBackgroundType,
		imageNormalClassicColor,
		imageNormalGradientColor,
		imageNormalCustomGradientSwitcher,
		imageNormalCustomGradientInputValue,
	} = attributes;

	const bgType = imageNormalBackgroundType;
	const bgColor = imageNormalClassicColor;
	const bgGradient = imageNormalGradientColor;
	const customGradient = imageNormalCustomGradientInputValue;
	const customGradientEnabled = imageNormalCustomGradientSwitcher;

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

	return bgColor ? { background: bgColor } : {};
};

/**
 * Get image background hover styles
 *
 * @param attributes Block attributes.
 * @return CSS properties and their values.
 */
const getImageBackgroundHoverStyles = ( attributes: ImageSliderAttributes ) => {
	const {
		imageHoverBackgroundType,
		imageHoverClassicColor,
		imageHoverGradientColor,
		imageHoverCustomGradientSwitcher,
		imageHoverCustomGradientInputValue,
	} = attributes;

	const bgType = imageHoverBackgroundType;
	const bgColor = imageHoverClassicColor;
	const bgGradient = imageHoverGradientColor;
	const customGradient = imageHoverCustomGradientInputValue;
	const customGradientEnabled = imageHoverCustomGradientSwitcher;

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

	return bgColor ? { background: bgColor } : {};
};

/**
 * Convert object to string
 *
 * @param styleObj CSS properties and their values.
 * @return Declarations.
 */
const imageBackgroundStyleObjectToString = ( styleObj: Styles ) =>
	Object.entries( styleObj )
		.map( ( [ key, value ] ) => `${ key }: ${ value };` )
		.join( ' ' );

/**
 * The rules of the image and of its box.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildImageDesktop = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		verticalAlign,
		imageLinkHoverEffect,
		imageLinkHoverOpacity,
		imageLinkHoverScale,
		imageLinkHoverLift,
		imageLinkHoverLiftUnits,
		imageLinkTransitionDuration,
		imageMaxWidth,
		imageMaxWidthUnits,
		imagePaddingDesktopCssStyle,
		imageBorder,
		imageBorderColor,
		imageBorderHoverColor,
		imageBorderDesktopCssStyle,
		imageBorderRadiusDesktopCssStyle,
		imageBoxShadowCssValue,
		imageBoxShadowHoverCssValue,
	} = attributes;

	const imageBackgroundNormalStyles = imageBackgroundStyleObjectToString(
		getImageBackgroundNormalStyles( attributes )
	);
	const imageBackgroundHoverStyles = imageBackgroundStyleObjectToString(
		getImageBackgroundHoverStyles( attributes )
	);

	return `
        .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper {
            ${ boxSizeDeclarations( attributes, 'Desktop' ) }
            ${ boxPadding( attributes, imagePaddingDesktopCssStyle ) }
            ${ imageBorder ? `border: ${ imageBorder };` : '' }
			${
				imageBorderDesktopCssStyle
					? `border-width: ${ imageBorderDesktopCssStyle };`
					: ''
			}  
			${
				imageBorderRadiusDesktopCssStyle
					? `border-radius: ${ imageBorderRadiusDesktopCssStyle } !important;`
					: ''
			}
            ${ imageBorderColor ? `border-color: ${ imageBorderColor };` : '' }
            ${
				imageBoxShadowCssValue
					? `box-shadow: ${ imageBoxShadowCssValue } !important;`
					: ''
			}
            display: flex;
            align-items: center;
            justify-content: ${ verticalAlign.Desktop || 'center' };
            transition: background-color .3s ease-in-out, border-color .3s ease-in-out, box-shadow .3s ease-in-out;
            ${ imageBackgroundNormalStyles }
        }
        .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper:hover {
            ${ imageBackgroundHoverStyles }
            ${
				imageBorderHoverColor
					? `border-color: ${ imageBorderHoverColor };`
					: ''
			}
            ${
				imageBoxShadowHoverCssValue
					? `box-shadow: ${ imageBoxShadowHoverCssValue } !important;`
					: ''
			}
        }
        .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper img {
            ${
				imageMaxWidth.Desktop
					? `max-width: ${ imageMaxWidth.Desktop }${ imageMaxWidthUnits.Desktop };`
					: ''
			}
            display: block;
            height: auto;
            margin: 0 auto;
        }
        ${ imageFitRules( attributes, 'Desktop' ) }${ loopingVideoRules(
			attributes,
			'Desktop'
		) }

        .${ blockId }.gslider-image-slider-wrapper .gslider-image-item {
            display: block;
            transition: transform ${
				imageLinkTransitionDuration?.Desktop || 300
			}ms ease, opacity ${
				imageLinkTransitionDuration?.Desktop || 300
			}ms ease, filter ${
				imageLinkTransitionDuration?.Desktop || 300
			}ms ease;
            --hover-opacity: ${ imageLinkHoverOpacity?.Desktop || 0.8 };
            --hover-scale: ${ imageLinkHoverScale?.Desktop || 1.05 };
            --hover-lift: ${ imageLinkHoverLift?.Desktop || 10 }${
				imageLinkHoverLiftUnits?.Desktop || 'px'
			};
            --transition-duration: ${
				imageLinkTransitionDuration?.Desktop || 300
			}ms;
        }
        .${ blockId }.gslider-image-slider-wrapper .gslider-image-item:hover {
            ${
				imageLinkHoverEffect === 'opacity' ||
				imageLinkHoverEffect === 'both'
					? 'opacity: var(--hover-opacity);'
					: ''
			}
            ${
				imageLinkHoverEffect === 'scale' ||
				imageLinkHoverEffect === 'both'
					? 'transform: scale(var(--hover-scale));'
					: ''
			}
            ${
				imageLinkHoverEffect === 'move-up'
					? 'transform: translateY(calc(-1 * var(--hover-lift)));'
					: ''
			}
        }
	`;
};

/**
 * The rules of the image and of its box on a tablet.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildImageTablet = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		verticalAlign,
		imageLinkHoverOpacity,
		imageLinkHoverScale,
		imageLinkHoverLift,
		imageLinkHoverLiftUnits,
		imageLinkTransitionDuration,
		imageMaxWidth,
		imageMaxWidthUnits,
		imagePaddingTabletCssStyle,
		imageBorderTabletCssStyle,
		imageBorderRadiusTabletCssStyle,
	} = attributes;

	return `
            .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper {
                ${ boxSizeDeclarations( attributes, 'Tablet' ) }
                ${ boxPadding( attributes, imagePaddingTabletCssStyle ) }
			    ${
					imageBorderTabletCssStyle
						? `border-width: ${ imageBorderTabletCssStyle };`
						: ''
				}  
                ${
					imageBorderRadiusTabletCssStyle
						? `border-radius: ${ imageBorderRadiusTabletCssStyle } !important;`
						: ''
				}
                display: flex;
                align-items: center;
                justify-content: ${ verticalAlign.Tablet || 'center' };
            }

            .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper img {
                ${
					imageMaxWidth.Tablet
						? `max-width: ${ imageMaxWidth.Tablet }${ imageMaxWidthUnits.Tablet };`
						: ''
				}
            }
            ${ imageFitRules( attributes, 'Tablet' ) }${ loopingVideoRules(
				attributes,
				'Tablet'
			) }

            .${ blockId }.gslider-image-slider-wrapper .gslider-image-item {
                display: block;
                transition: transform ${
					imageLinkTransitionDuration?.Tablet || 300
				}ms ease, opacity ${
					imageLinkTransitionDuration?.Tablet || 300
				}ms ease, filter ${
					imageLinkTransitionDuration?.Tablet || 300
				}ms ease;
                --hover-opacity: ${ imageLinkHoverOpacity?.Tablet || 0.8 };
                --hover-scale: ${ imageLinkHoverScale?.Tablet || 1.05 };
                --hover-lift: ${ imageLinkHoverLift?.Tablet || 10 }${
					imageLinkHoverLiftUnits?.Tablet || 'px'
				};
                --transition-duration: ${
					imageLinkTransitionDuration?.Tablet || 300
				}ms;
            }
	`;
};

/**
 * The rules of the image and of its box on a phone.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildImageMobile = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		verticalAlign,
		imageLinkHoverOpacity,
		imageLinkHoverScale,
		imageLinkHoverLift,
		imageLinkHoverLiftUnits,
		imageLinkTransitionDuration,
		imageMaxWidth,
		imageMaxWidthUnits,
		imagePaddingMobileCssStyle,
		imageBorderMobileCssStyle,
		imageBorderRadiusMobileCssStyle,
	} = attributes;

	return `
            .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper {
                ${ boxSizeDeclarations( attributes, 'Mobile' ) }
                ${ boxPadding( attributes, imagePaddingMobileCssStyle ) }
                ${
					imageBorderMobileCssStyle
						? `border-width: ${ imageBorderMobileCssStyle };`
						: ''
				}  
                ${
					imageBorderRadiusMobileCssStyle
						? `border-radius: ${ imageBorderRadiusMobileCssStyle } !important;`
						: ''
				}
                display: flex;
                align-items: center;
                justify-content: ${ verticalAlign.Mobile || 'center' };
            }

            .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper img {
                ${
					imageMaxWidth.Mobile
						? `max-width: ${ imageMaxWidth.Mobile }${ imageMaxWidthUnits.Mobile };`
						: ''
				}
            }
            ${ imageFitRules( attributes, 'Mobile' ) }${ loopingVideoRules(
				attributes,
				'Mobile'
			) }

            .${ blockId }.gslider-image-slider-wrapper .gslider-image-item {
                display: block;
                transition: transform ${
					imageLinkTransitionDuration?.Mobile || 300
				}ms ease, opacity ${
					imageLinkTransitionDuration?.Mobile || 300
				}ms ease, filter ${
					imageLinkTransitionDuration?.Mobile || 300
				}ms ease;
                --hover-opacity: ${ imageLinkHoverOpacity?.Mobile || 0.8 };
                --hover-scale: ${ imageLinkHoverScale?.Mobile || 1.05 };
                --hover-lift: ${ imageLinkHoverLift?.Mobile || 10 }${
					imageLinkHoverLiftUnits?.Mobile || 'px'
				};
                --transition-duration: ${
					imageLinkTransitionDuration?.Mobile || 300
				}ms;
            }
	`;
};
