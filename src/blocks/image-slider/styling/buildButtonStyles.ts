/**
 * Image Slider Block - rules of the look of the slide button
 */

import type { ImageSliderAttributes } from '../types';

/**
 * A rule, or an empty string when it has nothing to say.
 *
 * @param selector     Selector.
 * @param declarations Declarations.
 * @return CSS rule.
 */
const rule = ( selector: string, declarations: string ) =>
	declarations.trim() ? `${ selector } { ${ declarations } }` : '';

const buttonOf = ( blockId: string ) =>
	`.${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-button`;

/**
 * The colors of a button with the focus once more, with more weight. Some themes
 * fill a link that has the focus, and a chosen text color can be lost on that
 * fill. So both colors print as soon as one is chosen, with the colors of
 * `src/carousel/styles/_slide-button.scss` for the other.
 *
 * @param attributes Block attributes.
 * @return CSS rules, or an empty string when no color is chosen.
 */
const buildFocusColors = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		imageButtonColor,
		imageButtonBgColor,
		imageButtonColorHover,
		imageButtonBgColorHover,
	} = attributes;
	const hasHover = imageButtonColorHover || imageButtonBgColorHover;
	if ( ! imageButtonColor && ! imageButtonBgColor && ! hasHover ) {
		return '';
	}
	const focus = `${ buttonOf(
		blockId
	) }.gslider-image-slider-button.gslider-image-slider-button:focus`;
	const color = imageButtonColor || '#1e1e1e';
	const background = imageButtonBgColor || '#fff';

	return `${ rule(
		focus,
		`color: ${ color }; background-color: ${ background };`
	) } ${
		hasHover
			? rule(
					`${ focus }:hover, ${ focus }:focus-visible`,
					`color: ${
						imageButtonColorHover || color
					}; background-color: ${
						imageButtonBgColorHover || background
					};`
			  )
			: ''
	}`;
};

/**
 * The rules of the button.
 *
 * @param attributes Block attributes.
 * @return CSS rules, or an empty string without buttons.
 */
export const buildButtonDesktop = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		enableSlideButtons,
		imageButtonFontFamily,
		imageButtonFontWeight,
		imageButtonFontStyle,
		imageButtonTextTransform,
		imageButtonTextDecoration,
		imageButtonColor,
		imageButtonBgColor,
		imageButtonColorHover,
		imageButtonBgColorHover,
		imageButtonFontSize,
		imageButtonFontSizeUnits,
		imageButtonLineHeight,
		imageButtonLineHeightUnits,
		imageButtonLetterSpacing,
		imageButtonLetterSpacingUnits,
		imageButtonWordSpacing,
		imageButtonWordSpacingUnits,
		imageButtonPaddingDesktopCssStyle,
		imageButtonBorderRadiusDesktopCssStyle,
	} = attributes;
	if ( ! enableSlideButtons ) {
		return '';
	}
	const button = buttonOf( blockId );
	const look = rule(
		button,
		`
		${ imageButtonFontFamily ? `font-family: ${ imageButtonFontFamily };` : '' }
		${ imageButtonFontWeight ? `font-weight: ${ imageButtonFontWeight };` : '' }
		${ imageButtonFontStyle ? `font-style: ${ imageButtonFontStyle };` : '' }
		${
			imageButtonTextTransform
				? `text-transform: ${ imageButtonTextTransform };`
				: ''
		}
		${
			imageButtonTextDecoration
				? `text-decoration: ${ imageButtonTextDecoration };`
				: ''
		}
		${ imageButtonColor ? `color: ${ imageButtonColor };` : '' }
		${ imageButtonBgColor ? `background-color: ${ imageButtonBgColor };` : '' }
		${
			imageButtonFontSize.Desktop && imageButtonFontSizeUnits.Desktop
				? `font-size: ${ imageButtonFontSize.Desktop }${ imageButtonFontSizeUnits.Desktop };`
				: ''
		}
		${
			imageButtonLineHeight.Desktop && imageButtonLineHeightUnits.Desktop
				? `line-height: ${ imageButtonLineHeight.Desktop }${ imageButtonLineHeightUnits.Desktop };`
				: ''
		}
		${
			imageButtonLetterSpacing.Desktop &&
			imageButtonLetterSpacingUnits.Desktop
				? `letter-spacing: ${ imageButtonLetterSpacing.Desktop }${ imageButtonLetterSpacingUnits.Desktop };`
				: ''
		}
		${
			imageButtonWordSpacing.Desktop &&
			imageButtonWordSpacingUnits.Desktop
				? `word-spacing: ${ imageButtonWordSpacing.Desktop }${ imageButtonWordSpacingUnits.Desktop };`
				: ''
		}
		${
			imageButtonPaddingDesktopCssStyle
				? `padding: ${ imageButtonPaddingDesktopCssStyle };`
				: ''
		}
		${
			imageButtonBorderRadiusDesktopCssStyle
				? `border-radius: ${ imageButtonBorderRadiusDesktopCssStyle };`
				: ''
		}
		`
	);
	// Every selector has to start at the block, or the page drops it.
	const hover = rule(
		`${ button }:hover, ${ button }:focus-visible`,
		`
		${ imageButtonColorHover ? `color: ${ imageButtonColorHover };` : '' }
		${
			imageButtonBgColorHover
				? `background-color: ${ imageButtonBgColorHover };`
				: ''
		}
		`
	);

	return `${ look } ${ hover } ${ buildFocusColors( attributes ) }`;
};

