/**
 * News Ticker Block - Style Generation
 * Builds the block CSS for Desktop, Tablet and Mobile from its attributes.
 */

import type { Device } from '@Carousel/types';
import type { NewsTickerAttributes, Styles } from './types';

/**
 * A declaration when the value is set.
 *
 * @param property CSS property.
 * @param value    Value, skipped when empty.
 * @return Declaration or an empty string.
 */
const declare = ( property: string, value: string | number | undefined ) =>
	value !== undefined && value !== null && value !== ''
		? `${ property }: ${ value };`
		: '';

/**
 * Generate the block CSS.
 *
 * @param attributes Block attributes.
 * @return Minified CSS string.
 */
const generateNewsTickerStyle = ( attributes: NewsTickerAttributes ) => {
	const {
		blockId,

		/** Start Label */
		labelColor,
		labelBackgroundColor,
		labelFontFamily,
		labelFontSize,
		labelFontSizeUnits,
		labelFontWeight,
		labelFontStyle,
		labelTextTransform,
		labelTextDecoration,
		labelLineHeight,
		labelLineHeightUnits,
		labelLetterSpacing,
		labelLetterSpacingUnits,
		labelWordSpacing,
		labelWordSpacingUnits,
		labelPaddingDesktopCssStyle,
		labelPaddingTabletCssStyle,
		labelPaddingMobileCssStyle,
		/** End Label */

		/** Start Headline */
		headlineColor,
		headlineColorHover,
		headlineFontFamily,
		headlineFontSize,
		headlineFontSizeUnits,
		headlineFontWeight,
		headlineFontStyle,
		headlineTextTransform,
		headlineTextDecoration,
		headlineLineHeight,
		headlineLineHeightUnits,
		headlineLetterSpacing,
		headlineLetterSpacingUnits,
		headlineWordSpacing,
		headlineWordSpacingUnits,
		/** End Headline */

		/** Start Date */
		dateColor,
		dateColorHover,
		dateFontFamily,
		dateFontSize,
		dateFontSizeUnits,
		dateFontWeight,
		dateFontStyle,
		dateTextTransform,
		dateTextDecoration,
		dateLineHeight,
		dateLineHeightUnits,
		dateLetterSpacing,
		dateLetterSpacingUnits,
		dateWordSpacing,
		dateWordSpacingUnits,
		/** End Date */

		/** Start Controls */
		controlsColor,
		controlsColorHover,
		/** End Controls */

		/** Start Global Background */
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
		/** End Global Background */

		/** Start Global Spacing, Border & Shadow */
		globalMarginDesktopCssStyle,
		globalMarginTabletCssStyle,
		globalMarginMobileCssStyle,
		globalPaddingDesktopCssStyle,
		globalPaddingTabletCssStyle,
		globalPaddingMobileCssStyle,
		globalBorder,
		globalBorderColor,
		globalBorderHoverColor,
		globalBorderDesktopCssStyle,
		globalBorderTabletCssStyle,
		globalBorderMobileCssStyle,
		globalBorderRadiusDesktopCssStyle,
		globalBorderRadiusTabletCssStyle,
		globalBorderRadiusMobileCssStyle,
		globalBoxShadowCssValue,
		globalBoxShadowHoverCssValue,
		globalZIndex,
		/** End Global Spacing, Border & Shadow */
	} = attributes;

	/**
	 * Get global background normal styles
	 *
	 * @param device `Desktop`, `Tablet` or `Mobile`.
	 * @return CSS properties and values.
	 */
	const getGlobalBackgroundNormalStyles = ( device: Device ) => {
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

		if ( bgImageUrl ) {
			styles = {
				...styles,
				'background-image': `url(${ bgImageUrl })`,
				'background-position': bgImagePosition
					? `${ bgImagePosition.x * 100 }% ${
							bgImagePosition.y * 100
					  }%`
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
	 * @param device `Desktop`, `Tablet` or `Mobile`.
	 * @return CSS properties and values.
	 */
	const getGlobalBackgroundHoverStyles = ( device: Device ) => {
		const bgType = globalHoverBackgroundType;
		const bgColor = globalHoverClassicColor;
		const bgGradient = globalHoverGradientColor;
		const customGradient = globalHoverCustomGradientInputValue;
		const customGradientEnabled = globalHoverCustomGradientSwitcher;

		const bgImageUrl = globalHoverBackgroundImageUrl?.[ device ];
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

		let styles: Styles = bgColor ? { background: bgColor } : {};

		if ( bgImageUrl ) {
			styles = {
				...styles,
				'background-image': `url(${ bgImageUrl })`,
				'background-position': bgImagePosition
					? `${ bgImagePosition.x * 100 }% ${
							bgImagePosition.y * 100
					  }%`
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
	 * @param styleObj CSS properties and values.
	 * @return Declarations.
	 */
	const backgroundStyleObjectToString = ( styleObj: Styles ) =>
		Object.entries( styleObj )
			.map( ( [ key, value ] ) => `${ key }: ${ value };` )
			.join( ' ' );

	/**
	 * Get global background styles
	 */
	const globalDesktopBackgroundNormalStyles = backgroundStyleObjectToString(
		getGlobalBackgroundNormalStyles( 'Desktop' )
	);
	const globalTabletBackgroundNormalStyles = backgroundStyleObjectToString(
		getGlobalBackgroundNormalStyles( 'Tablet' )
	);
	const globalMobileBackgroundNormalStyles = backgroundStyleObjectToString(
		getGlobalBackgroundNormalStyles( 'Mobile' )
	);
	const globalDesktopBackgroundHoverStyles = backgroundStyleObjectToString(
		getGlobalBackgroundHoverStyles( 'Desktop' )
	);

	const wrapper = `.${ blockId }.gslider-news-ticker-wrapper`;

	/** Start All Block Style */
	const newsTickerCSS = `
        ${ wrapper } {
            ${ globalDesktopBackgroundNormalStyles }
            ${
				globalBorder && globalBorder !== 'none'
					? `border-style: ${ globalBorder };`
					: ''
			}
            ${ declare( 'border-color', globalBorderColor ) }
            ${ declare( 'box-shadow', globalBoxShadowCssValue ) }
        }
        ${ wrapper }:hover {
            ${ globalDesktopBackgroundHoverStyles }
            ${ declare( 'border-color', globalBorderHoverColor ) }
            ${ declare( 'box-shadow', globalBoxShadowHoverCssValue ) }
        }
        ${ wrapper } .gslider-news-ticker-label {
            ${ declare( 'color', labelColor ) }
            ${ declare( 'background-color', labelBackgroundColor ) }
        }
        ${ wrapper } .gslider-news-ticker-link {
            ${ declare( 'color', headlineColor ) }
        }
        ${ wrapper } .gslider-news-ticker-link:hover,
        ${ wrapper } .gslider-news-ticker-link:focus-visible {
            ${ declare( 'color', headlineColorHover ) }
        }
        ${ wrapper } .gslider-news-ticker-date {
            ${ declare( 'color', dateColor ) }
        }
        ${ wrapper } .gslider-news-ticker-item:hover .gslider-news-ticker-date {
            ${ declare( 'color', dateColorHover ) }
        }
        ${ wrapper } .gslider-news-ticker-button {
            ${ declare( 'color', controlsColor ) }
        }
        ${ wrapper } .gslider-news-ticker-button:hover,
        ${ wrapper } .gslider-news-ticker-button:focus-visible {
            ${ declare( 'color', controlsColorHover ) }
        }

        ${ wrapper } {
            ${ declare( 'margin', globalMarginDesktopCssStyle ) }
            ${ declare( 'padding', globalPaddingDesktopCssStyle ) }
            ${ declare( 'border-width', globalBorderDesktopCssStyle ) }
            ${ declare( 'border-radius', globalBorderRadiusDesktopCssStyle ) }
            ${ declare( 'z-index', globalZIndex?.Desktop ) }
        }
        ${ wrapper } .gslider-news-ticker-label {
            ${ declare( 'padding', labelPaddingDesktopCssStyle ) }
            ${ labelFontFamily ? `font-family: ${ labelFontFamily };` : '' }
            ${
				labelFontSize?.Desktop && labelFontSizeUnits?.Desktop
					? `font-size: ${ labelFontSize.Desktop }${ labelFontSizeUnits.Desktop };`
					: ''
			}
            ${ labelFontWeight ? `font-weight: ${ labelFontWeight };` : '' }
            ${ labelFontStyle ? `font-style: ${ labelFontStyle };` : '' }
            ${
				labelTextTransform
					? `text-transform: ${ labelTextTransform };`
					: ''
			}
            ${
				labelTextDecoration
					? `text-decoration: ${ labelTextDecoration };`
					: ''
			}
            ${
				labelLineHeight?.Desktop && labelLineHeightUnits?.Desktop
					? `line-height: ${ labelLineHeight.Desktop }${ labelLineHeightUnits.Desktop };`
					: ''
			}
            ${
				labelLetterSpacing?.Desktop && labelLetterSpacingUnits?.Desktop
					? `letter-spacing: ${ labelLetterSpacing.Desktop }${ labelLetterSpacingUnits.Desktop };`
					: ''
			}
            ${
				labelWordSpacing?.Desktop && labelWordSpacingUnits?.Desktop
					? `word-spacing: ${ labelWordSpacing.Desktop }${ labelWordSpacingUnits.Desktop };`
					: ''
			}
        }
        ${ wrapper } .gslider-news-ticker-link {
            ${
				headlineFontFamily
					? `font-family: ${ headlineFontFamily };`
					: ''
			}
            ${
				headlineFontSize?.Desktop && headlineFontSizeUnits?.Desktop
					? `font-size: ${ headlineFontSize.Desktop }${ headlineFontSizeUnits.Desktop };`
					: ''
			}
            ${
				headlineFontWeight
					? `font-weight: ${ headlineFontWeight };`
					: ''
			}
            ${ headlineFontStyle ? `font-style: ${ headlineFontStyle };` : '' }
            ${
				headlineTextTransform
					? `text-transform: ${ headlineTextTransform };`
					: ''
			}
            ${
				headlineTextDecoration
					? `text-decoration: ${ headlineTextDecoration };`
					: ''
			}
            ${
				headlineLineHeight?.Desktop && headlineLineHeightUnits?.Desktop
					? `line-height: ${ headlineLineHeight.Desktop }${ headlineLineHeightUnits.Desktop };`
					: ''
			}
            ${
				headlineLetterSpacing?.Desktop &&
				headlineLetterSpacingUnits?.Desktop
					? `letter-spacing: ${ headlineLetterSpacing.Desktop }${ headlineLetterSpacingUnits.Desktop };`
					: ''
			}
            ${
				headlineWordSpacing?.Desktop &&
				headlineWordSpacingUnits?.Desktop
					? `word-spacing: ${ headlineWordSpacing.Desktop }${ headlineWordSpacingUnits.Desktop };`
					: ''
			}
        }
        ${ wrapper } .gslider-news-ticker-date {
            ${ dateFontFamily ? `font-family: ${ dateFontFamily };` : '' }
            ${
				dateFontSize?.Desktop && dateFontSizeUnits?.Desktop
					? `font-size: ${ dateFontSize.Desktop }${ dateFontSizeUnits.Desktop };`
					: ''
			}
            ${ dateFontWeight ? `font-weight: ${ dateFontWeight };` : '' }
            ${ dateFontStyle ? `font-style: ${ dateFontStyle };` : '' }
            ${
				dateTextTransform
					? `text-transform: ${ dateTextTransform };`
					: ''
			}
            ${
				dateTextDecoration
					? `text-decoration: ${ dateTextDecoration };`
					: ''
			}
            ${
				dateLineHeight?.Desktop && dateLineHeightUnits?.Desktop
					? `line-height: ${ dateLineHeight.Desktop }${ dateLineHeightUnits.Desktop };`
					: ''
			}
            ${
				dateLetterSpacing?.Desktop && dateLetterSpacingUnits?.Desktop
					? `letter-spacing: ${ dateLetterSpacing.Desktop }${ dateLetterSpacingUnits.Desktop };`
					: ''
			}
            ${
				dateWordSpacing?.Desktop && dateWordSpacingUnits?.Desktop
					? `word-spacing: ${ dateWordSpacing.Desktop }${ dateWordSpacingUnits.Desktop };`
					: ''
			}
        }

        @media only screen and (max-width: 1024px) {

            ${ wrapper } {
                ${ globalTabletBackgroundNormalStyles }
                ${ declare( 'margin', globalMarginTabletCssStyle ) }
                ${ declare( 'padding', globalPaddingTabletCssStyle ) }
                ${ declare( 'border-width', globalBorderTabletCssStyle ) }
                ${ declare(
					'border-radius',
					globalBorderRadiusTabletCssStyle
				) }
                ${ declare( 'z-index', globalZIndex?.Tablet ) }
            }
            ${ wrapper } .gslider-news-ticker-label {
                ${ declare( 'padding', labelPaddingTabletCssStyle ) }
                ${
					labelFontSize?.Tablet && labelFontSizeUnits?.Tablet
						? `font-size: ${ labelFontSize.Tablet }${ labelFontSizeUnits.Tablet };`
						: ''
				}
                ${
					labelLineHeight?.Tablet && labelLineHeightUnits?.Tablet
						? `line-height: ${ labelLineHeight.Tablet }${ labelLineHeightUnits.Tablet };`
						: ''
				}
                ${
					labelLetterSpacing?.Tablet &&
					labelLetterSpacingUnits?.Tablet
						? `letter-spacing: ${ labelLetterSpacing.Tablet }${ labelLetterSpacingUnits.Tablet };`
						: ''
				}
                ${
					labelWordSpacing?.Tablet && labelWordSpacingUnits?.Tablet
						? `word-spacing: ${ labelWordSpacing.Tablet }${ labelWordSpacingUnits.Tablet };`
						: ''
				}
            }
            ${ wrapper } .gslider-news-ticker-link {
                ${
					headlineFontSize?.Tablet && headlineFontSizeUnits?.Tablet
						? `font-size: ${ headlineFontSize.Tablet }${ headlineFontSizeUnits.Tablet };`
						: ''
				}
                ${
					headlineLineHeight?.Tablet &&
					headlineLineHeightUnits?.Tablet
						? `line-height: ${ headlineLineHeight.Tablet }${ headlineLineHeightUnits.Tablet };`
						: ''
				}
                ${
					headlineLetterSpacing?.Tablet &&
					headlineLetterSpacingUnits?.Tablet
						? `letter-spacing: ${ headlineLetterSpacing.Tablet }${ headlineLetterSpacingUnits.Tablet };`
						: ''
				}
                ${
					headlineWordSpacing?.Tablet &&
					headlineWordSpacingUnits?.Tablet
						? `word-spacing: ${ headlineWordSpacing.Tablet }${ headlineWordSpacingUnits.Tablet };`
						: ''
				}
            }
            ${ wrapper } .gslider-news-ticker-date {
                ${
					dateFontSize?.Tablet && dateFontSizeUnits?.Tablet
						? `font-size: ${ dateFontSize.Tablet }${ dateFontSizeUnits.Tablet };`
						: ''
				}
                ${
					dateLineHeight?.Tablet && dateLineHeightUnits?.Tablet
						? `line-height: ${ dateLineHeight.Tablet }${ dateLineHeightUnits.Tablet };`
						: ''
				}
                ${
					dateLetterSpacing?.Tablet && dateLetterSpacingUnits?.Tablet
						? `letter-spacing: ${ dateLetterSpacing.Tablet }${ dateLetterSpacingUnits.Tablet };`
						: ''
				}
                ${
					dateWordSpacing?.Tablet && dateWordSpacingUnits?.Tablet
						? `word-spacing: ${ dateWordSpacing.Tablet }${ dateWordSpacingUnits.Tablet };`
						: ''
				}
            }
        }@media only screen and (max-width: 767px) {

            ${ wrapper } {
                ${ globalMobileBackgroundNormalStyles }
                ${ declare( 'margin', globalMarginMobileCssStyle ) }
                ${ declare( 'padding', globalPaddingMobileCssStyle ) }
                ${ declare( 'border-width', globalBorderMobileCssStyle ) }
                ${ declare(
					'border-radius',
					globalBorderRadiusMobileCssStyle
				) }
                ${ declare( 'z-index', globalZIndex?.Mobile ) }
            }
            ${ wrapper } .gslider-news-ticker-label {
                ${ declare( 'padding', labelPaddingMobileCssStyle ) }
                ${
					labelFontSize?.Mobile && labelFontSizeUnits?.Mobile
						? `font-size: ${ labelFontSize.Mobile }${ labelFontSizeUnits.Mobile };`
						: ''
				}
                ${
					labelLineHeight?.Mobile && labelLineHeightUnits?.Mobile
						? `line-height: ${ labelLineHeight.Mobile }${ labelLineHeightUnits.Mobile };`
						: ''
				}
                ${
					labelLetterSpacing?.Mobile &&
					labelLetterSpacingUnits?.Mobile
						? `letter-spacing: ${ labelLetterSpacing.Mobile }${ labelLetterSpacingUnits.Mobile };`
						: ''
				}
                ${
					labelWordSpacing?.Mobile && labelWordSpacingUnits?.Mobile
						? `word-spacing: ${ labelWordSpacing.Mobile }${ labelWordSpacingUnits.Mobile };`
						: ''
				}
            }
            ${ wrapper } .gslider-news-ticker-link {
                ${
					headlineFontSize?.Mobile && headlineFontSizeUnits?.Mobile
						? `font-size: ${ headlineFontSize.Mobile }${ headlineFontSizeUnits.Mobile };`
						: ''
				}
                ${
					headlineLineHeight?.Mobile &&
					headlineLineHeightUnits?.Mobile
						? `line-height: ${ headlineLineHeight.Mobile }${ headlineLineHeightUnits.Mobile };`
						: ''
				}
                ${
					headlineLetterSpacing?.Mobile &&
					headlineLetterSpacingUnits?.Mobile
						? `letter-spacing: ${ headlineLetterSpacing.Mobile }${ headlineLetterSpacingUnits.Mobile };`
						: ''
				}
                ${
					headlineWordSpacing?.Mobile &&
					headlineWordSpacingUnits?.Mobile
						? `word-spacing: ${ headlineWordSpacing.Mobile }${ headlineWordSpacingUnits.Mobile };`
						: ''
				}
            }
            ${ wrapper } .gslider-news-ticker-date {
                ${
					dateFontSize?.Mobile && dateFontSizeUnits?.Mobile
						? `font-size: ${ dateFontSize.Mobile }${ dateFontSizeUnits.Mobile };`
						: ''
				}
                ${
					dateLineHeight?.Mobile && dateLineHeightUnits?.Mobile
						? `line-height: ${ dateLineHeight.Mobile }${ dateLineHeightUnits.Mobile };`
						: ''
				}
                ${
					dateLetterSpacing?.Mobile && dateLetterSpacingUnits?.Mobile
						? `letter-spacing: ${ dateLetterSpacing.Mobile }${ dateLetterSpacingUnits.Mobile };`
						: ''
				}
                ${
					dateWordSpacing?.Mobile && dateWordSpacingUnits?.Mobile
						? `word-spacing: ${ dateWordSpacing.Mobile }${ dateWordSpacingUnits.Mobile };`
						: ''
				}
            }
        }
    `;
	/** End All Block Style */

	return newsTickerCSS.replace( /\s+/g, ' ' ).trim();
};

export default generateNewsTickerStyle;
