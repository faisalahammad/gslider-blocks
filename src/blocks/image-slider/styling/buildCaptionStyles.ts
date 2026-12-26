/**
 * Image Slider Block - rules of the caption
 */

import { resolveGradient } from './helpers';
import type { ImageSliderAttributes } from '../types';

/**
 * The rules of the caption.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildCaptionDesktop = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		showCaption,
		imageCaptionFontFamily,
		imageCaptionFontSize,
		imageCaptionFontSizeUnits,
		imageCaptionFontWeight,
		imageCaptionFontStyle,
		imageCaptionTextTransform,
		imageCaptionTextDecoration,
		imageCaptionLineHeight,
		imageCaptionLineHeightUnits,
		imageCaptionLetterSpacing,
		imageCaptionLetterSpacingUnits,
		imageCaptionWordSpacing,
		imageCaptionWordSpacingUnits,
		imageCaptionColor,
		imageCaptionColorHover,
		imageCaptionNormalBackgroundType,
		imageCaptionNormalClassicColor,
		imageCaptionNormalGradientColor,
		imageCaptionNormalCustomGradientSwitcher,
		imageCaptionNormalCustomGradientInputValue,
		imageCaptionHoverBackgroundType,
		imageCaptionHoverClassicColor,
		imageCaptionHoverGradientColor,
		imageCaptionHoverCustomGradientSwitcher,
		imageCaptionHoverCustomGradientInputValue,
		imageCaptionBorder,
		imageCaptionBorderColor,
		imageCaptionBorderHoverColor,
		imageCaptionBorderDesktopCssStyle,
		imageCaptionBorderRadiusDesktopCssStyle,
		imageCaptionPaddingDesktopCssStyle,
	} = attributes;

	return `
        .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-caption {
            display: ${ showCaption?.Desktop ? 'block' : 'none' };           
        
            ${
				imageCaptionFontFamily
					? `font-family: ${ imageCaptionFontFamily };`
					: ''
			} 
            ${
				imageCaptionFontSize.Desktop &&
				imageCaptionFontSizeUnits.Desktop
					? `font-size: ${ imageCaptionFontSize.Desktop }${ imageCaptionFontSizeUnits.Desktop };`
					: ''
			}
            ${
				imageCaptionFontWeight
					? `font-weight: ${ imageCaptionFontWeight };`
					: ''
			}
            ${
				imageCaptionFontStyle
					? `font-style: ${ imageCaptionFontStyle };`
					: ''
			}
            ${
				imageCaptionTextTransform
					? `text-transform: ${ imageCaptionTextTransform };`
					: ''
			}
            ${
				imageCaptionTextDecoration
					? `text-decoration: ${ imageCaptionTextDecoration };`
					: ''
			}
            ${
				imageCaptionLineHeight.Desktop &&
				imageCaptionLineHeightUnits.Desktop
					? `line-height: ${ imageCaptionLineHeight.Desktop }${ imageCaptionLineHeightUnits.Desktop };`
					: ''
			}
            ${
				imageCaptionLetterSpacing.Desktop &&
				imageCaptionLetterSpacingUnits.Desktop
					? `letter-spacing: ${ imageCaptionLetterSpacing.Desktop }${ imageCaptionLetterSpacingUnits.Desktop };`
					: ''
			}
            ${
				imageCaptionWordSpacing.Desktop &&
				imageCaptionWordSpacingUnits.Desktop
					? `word-spacing: ${ imageCaptionWordSpacing.Desktop }${ imageCaptionWordSpacingUnits.Desktop };`
					: ''
			}

            ${ imageCaptionColor ? `color: ${ imageCaptionColor };` : '' }
            ${
				imageCaptionNormalBackgroundType === 'gradient'
					? `  
                background: ${ resolveGradient(
					imageCaptionNormalCustomGradientSwitcher,
					imageCaptionNormalCustomGradientInputValue,
					imageCaptionNormalGradientColor,
					imageCaptionNormalClassicColor
				) };
            `
					: `
                ${
					imageCaptionNormalClassicColor
						? `background: ${ imageCaptionNormalClassicColor };`
						: ''
				}
            `
			}
            ${
				imageCaptionPaddingDesktopCssStyle
					? `padding: ${ imageCaptionPaddingDesktopCssStyle };`
					: ''
			}
            ${ imageCaptionBorder ? `border: ${ imageCaptionBorder };` : '' }
			${
				imageCaptionBorderDesktopCssStyle
					? `border-width: ${ imageCaptionBorderDesktopCssStyle };`
					: ''
			}  
			${
				imageCaptionBorderRadiusDesktopCssStyle
					? `border-radius: ${ imageCaptionBorderRadiusDesktopCssStyle } !important;`
					: ''
			}
            ${
				imageCaptionBorderColor
					? `border-color: ${ imageCaptionBorderColor };`
					: ''
			}
            transition: color .3s ease-in-out, background-color .3s ease-in-out, border-color .3s ease-in-out;
        }

        .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-caption:hover {
            ${
				imageCaptionColorHover
					? `color: ${ imageCaptionColorHover };`
					: ''
			}
            ${
				imageCaptionHoverBackgroundType === 'gradient'
					? `  
                background: ${ resolveGradient(
					imageCaptionHoverCustomGradientSwitcher,
					imageCaptionHoverCustomGradientInputValue,
					imageCaptionHoverGradientColor,
					imageCaptionHoverClassicColor
				) };
            `
					: `
                ${
					imageCaptionHoverClassicColor
						? `background: ${ imageCaptionHoverClassicColor };`
						: ''
				}
            `
			}
            ${
				imageCaptionBorderHoverColor
					? `border-color: ${ imageCaptionBorderHoverColor };`
					: ''
			}
        }
	`;
};

/**
 * The rules of the caption on a tablet.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildCaptionTablet = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		showCaption,
		imageCaptionFontSize,
		imageCaptionFontSizeUnits,
		imageCaptionLineHeight,
		imageCaptionLineHeightUnits,
		imageCaptionLetterSpacing,
		imageCaptionLetterSpacingUnits,
		imageCaptionWordSpacing,
		imageCaptionWordSpacingUnits,
		imageCaptionBorderTabletCssStyle,
		imageCaptionBorderRadiusTabletCssStyle,
		imageCaptionPaddingTabletCssStyle,
	} = attributes;

	return `
            .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-caption {
            display: ${ showCaption?.Tablet ? 'block' : 'none' };
                ${
					imageCaptionFontSize.Tablet &&
					imageCaptionFontSizeUnits.Tablet
						? `font-size: ${ imageCaptionFontSize.Tablet }${ imageCaptionFontSizeUnits.Tablet };`
						: ''
				}
                ${
					imageCaptionLineHeight.Tablet &&
					imageCaptionLineHeightUnits.Tablet
						? `line-height: ${ imageCaptionLineHeight.Tablet }${ imageCaptionLineHeightUnits.Tablet };`
						: ''
				}
                ${
					imageCaptionLetterSpacing.Tablet &&
					imageCaptionLetterSpacingUnits.Tablet
						? `letter-spacing: ${ imageCaptionLetterSpacing.Tablet }${ imageCaptionLetterSpacingUnits.Tablet };`
						: ''
				}
                ${
					imageCaptionWordSpacing.Tablet &&
					imageCaptionWordSpacingUnits.Tablet
						? `word-spacing: ${ imageCaptionWordSpacing.Tablet }${ imageCaptionWordSpacingUnits.Tablet };`
						: ''
				}
                ${
					imageCaptionPaddingTabletCssStyle
						? `padding: ${ imageCaptionPaddingTabletCssStyle };`
						: ''
				}
                ${
					imageCaptionBorderTabletCssStyle
						? `border-width: ${ imageCaptionBorderTabletCssStyle };`
						: ''
				}  
                ${
					imageCaptionBorderRadiusTabletCssStyle
						? `border-radius: ${ imageCaptionBorderRadiusTabletCssStyle } !important;`
						: ''
				}
            }
	`;
};

/**
 * The rules of the caption on a phone.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildCaptionMobile = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		showCaption,
		imageCaptionFontSize,
		imageCaptionFontSizeUnits,
		imageCaptionLineHeight,
		imageCaptionLineHeightUnits,
		imageCaptionLetterSpacing,
		imageCaptionLetterSpacingUnits,
		imageCaptionWordSpacing,
		imageCaptionWordSpacingUnits,
		imageCaptionBorderMobileCssStyle,
		imageCaptionBorderRadiusMobileCssStyle,
		imageCaptionPaddingMobileCssStyle,
	} = attributes;

	return `
            .${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-caption {
            display: ${ showCaption?.Mobile ? 'block' : 'none' };
                ${
					imageCaptionFontSize.Mobile &&
					imageCaptionFontSizeUnits.Mobile
						? `font-size: ${ imageCaptionFontSize.Mobile }${ imageCaptionFontSizeUnits.Mobile };`
						: ''
				}
                ${
					imageCaptionLineHeight.Mobile &&
					imageCaptionLineHeightUnits.Mobile
						? `line-height: ${ imageCaptionLineHeight.Mobile }${ imageCaptionLineHeightUnits.Mobile };`
						: ''
				}
                ${
					imageCaptionLetterSpacing.Mobile &&
					imageCaptionLetterSpacingUnits.Mobile
						? `letter-spacing: ${ imageCaptionLetterSpacing.Mobile }${ imageCaptionLetterSpacingUnits.Mobile };`
						: ''
				}
                ${
					imageCaptionWordSpacing.Mobile &&
					imageCaptionWordSpacingUnits.Mobile
						? `word-spacing: ${ imageCaptionWordSpacing.Mobile }${ imageCaptionWordSpacingUnits.Mobile };`
						: ''
				}
                ${
					imageCaptionPaddingMobileCssStyle
						? `padding: ${ imageCaptionPaddingMobileCssStyle };`
						: ''
				}
                ${
					imageCaptionBorderMobileCssStyle
						? `border-width: ${ imageCaptionBorderMobileCssStyle };`
						: ''
				}  
                ${
					imageCaptionBorderRadiusMobileCssStyle
						? `border-radius: ${ imageCaptionBorderRadiusMobileCssStyle } !important;`
						: ''
				}
            }
	`;
};
