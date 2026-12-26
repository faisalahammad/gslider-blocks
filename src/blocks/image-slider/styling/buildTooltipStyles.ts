/**
 * Image Slider Block - rules of the tooltip
 */

import type { ImageSliderAttributes } from '../types';

/**
 * The rules of the tooltip.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildTooltipDesktop = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		imageTooltipFontFamily,
		imageTooltipFontSize,
		imageTooltipFontSizeUnits,
		imageTooltipFontWeight,
		imageTooltipFontStyle,
		imageTooltipTextTransform,
		imageTooltipTextDecoration,
		imageTooltipLineHeight,
		imageTooltipLineHeightUnits,
		imageTooltipLetterSpacing,
		imageTooltipLetterSpacingUnits,
		imageTooltipWordSpacing,
		imageTooltipWordSpacingUnits,
		imageTooltipColor,
		imageTooltipBgColor,
		imageTooltipBorder,
		imageTooltipBorderColor,
		imageTooltipBorderDesktopCssStyle,
		imageTooltipBorderRadiusDesktopCssStyle,
		imageTooltipPaddingDesktopCssStyle,
		imageTooltipTopPosition,
		imageTooltipTopPositionUnits,
		imageTooltipLeftPosition,
		imageTooltipLeftPositionUnits,
	} = attributes;

	return `
        .${ blockId }.gslider-image-slider-wrapper .gslider-image-tooltip {           
            ${
				imageTooltipFontFamily
					? `font-family: ${ imageTooltipFontFamily };`
					: ''
			} 
            ${
				imageTooltipFontSize.Desktop &&
				imageTooltipFontSizeUnits.Desktop
					? `font-size: ${ imageTooltipFontSize.Desktop }${ imageTooltipFontSizeUnits.Desktop };`
					: ''
			}
            ${
				imageTooltipFontWeight
					? `font-weight: ${ imageTooltipFontWeight };`
					: ''
			}
            ${
				imageTooltipFontStyle
					? `font-style: ${ imageTooltipFontStyle };`
					: ''
			}
            ${
				imageTooltipTextTransform
					? `text-transform: ${ imageTooltipTextTransform };`
					: ''
			}
            ${
				imageTooltipTextDecoration
					? `text-decoration: ${ imageTooltipTextDecoration };`
					: ''
			}
            ${
				imageTooltipLineHeight.Desktop &&
				imageTooltipLineHeightUnits.Desktop
					? `line-height: ${ imageTooltipLineHeight.Desktop }${ imageTooltipLineHeightUnits.Desktop };`
					: ''
			}
            ${
				imageTooltipLetterSpacing.Desktop &&
				imageTooltipLetterSpacingUnits.Desktop
					? `letter-spacing: ${ imageTooltipLetterSpacing.Desktop }${ imageTooltipLetterSpacingUnits.Desktop };`
					: ''
			}
            ${
				imageTooltipWordSpacing.Desktop &&
				imageTooltipWordSpacingUnits.Desktop
					? `word-spacing: ${ imageTooltipWordSpacing.Desktop }${ imageTooltipWordSpacingUnits.Desktop };`
					: ''
			}

            ${ imageTooltipColor ? `color: ${ imageTooltipColor };` : '' }
            ${
				imageTooltipBgColor
					? `background-color: ${ imageTooltipBgColor };`
					: ''
			}
            ${
				imageTooltipPaddingDesktopCssStyle
					? `padding: ${ imageTooltipPaddingDesktopCssStyle };`
					: ''
			}
            ${ imageTooltipBorder ? `border: ${ imageTooltipBorder };` : '' }
			${
				imageTooltipBorderDesktopCssStyle
					? `border-width: ${ imageTooltipBorderDesktopCssStyle };`
					: ''
			}  
			${
				imageTooltipBorderRadiusDesktopCssStyle
					? `border-radius: ${ imageTooltipBorderRadiusDesktopCssStyle } !important;`
					: ''
			}
            ${
				imageTooltipBorderColor
					? `border-color: ${ imageTooltipBorderColor };`
					: ''
			}
            ${
				imageTooltipTopPosition.Desktop &&
				imageTooltipTopPositionUnits.Desktop
					? `top: ${ imageTooltipTopPosition.Desktop }${ imageTooltipTopPositionUnits.Desktop };`
					: ''
			}
            ${
				imageTooltipLeftPosition.Desktop &&
				imageTooltipLeftPositionUnits.Desktop
					? `left: ${ imageTooltipLeftPosition.Desktop }${ imageTooltipLeftPositionUnits.Desktop };`
					: ''
			}
            transition: opacity .3s ease-in-out, visibility .3s ease-in-out, transform .3s ease-in-out;
        }
	`;
};

/**
 * The rules of the tooltip on a tablet.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildTooltipTablet = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		imageTooltipFontSize,
		imageTooltipFontSizeUnits,
		imageTooltipLineHeight,
		imageTooltipLineHeightUnits,
		imageTooltipLetterSpacing,
		imageTooltipLetterSpacingUnits,
		imageTooltipWordSpacing,
		imageTooltipWordSpacingUnits,
		imageTooltipBorderTabletCssStyle,
		imageTooltipBorderRadiusTabletCssStyle,
		imageTooltipPaddingTabletCssStyle,
		imageTooltipTopPosition,
		imageTooltipTopPositionUnits,
		imageTooltipLeftPosition,
		imageTooltipLeftPositionUnits,
	} = attributes;

	return `
            .${ blockId }.gslider-image-slider-wrapper .gslider-image-tooltip {
                ${
					imageTooltipFontSize.Tablet &&
					imageTooltipFontSizeUnits.Tablet
						? `font-size: ${ imageTooltipFontSize.Tablet }${ imageTooltipFontSizeUnits.Tablet };`
						: ''
				}
                ${
					imageTooltipLineHeight.Tablet &&
					imageTooltipLineHeightUnits.Tablet
						? `line-height: ${ imageTooltipLineHeight.Tablet }${ imageTooltipLineHeightUnits.Tablet };`
						: ''
				}
                ${
					imageTooltipLetterSpacing.Tablet &&
					imageTooltipLetterSpacingUnits.Tablet
						? `letter-spacing: ${ imageTooltipLetterSpacing.Tablet }${ imageTooltipLetterSpacingUnits.Tablet };`
						: ''
				}
                ${
					imageTooltipWordSpacing.Tablet &&
					imageTooltipWordSpacingUnits.Tablet
						? `word-spacing: ${ imageTooltipWordSpacing.Tablet }${ imageTooltipWordSpacingUnits.Tablet };`
						: ''
				}
                ${
					imageTooltipPaddingTabletCssStyle
						? `padding: ${ imageTooltipPaddingTabletCssStyle };`
						: ''
				}
                ${
					imageTooltipBorderTabletCssStyle
						? `border-width: ${ imageTooltipBorderTabletCssStyle };`
						: ''
				}  
                ${
					imageTooltipBorderRadiusTabletCssStyle
						? `border-radius: ${ imageTooltipBorderRadiusTabletCssStyle } !important;`
						: ''
				}
                ${
					imageTooltipTopPosition.Tablet &&
					imageTooltipTopPositionUnits.Tablet
						? `top: ${ imageTooltipTopPosition.Tablet }${ imageTooltipTopPositionUnits.Tablet };`
						: ''
				}
                ${
					imageTooltipLeftPosition.Tablet &&
					imageTooltipLeftPositionUnits.Tablet
						? `left: ${ imageTooltipLeftPosition.Tablet }${ imageTooltipLeftPositionUnits.Tablet };`
						: ''
				}
            }
	`;
};

/**
 * The rules of the tooltip on a phone.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildTooltipMobile = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		imageTooltipFontSize,
		imageTooltipFontSizeUnits,
		imageTooltipLineHeight,
		imageTooltipLineHeightUnits,
		imageTooltipLetterSpacing,
		imageTooltipLetterSpacingUnits,
		imageTooltipWordSpacing,
		imageTooltipWordSpacingUnits,
		imageTooltipBorderMobileCssStyle,
		imageTooltipBorderRadiusMobileCssStyle,
		imageTooltipPaddingMobileCssStyle,
		imageTooltipTopPosition,
		imageTooltipTopPositionUnits,
		imageTooltipLeftPosition,
		imageTooltipLeftPositionUnits,
	} = attributes;

	return `
            .${ blockId }.gslider-image-slider-wrapper .gslider-image-tooltip {
                ${
					imageTooltipFontSize.Mobile &&
					imageTooltipFontSizeUnits.Mobile
						? `font-size: ${ imageTooltipFontSize.Mobile }${ imageTooltipFontSizeUnits.Mobile };`
						: ''
				}
                ${
					imageTooltipLineHeight.Mobile &&
					imageTooltipLineHeightUnits.Mobile
						? `line-height: ${ imageTooltipLineHeight.Mobile }${ imageTooltipLineHeightUnits.Mobile };`
						: ''
				}
                ${
					imageTooltipLetterSpacing.Mobile &&
					imageTooltipLetterSpacingUnits.Mobile
						? `letter-spacing: ${ imageTooltipLetterSpacing.Mobile }${ imageTooltipLetterSpacingUnits.Mobile };`
						: ''
				}
                ${
					imageTooltipWordSpacing.Mobile &&
					imageTooltipWordSpacingUnits.Mobile
						? `word-spacing: ${ imageTooltipWordSpacing.Mobile }${ imageTooltipWordSpacingUnits.Mobile };`
						: ''
				}
                ${
					imageTooltipPaddingMobileCssStyle
						? `padding: ${ imageTooltipPaddingMobileCssStyle };`
						: ''
				}
                ${
					imageTooltipBorderMobileCssStyle
						? `border-width: ${ imageTooltipBorderMobileCssStyle };`
						: ''
				}  
                ${
					imageTooltipBorderRadiusMobileCssStyle
						? `border-radius: ${ imageTooltipBorderRadiusMobileCssStyle } !important;`
						: ''
				}
                ${
					imageTooltipTopPosition.Mobile &&
					imageTooltipTopPositionUnits.Mobile
						? `top: ${ imageTooltipTopPosition.Mobile }${ imageTooltipTopPositionUnits.Mobile };`
						: ''
				}
                ${
					imageTooltipLeftPosition.Mobile &&
					imageTooltipLeftPositionUnits.Mobile
						? `left: ${ imageTooltipLeftPosition.Mobile }${ imageTooltipLeftPositionUnits.Mobile };`
						: ''
				}
            }
	`;
};