/**
 * The rules of the button on tablets.
 *
 * @param attributes Block attributes.
 * @return CSS rules, or an empty string without buttons.
 */
export const buildButtonTablet = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		enableSlideButtons,
		imageButtonFontSize,
		imageButtonFontSizeUnits,
		imageButtonLineHeight,
		imageButtonLineHeightUnits,
		imageButtonLetterSpacing,
		imageButtonLetterSpacingUnits,
		imageButtonWordSpacing,
		imageButtonWordSpacingUnits,
		imageButtonPaddingTabletCssStyle,
		imageButtonBorderRadiusTabletCssStyle,
	} = attributes;
	if ( ! enableSlideButtons ) {
		return '';
	}
	const button = buttonOf( blockId );

	return rule(
		button,
		`
		${
			imageButtonFontSize.Tablet && imageButtonFontSizeUnits.Tablet
				? `font-size: ${ imageButtonFontSize.Tablet }${ imageButtonFontSizeUnits.Tablet };`
				: ''
		}
		${
			imageButtonLineHeight.Tablet && imageButtonLineHeightUnits.Tablet
				? `line-height: ${ imageButtonLineHeight.Tablet }${ imageButtonLineHeightUnits.Tablet };`
				: ''
		}
		${
			imageButtonLetterSpacing.Tablet &&
			imageButtonLetterSpacingUnits.Tablet
				? `letter-spacing: ${ imageButtonLetterSpacing.Tablet }${ imageButtonLetterSpacingUnits.Tablet };`
				: ''
		}
		${
			imageButtonWordSpacing.Tablet && imageButtonWordSpacingUnits.Tablet
				? `word-spacing: ${ imageButtonWordSpacing.Tablet }${ imageButtonWordSpacingUnits.Tablet };`
				: ''
		}
		${
			imageButtonPaddingTabletCssStyle
				? `padding: ${ imageButtonPaddingTabletCssStyle };`
				: ''
		}
		${
			imageButtonBorderRadiusTabletCssStyle
				? `border-radius: ${ imageButtonBorderRadiusTabletCssStyle };`
				: ''
		}
		`
	);
};

/**
 * The rules of the button on phones.
 *
 * @param attributes Block attributes.
 * @return CSS rules, or an empty string without buttons.
 */
export const buildButtonMobile = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		enableSlideButtons,
		imageButtonFontSize,
		imageButtonFontSizeUnits,
		imageButtonLineHeight,
		imageButtonLineHeightUnits,
		imageButtonLetterSpacing,
		imageButtonLetterSpacingUnits,
		imageButtonWordSpacing,
		imageButtonWordSpacingUnits,
		imageButtonPaddingMobileCssStyle,
		imageButtonBorderRadiusMobileCssStyle,
	} = attributes;
	if ( ! enableSlideButtons ) {
		return '';
	}
	const button = buttonOf( blockId );

	return rule(
		button,
		`
		${
			imageButtonFontSize.Mobile && imageButtonFontSizeUnits.Mobile
				? `font-size: ${ imageButtonFontSize.Mobile }${ imageButtonFontSizeUnits.Mobile };`
				: ''
		}
		${
			imageButtonLineHeight.Mobile && imageButtonLineHeightUnits.Mobile
				? `line-height: ${ imageButtonLineHeight.Mobile }${ imageButtonLineHeightUnits.Mobile };`
				: ''
		}
		${
			imageButtonLetterSpacing.Mobile &&
			imageButtonLetterSpacingUnits.Mobile
				? `letter-spacing: ${ imageButtonLetterSpacing.Mobile }${ imageButtonLetterSpacingUnits.Mobile };`
				: ''
		}
		${
			imageButtonWordSpacing.Mobile && imageButtonWordSpacingUnits.Mobile
				? `word-spacing: ${ imageButtonWordSpacing.Mobile }${ imageButtonWordSpacingUnits.Mobile };`
				: ''
		}
		${
			imageButtonPaddingMobileCssStyle
				? `padding: ${ imageButtonPaddingMobileCssStyle };`
				: ''
		}
		${
			imageButtonBorderRadiusMobileCssStyle
				? `border-radius: ${ imageButtonBorderRadiusMobileCssStyle };`
				: ''
		}
		`
	);
};
