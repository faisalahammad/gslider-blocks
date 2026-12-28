/**
 * Element visibility, Taxonomies, Author Meta, Date, and Read More CSS builders.
 */

import {
	buildFlexJustify,
	buildReadMoreIconHoverTransform,
	toTextAlign,
} from '@Carousel/styling/styleHelpers';
import type { Device, LabelAttribute, PostCarouselAttributes } from '../types';

/**
 * Get post category typography styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getPostCategoryTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.postCategoryFontFamily
				? `font-family: ${ attributes.postCategoryFontFamily };`
				: ''
		}
		${
			attributes.postCategoryFontSize?.[ device ] &&
			attributes.postCategoryFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.postCategoryFontSize[ device ] }${ attributes.postCategoryFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.postCategoryFontWeight
				? `font-weight: ${ attributes.postCategoryFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.postCategoryFontStyle
				? `font-style: ${ attributes.postCategoryFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.postCategoryTextTransform
				? `text-transform: ${ attributes.postCategoryTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.postCategoryTextDecoration
				? `text-decoration: ${ attributes.postCategoryTextDecoration };`
				: ''
		}
		${
			attributes.postCategoryLineHeight?.[ device ] &&
			attributes.postCategoryLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.postCategoryLineHeight[ device ] }${ attributes.postCategoryLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.postCategoryLetterSpacing?.[ device ] &&
			attributes.postCategoryLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.postCategoryLetterSpacing[ device ] }${ attributes.postCategoryLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.postCategoryWordSpacing?.[ device ] &&
			attributes.postCategoryWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.postCategoryWordSpacing[ device ] }${ attributes.postCategoryWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Get post category background normal styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getPostCategoryBackgroundNormalStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.postCategoryNormalBackgroundType;
	const bgColor = attributes.postCategoryNormalClassicColor;
	const bgGradient = attributes.postCategoryNormalGradientColor;
	const customGradient =
		attributes.postCategoryNormalCustomGradientInputValue;
	const customGradientEnabled =
		attributes.postCategoryNormalCustomGradientSwitcher;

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
 * Get post category background hover styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getPostCategoryBackgroundHoverStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.postCategoryHoverBackgroundType;
	const bgColor = attributes.postCategoryHoverClassicColor;
	const bgGradient = attributes.postCategoryHoverGradientColor;
	const customGradient = attributes.postCategoryHoverCustomGradientInputValue;
	const customGradientEnabled =
		attributes.postCategoryHoverCustomGradientSwitcher;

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
 * Get post tag typography styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getPostTagTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.postTagFontFamily
				? `font-family: ${ attributes.postTagFontFamily };`
				: ''
		}
		${
			attributes.postTagFontSize?.[ device ] &&
			attributes.postTagFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.postTagFontSize[ device ] }${ attributes.postTagFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.postTagFontWeight
				? `font-weight: ${ attributes.postTagFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.postTagFontStyle
				? `font-style: ${ attributes.postTagFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.postTagTextTransform
				? `text-transform: ${ attributes.postTagTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.postTagTextDecoration
				? `text-decoration: ${ attributes.postTagTextDecoration };`
				: ''
		}
		${
			attributes.postTagLineHeight?.[ device ] &&
			attributes.postTagLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.postTagLineHeight[ device ] }${ attributes.postTagLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.postTagLetterSpacing?.[ device ] &&
			attributes.postTagLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.postTagLetterSpacing[ device ] }${ attributes.postTagLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.postTagWordSpacing?.[ device ] &&
			attributes.postTagWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.postTagWordSpacing[ device ] }${ attributes.postTagWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Get post tag background normal styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getPostTagBackgroundNormalStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.postTagNormalBackgroundType;
	const bgColor = attributes.postTagNormalClassicColor;
	const bgGradient = attributes.postTagNormalGradientColor;
	const customGradient = attributes.postTagNormalCustomGradientInputValue;
	const customGradientEnabled =
		attributes.postTagNormalCustomGradientSwitcher;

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
 * Get post tag background hover styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getPostTagBackgroundHoverStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.postTagHoverBackgroundType;
	const bgColor = attributes.postTagHoverClassicColor;
	const bgGradient = attributes.postTagHoverGradientColor;
	const customGradient = attributes.postTagHoverCustomGradientInputValue;
	const customGradientEnabled = attributes.postTagHoverCustomGradientSwitcher;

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
 * Get author name typography styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getAuthorNameTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.authorNameFontFamily
				? `font-family: ${ attributes.authorNameFontFamily };`
				: ''
		}
		${
			attributes.authorNameFontSize?.[ device ] &&
			attributes.authorNameFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.authorNameFontSize[ device ] }${ attributes.authorNameFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.authorNameFontWeight
				? `font-weight: ${ attributes.authorNameFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.authorNameFontStyle
				? `font-style: ${ attributes.authorNameFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.authorNameTextTransform
				? `text-transform: ${ attributes.authorNameTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.authorNameTextDecoration
				? `text-decoration: ${ attributes.authorNameTextDecoration };`
				: ''
		}
		${
			attributes.authorNameLineHeight?.[ device ] &&
			attributes.authorNameLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.authorNameLineHeight[ device ] }${ attributes.authorNameLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.authorNameLetterSpacing?.[ device ] &&
			attributes.authorNameLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.authorNameLetterSpacing[ device ] }${ attributes.authorNameLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.authorNameWordSpacing?.[ device ] &&
			attributes.authorNameWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.authorNameWordSpacing[ device ] }${ attributes.authorNameWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Get post date typography styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getPostDateTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.postDateFontFamily
				? `font-family: ${ attributes.postDateFontFamily };`
				: ''
		}
		${
			attributes.postDateFontSize?.[ device ] &&
			attributes.postDateFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.postDateFontSize[ device ] }${ attributes.postDateFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.postDateFontWeight
				? `font-weight: ${ attributes.postDateFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.postDateFontStyle
				? `font-style: ${ attributes.postDateFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.postDateTextTransform
				? `text-transform: ${ attributes.postDateTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.postDateTextDecoration
				? `text-decoration: ${ attributes.postDateTextDecoration };`
				: ''
		}
		${
			attributes.postDateLineHeight?.[ device ] &&
			attributes.postDateLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.postDateLineHeight[ device ] }${ attributes.postDateLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.postDateLetterSpacing?.[ device ] &&
			attributes.postDateLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.postDateLetterSpacing[ device ] }${ attributes.postDateLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.postDateWordSpacing?.[ device ] &&
			attributes.postDateWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.postDateWordSpacing[ device ] }${ attributes.postDateWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Get read more button typography styles
 *
 * @param attributes              Block attributes.
 * @param device                  `Desktop`, `Tablet` or `Mobile`.
 * @param textDecorationImportant Whether text-decoration gets !important.
 * @return Declarations.
 */
const getReadMoreButtonTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device,
	textDecorationImportant = false
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.readMoreButtonFontFamily
				? `font-family: ${ attributes.readMoreButtonFontFamily };`
				: ''
		}
		${
			attributes.readMoreButtonFontSize?.[ device ] &&
			attributes.readMoreButtonFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.readMoreButtonFontSize[ device ] }${ attributes.readMoreButtonFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.readMoreButtonFontWeight
				? `font-weight: ${ attributes.readMoreButtonFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.readMoreButtonFontStyle
				? `font-style: ${ attributes.readMoreButtonFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.readMoreButtonTextTransform
				? `text-transform: ${ attributes.readMoreButtonTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.readMoreButtonTextDecoration
				? `text-decoration: ${
						attributes.readMoreButtonTextDecoration
				  }${ textDecorationImportant ? ' !important' : '' };`
				: ''
		}
		${
			attributes.readMoreButtonLineHeight?.[ device ] &&
			attributes.readMoreButtonLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.readMoreButtonLineHeight[ device ] }${ attributes.readMoreButtonLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.readMoreButtonLetterSpacing?.[ device ] &&
			attributes.readMoreButtonLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.readMoreButtonLetterSpacing[ device ] }${ attributes.readMoreButtonLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.readMoreButtonWordSpacing?.[ device ] &&
			attributes.readMoreButtonWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.readMoreButtonWordSpacing[ device ] }${ attributes.readMoreButtonWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Get read more button background normal styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getReadMoreButtonBackgroundNormalStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.readMoreButtonNormalBackgroundType;
	const bgColor = attributes.readMoreButtonNormalClassicColor;
	const bgGradient = attributes.readMoreButtonNormalGradientColor;
	const customGradient =
		attributes.readMoreButtonNormalCustomGradientInputValue;
	const customGradientEnabled =
		attributes.readMoreButtonNormalCustomGradientSwitcher;

	if ( bgType === 'gradient' ) {
		let resolved = bgColor;
		if ( customGradientEnabled && customGradient ) {
			resolved = customGradient;
		} else if ( bgGradient ) {
			resolved = bgGradient;
		}
		return `background: ${ resolved };`;
	}

	return bgColor ? `background: ${ bgColor };` : '';
};

/**
 * Get read more button background hover styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getReadMoreButtonBackgroundHoverStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.readMoreButtonHoverBackgroundType;
	const bgColor = attributes.readMoreButtonHoverClassicColor;
	const bgGradient = attributes.readMoreButtonHoverGradientColor;
	const customGradient =
		attributes.readMoreButtonHoverCustomGradientInputValue;
	const customGradientEnabled =
		attributes.readMoreButtonHoverCustomGradientSwitcher;

	if ( bgType === 'gradient' ) {
		let resolved = bgColor;
		if ( customGradientEnabled && customGradient ) {
			resolved = customGradient;
		} else if ( bgGradient ) {
			resolved = bgGradient;
		}
		return `background: ${ resolved };`;
	}

	return bgColor ? `background: ${ bgColor };` : '';
};

/**
 * Get read more button icon background normal styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getReadMoreButtonIconBackgroundNormalStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.readMoreButtonIconNormalBackgroundType;
	const bgColor = attributes.readMoreButtonIconNormalClassicColor;
	const bgGradient = attributes.readMoreButtonIconNormalGradientColor;
	const customGradient =
		attributes.readMoreButtonIconNormalCustomGradientInputValue;
	const customGradientEnabled =
		attributes.readMoreButtonIconNormalCustomGradientSwitcher;

	if ( bgType === 'gradient' ) {
		let resolved = bgColor;
		if ( customGradientEnabled && customGradient ) {
			resolved = customGradient;
		} else if ( bgGradient ) {
			resolved = bgGradient;
		}
		return `background: ${ resolved };`;
	}

	return bgColor ? `background: ${ bgColor };` : '';
};

/**
 * Get read more button icon background hover styles
 *
 * @param attributes Block attributes.
 * @return Declaration or an empty string.
 */
const getReadMoreButtonIconBackgroundHoverStyles = (
	attributes: PostCarouselAttributes
) => {
	const bgType = attributes.readMoreButtonIconHoverBackgroundType;
	const bgColor = attributes.readMoreButtonIconHoverClassicColor;
	const bgGradient = attributes.readMoreButtonIconHoverGradientColor;
	const customGradient =
		attributes.readMoreButtonIconHoverCustomGradientInputValue;
	const customGradientEnabled =
		attributes.readMoreButtonIconHoverCustomGradientSwitcher;

	if ( bgType === 'gradient' ) {
		let resolved = bgColor;
		if ( customGradientEnabled && customGradient ) {
			resolved = customGradient;
		} else if ( bgGradient ) {
			resolved = bgGradient;
		}
		return `background: ${ resolved };`;
	}

	return bgColor ? `background: ${ bgColor };` : '';
};

/**
 * Build responsive show/hide display rules for card elements.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildElementVisibilityStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		showPostTitle,
		showExcerpt,
		showMeta,
		showMetaAuthor,
		showMetaAvatar,
		showMetaDate,
	} = attributes;

	return `
        .${ blockId } .gslider-post-carousel-title-wrapper {
            display: ${ showPostTitle?.[ device ] ? 'block' : 'none' };
        }

        .${ blockId } .gslider-post-carousel-excerpt-wrapper {
            display: ${ showExcerpt?.[ device ] ? 'block' : 'none' };
        }

        .${ blockId } .gslider-post-carousel-meta {
            display: ${ showMeta?.[ device ] ? 'flex' : 'none' };
        }

        .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper {
            display: ${ showMetaAuthor?.[ device ] ?? true ? 'flex' : 'none' };
        }

        .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper .gslider-post-author-avatar-wrapper {
            display: ${ showMetaAvatar?.[ device ] ?? true ? 'flex' : 'none' };
        }

        .${ blockId } .gslider-post-carousel-meta .gslider-post-date-wrapper {
            display: ${ showMetaDate?.[ device ] ?? true ? 'flex' : 'none' };
        }
	`;
};

/**
 * Pull the categories or tags out by the padding of their chips, so that the
 * text lines up with the title below it. Only in the split and timeline cards,
 * where a chip without a look of its own reads as a plain label. A chip with a
 * background, border or shadow, or a margin the user set, stays where it is.
 *
 * @param attributes Block attributes.
 * @param prefix     `postCategory` or `postTag`.
 * @param device     Target device breakpoint.
 * @return CSS declarations.
 */
const buildLabelAlignment = (
	attributes: PostCarouselAttributes,
	prefix: 'postCategory' | 'postTag',
	device: Device
) => {
	const get = ( name: LabelAttribute ) =>
		attributes[ `${ prefix }${ name }` ];
	// A margin set for a wider screen also applies on this one.
	const widths: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];
	const hasOwnMargin = widths
		.slice( 0, widths.indexOf( device ) + 1 )
		.some( ( each ) => get( `${ each }MarginCssStyle` ) );
	if (
		! [ 'horizontal', 'timeline' ].includes( attributes.postLayoutMode ) ||
		hasOwnMargin ||
		get( 'NormalBackgroundType' ) === 'gradient' ||
		get( 'NormalClassicColor' ) ||
		( get( 'Border' ) && get( 'Border' ) !== 'none' ) ||
		get( 'BoxShadowCssValue' )
	) {
		return '';
	}
	const [ , right, , left ] = (
		get( `Item${ device }PaddingCssStyle` ) || ''
	).split( ' ' );
	return left && right
		? `margin-left: calc(-1 * ${ left }); margin-right: calc(-1 * ${ right });`
		: '';
};

/**
 * Where the free space of an equal-height split card goes. With several cards
 * side by side it goes above the meta row, so the rows line up across them
 * (_card-base.scss). One card at a time has nothing to line up with: its text
 * stays together in the middle beside the photo. On phones the text is under
 * the photo and starts at the top.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildCardFooterStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		postLayoutMode,
		carouselMode,
		carouselPerColumn,
		desktopGridColumns,
	} = attributes;
	// The desktop grid of the mobile-only mode has a column count of its own.
	const columnsOn = ( each: Device ) =>
		carouselMode === 'mobile-only' && each === 'Desktop'
			? desktopGridColumns ?? 3
			: carouselPerColumn?.[ each ];
	const isSingle = ( each: Device ) =>
		each !== 'Mobile' && Number( columnsOn( each ) ) === 1;
	if (
		postLayoutMode !== 'horizontal' ||
		! ( isSingle( 'Desktop' ) || isSingle( 'Tablet' ) )
	) {
		return '';
	}
	return `
        .${ blockId } {
            --gslider-post-footer-space: ${ isSingle( device ) ? '0' : 'auto' };
        }
	`;
};

/**
 * Build CSS rules for the categories container and its chips.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildCategoryStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const { blockId, showTaxonomy } = attributes;
	const isDesktop = device === 'Desktop';
	const align = attributes.postCategoryAlign?.[ device ];
	const gap = attributes.postCategoryGap?.[ device ];
	const gapUnit = attributes.postCategoryGapUnits?.[ device ];
	const margin = {
		Desktop: attributes.postCategoryDesktopMarginCssStyle,
		Tablet: attributes.postCategoryTabletMarginCssStyle,
		Mobile: attributes.postCategoryMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.postCategoryDesktopPaddingCssStyle,
		Tablet: attributes.postCategoryTabletPaddingCssStyle,
		Mobile: attributes.postCategoryMobilePaddingCssStyle,
	}[ device ];
	const itemPadding = {
		Desktop: attributes.postCategoryItemDesktopPaddingCssStyle,
		Tablet: attributes.postCategoryItemTabletPaddingCssStyle,
		Mobile: attributes.postCategoryItemMobilePaddingCssStyle,
	}[ device ];
	const borderWidth = {
		Desktop: attributes.postCategoryBorderDesktopCssStyle,
		Tablet: attributes.postCategoryBorderTabletCssStyle,
		Mobile: attributes.postCategoryBorderMobileCssStyle,
	}[ device ];
	const borderRadius = {
		Desktop: attributes.postCategoryBorderRadiusDesktopCssStyle,
		Tablet: attributes.postCategoryBorderRadiusTabletCssStyle,
		Mobile: attributes.postCategoryBorderRadiusMobileCssStyle,
	}[ device ];

	if ( ! isDesktop ) {
		return `
            .${ blockId } .gslider-post-carousel-categories {
                display: ${ showTaxonomy?.[ device ] ? 'flex' : 'none' };
                ${ buildFlexJustify( align ) }
                ${ gap ? `gap: ${ gap }${ gapUnit };` : '' }
                ${ margin ? `margin: ${ margin };` : '' }
                ${ buildLabelAlignment( attributes, 'postCategory', device ) }
                ${ padding ? `padding: ${ padding };` : '' }
            }

            .${ blockId } .gslider-post-carousel-categories span {
                ${ getPostCategoryTypographyStyles( attributes, device ) }
                ${ itemPadding ? `padding: ${ itemPadding };` : '' }
                ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
                ${
					borderRadius
						? `border-radius: ${ borderRadius } !important;`
						: ''
				}
            }
		`;
	}

	const bgNormal = getPostCategoryBackgroundNormalStyles( attributes );
	const bgHover = getPostCategoryBackgroundHoverStyles( attributes );
	const color = attributes.postCategoryColor;
	const colorHover = attributes.postCategoryColorHover;
	const border = attributes.postCategoryBorder;
	const borderColor = attributes.postCategoryBorderColor;
	const borderHoverColor = attributes.postCategoryBorderHoverColor;
	const boxShadow = attributes.postCategoryBoxShadowCssValue;
	const boxShadowHover = attributes.postCategoryBoxShadowHoverCssValue;

	return `
        .${ blockId } .gslider-post-carousel-categories {
            display: ${ showTaxonomy?.Desktop ? 'flex' : 'none' };
            flex-wrap: wrap;
            ${ buildFlexJustify( align ) }
            ${ gap ? `gap: ${ gap }${ gapUnit };` : '' }
            ${ margin ? `margin: ${ margin };` : '' }
            ${ buildLabelAlignment( attributes, 'postCategory', device ) }
            ${ padding ? `padding: ${ padding };` : '' }
        }

        .${ blockId } .gslider-post-carousel-categories span {
            ${ bgNormal }
            ${ color ? `color: ${ color };` : '' }
            ${ getPostCategoryTypographyStyles( attributes, 'Desktop' ) }
            ${ itemPadding ? `padding: ${ itemPadding };` : '' }
            ${ border ? `border: ${ border };` : '' }
            ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
            ${
				borderRadius
					? `border-radius: ${ borderRadius } !important;`
					: ''
			}
            ${ borderColor ? `border-color: ${ borderColor };` : '' }
            ${ boxShadow ? `box-shadow: ${ boxShadow } !important;` : '' }
            display: inline-flex;
            align-items: center;
            transition: all .3s ease-in-out;
        }

        .${ blockId } .gslider-post-carousel-categories span:hover {
            ${ bgHover }
            ${ colorHover ? `color: ${ colorHover };` : '' }
            ${ borderHoverColor ? `border-color: ${ borderHoverColor };` : '' }
            ${
				boxShadowHover
					? `box-shadow: ${ boxShadowHover } !important;`
					: ''
			}
        }

        .${ blockId } .gslider-post-carousel-categories span a {
            ${ color ? `color: ${ color };` : '' }
            transition: all .3s ease-in-out;
            text-decoration: none;
        }

        .${ blockId } .gslider-post-carousel-categories span:hover a {
            ${ colorHover ? `color: ${ colorHover };` : '' }
        }
	`;
};

/**
 * Build CSS rules for the tags container and its chips.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildTagStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const { blockId, showTaxonomy } = attributes;
	const isDesktop = device === 'Desktop';
	const align = attributes.postTagAlign?.[ device ];
	const gap = attributes.postTagGap?.[ device ];
	const gapUnit = attributes.postTagGapUnits?.[ device ];
	const margin = {
		Desktop: attributes.postTagDesktopMarginCssStyle,
		Tablet: attributes.postTagTabletMarginCssStyle,
		Mobile: attributes.postTagMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.postTagDesktopPaddingCssStyle,
		Tablet: attributes.postTagTabletPaddingCssStyle,
		Mobile: attributes.postTagMobilePaddingCssStyle,
	}[ device ];
	const itemPadding = {
		Desktop: attributes.postTagItemDesktopPaddingCssStyle,
		Tablet: attributes.postTagItemTabletPaddingCssStyle,
		Mobile: attributes.postTagItemMobilePaddingCssStyle,
	}[ device ];
	const borderWidth = {
		Desktop: attributes.postTagBorderDesktopCssStyle,
		Tablet: attributes.postTagBorderTabletCssStyle,
		Mobile: attributes.postTagBorderMobileCssStyle,
	}[ device ];
	const borderRadius = {
		Desktop: attributes.postTagBorderRadiusDesktopCssStyle,
		Tablet: attributes.postTagBorderRadiusTabletCssStyle,
		Mobile: attributes.postTagBorderRadiusMobileCssStyle,
	}[ device ];

	if ( ! isDesktop ) {
		return `
            .${ blockId } .gslider-post-carousel-tags {
                display: ${ showTaxonomy?.[ device ] ? 'flex' : 'none' };
                ${ buildFlexJustify( align ) }
                ${ gap ? `gap: ${ gap }${ gapUnit };` : '' }
                ${ margin ? `margin: ${ margin };` : '' }
                ${ buildLabelAlignment( attributes, 'postTag', device ) }
                ${ padding ? `padding: ${ padding };` : '' }
            }

            .${ blockId } .gslider-post-carousel-tags span {
                ${ getPostTagTypographyStyles( attributes, device ) }
                ${ itemPadding ? `padding: ${ itemPadding };` : '' }
                ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
                ${
					borderRadius
						? `border-radius: ${ borderRadius } !important;`
						: ''
				}
            }
		`;
	}

	const bgNormal = getPostTagBackgroundNormalStyles( attributes );
	const bgHover = getPostTagBackgroundHoverStyles( attributes );
	const color = attributes.postTagColor;
	const colorHover = attributes.postTagColorHover;
	const border = attributes.postTagBorder;
	const borderColor = attributes.postTagBorderColor;
	const borderHoverColor = attributes.postTagBorderHoverColor;
	const boxShadow = attributes.postTagBoxShadowCssValue;
	const boxShadowHover = attributes.postTagBoxShadowHoverCssValue;

	return `
        .${ blockId } .gslider-post-carousel-tags {
            display: ${ showTaxonomy?.Desktop ? 'flex' : 'none' };
            flex-wrap: wrap;
            ${ buildFlexJustify( align ) }
            ${ gap ? `gap: ${ gap }${ gapUnit };` : '' }
            ${ margin ? `margin: ${ margin };` : '' }
            ${ buildLabelAlignment( attributes, 'postTag', device ) }
            ${ padding ? `padding: ${ padding };` : '' }
        }

        .${ blockId } .gslider-post-carousel-tags span {
            ${ bgNormal }
            ${ color ? `color: ${ color };` : '' }
            ${ getPostTagTypographyStyles( attributes, 'Desktop' ) }
            ${ itemPadding ? `padding: ${ itemPadding };` : '' }
            ${ border ? `border: ${ border };` : '' }
            ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
            ${
				borderRadius
					? `border-radius: ${ borderRadius } !important;`
					: ''
			}
            ${ borderColor ? `border-color: ${ borderColor };` : '' }
            ${ boxShadow ? `box-shadow: ${ boxShadow } !important;` : '' }
            display: inline-flex;
            align-items: center;
            transition: all .3s ease-in-out;
        }

        .${ blockId } .gslider-post-carousel-tags span:hover {
            ${ bgHover }
            ${ colorHover ? `color: ${ colorHover };` : '' }
            ${ borderHoverColor ? `border-color: ${ borderHoverColor };` : '' }
            ${
				boxShadowHover
					? `box-shadow: ${ boxShadowHover } !important;`
					: ''
			}
        }

        .${ blockId } .gslider-post-carousel-tags span a {
            ${ color ? `color: ${ color };` : '' }
            transition: all .3s ease-in-out;
            text-decoration: none;
        }

        .${ blockId } .gslider-post-carousel-tags span:hover a {
            ${ colorHover ? `color: ${ colorHover };` : '' }
        }
	`;
};

/**
 * Build Author Avatar image CSS rules.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildAuthorImageStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		authorImageSize,
		authorImageSizeUnits,
		authorImageBorder,
		authorImageBorderColor,
		authorImageBorderHoverColor,
	} = attributes;

	const isDesktop = device === 'Desktop';
	const size = authorImageSize?.[ device ];
	const sizeUnit = authorImageSizeUnits?.[ device ] || 'px';
	const borderWidth = {
		Desktop: attributes.authorImageDesktopBorderWidthCssStyle,
		Tablet: attributes.authorImageTabletBorderWidthCssStyle,
		Mobile: attributes.authorImageMobileBorderWidthCssStyle,
	}[ device ];
	const borderRadius = {
		Desktop: attributes.authorImageDesktopBorderRadiusCssStyle,
		Tablet: attributes.authorImageTabletBorderRadiusCssStyle,
		Mobile: attributes.authorImageMobileBorderRadiusCssStyle,
	}[ device ];
	const margin = {
		Desktop: attributes.authorImageDesktopMarginCssStyle,
		Tablet: attributes.authorImageTabletMarginCssStyle,
		Mobile: attributes.authorImageMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.authorImageDesktopPaddingCssStyle,
		Tablet: attributes.authorImageTabletPaddingCssStyle,
		Mobile: attributes.authorImageMobilePaddingCssStyle,
	}[ device ];

	if ( ! isDesktop ) {
		return `
            .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper .gslider-post-author-avatar-wrapper {
                ${ size ? `width: ${ size }${ sizeUnit };` : '' }
                ${ size ? `height: ${ size }${ sizeUnit };` : '' }
                ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
                ${ borderRadius ? `border-radius: ${ borderRadius };` : '' }
                ${ margin ? `margin: ${ margin };` : '' }
                ${ padding ? `padding: ${ padding };` : '' }
            }
		`;
	}

	return `
        .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper .gslider-post-author-avatar-wrapper {
            ${ size ? `width: ${ size }${ sizeUnit };` : '' }
            ${ size ? `height: ${ size }${ sizeUnit };` : '' }
            ${
				authorImageBorder !== 'none'
					? `border-style: ${ authorImageBorder };`
					: ''
			}
            ${ borderWidth ? `border-width: ${ borderWidth };` : '' }
            ${
				authorImageBorderColor
					? `border-color: ${ authorImageBorderColor };`
					: ''
			}
            ${ borderRadius ? `border-radius: ${ borderRadius };` : '' }
            ${ margin ? `margin: ${ margin };` : '' }
            ${ padding ? `padding: ${ padding };` : '' }
            overflow: hidden;
            transition: all 0.3s ease-in-out;
        }
        .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper .gslider-post-author-avatar {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }
        .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper:hover .gslider-post-author-avatar-wrapper {
            ${
				authorImageBorderHoverColor
					? `border-color: ${ authorImageBorderHoverColor };`
					: ''
			}
        }
	`;
};

/**
 * Build Author Name CSS rules.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildAuthorNameStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const { blockId, authorNameColor, authorNameColorHover } = attributes;
	const isDesktop = device === 'Desktop';
	const margin = {
		Desktop: attributes.authorNameDesktopMarginCssStyle,
		Tablet: attributes.authorNameTabletMarginCssStyle,
		Mobile: attributes.authorNameMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.authorNameDesktopPaddingCssStyle,
		Tablet: attributes.authorNameTabletPaddingCssStyle,
		Mobile: attributes.authorNameMobilePaddingCssStyle,
	}[ device ];

	return `
        .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper .gslider-post-author {
            ${ getAuthorNameTypographyStyles( attributes, device ) }
            ${
				isDesktop && authorNameColor
					? `color: ${ authorNameColor };`
					: ''
			}
            ${ margin ? `margin: ${ margin };` : '' }
            ${ padding ? `padding: ${ padding };` : '' }
            ${ isDesktop ? 'transition: all 0.3s ease-in-out;' : '' }
        }
        ${
			isDesktop
				? `
            .${ blockId } .gslider-post-carousel-meta .gslider-post-author-wrapper:hover .gslider-post-author {
                ${
					authorNameColorHover
						? `color: ${ authorNameColorHover };`
						: ''
				}
            }
        `
				: ''
		}
	`;
};

/**
 * Build Post Date CSS rules.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildPostDateStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const { blockId, postDateColor, postDateColorHover } = attributes;
	const isDesktop = device === 'Desktop';
	const margin = {
		Desktop: attributes.postDateDesktopMarginCssStyle,
		Tablet: attributes.postDateTabletMarginCssStyle,
		Mobile: attributes.postDateMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.postDateDesktopPaddingCssStyle,
		Tablet: attributes.postDateTabletPaddingCssStyle,
		Mobile: attributes.postDateMobilePaddingCssStyle,
	}[ device ];

	return `
        .${ blockId } .gslider-post-carousel-meta .gslider-post-date-wrapper {
            ${ margin ? `margin: ${ margin };` : '' }
            ${ padding ? `padding: ${ padding };` : '' }
            ${ isDesktop ? 'transition: all 0.3s ease-in-out;' : '' }
        }
        .${ blockId } .gslider-post-carousel-meta .gslider-post-date-wrapper .gslider-post-date {
            ${ getPostDateTypographyStyles( attributes, device ) }
            ${ isDesktop && postDateColor ? `color: ${ postDateColor };` : '' }
            ${ isDesktop ? 'transition: all 0.3s ease-in-out;' : '' }
        }
        ${
			isDesktop && postDateColorHover
				? `
            .${ blockId } .gslider-post-carousel-meta .gslider-post-date-wrapper:hover .gslider-post-date {
                color: ${ postDateColorHover };
            }
        `
				: ''
		}
	`;
};

/**
 * Resolve Read More button hover transform/animation declaration on Desktop.
 *
 * @param animation Active hover animation key.
 * @return CSS rule declaration.
 */
const buildReadMoreHoverAnimRule = ( animation: string ) => {
	switch ( animation ) {
		case 'grow':
			return 'transform: scale(1.05);';
		case 'shrink':
			return 'transform: scale(0.95);';
		case 'float':
			return 'transform: translateY(-5px);';
		case 'shift-right':
			return 'transform: translateX(6px);';
		case 'pulse':
			return 'animation: gsliderPulse 1s infinite ease-in-out;';
		default:
			return '';
	}
};

/**
 * Build Read More Button and Icon CSS rules.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildReadMoreStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		showReadMoreButton,
		readMoreButtonAlign,
		readMoreButtonColor,
		readMoreButtonColorHover,
		readMoreButtonBorder,
		readMoreButtonBorderColor,
		readMoreButtonBorderHoverColor,
		readMoreButtonBoxShadowCssValue,
		readMoreButtonBoxShadowHoverCssValue,
		readMoreButtonWidth,
		readMoreButtonHoverAnimation,
		readMoreButtonIconGap,
		readMoreButtonIconGapUnits,
		readMoreButtonIconWidth,
		readMoreButtonIconWidthUnits,
		readMoreButtonIconHeight,
		readMoreButtonIconHeightUnits,
		readMoreButtonIconSize,
		readMoreButtonIconSizeUnits,
		readMoreButtonIconBorder,
		readMoreButtonIconBorderColor,
		readMoreButtonIconBorderHoverColor,
		readMoreButtonIconBoxShadowCssValue,
		readMoreButtonIconBoxShadowHoverCssValue,
		readMoreButtonIconRotation,
		readMoreButtonIconColor,
		readMoreButtonIconColorHover,
	} = attributes;

	const isDesktop = device === 'Desktop';
	const btnMargin = {
		Desktop: attributes.readMoreButtonDesktopMarginCssStyle,
		Tablet: attributes.readMoreButtonTabletMarginCssStyle,
		Mobile: attributes.readMoreButtonMobileMarginCssStyle,
	}[ device ];
	const btnBorderWidth = {
		Desktop: attributes.readMoreButtonDesktopBorderCssStyle,
		Tablet: attributes.readMoreButtonTabletBorderCssStyle,
		Mobile: attributes.readMoreButtonMobileBorderCssStyle,
	}[ device ];
	const btnBorderRadius = {
		Desktop: attributes.readMoreButtonDesktopBorderRadiusCssStyle,
		Tablet: attributes.readMoreButtonTabletBorderRadiusCssStyle,
		Mobile: attributes.readMoreButtonMobileBorderRadiusCssStyle,
	}[ device ];
	const btnPadding = {
		Desktop: attributes.readMoreButtonDesktopPaddingCssStyle,
		Tablet: attributes.readMoreButtonTabletPaddingCssStyle,
		Mobile: attributes.readMoreButtonMobilePaddingCssStyle,
	}[ device ];

	const iconBorderWidth = {
		Desktop: attributes.readMoreButtonIconDesktopBorderCssStyle,
		Tablet: attributes.readMoreButtonIconTabletBorderCssStyle,
		Mobile: attributes.readMoreButtonIconMobileBorderCssStyle,
	}[ device ];
	const iconBorderRadius = {
		Desktop: attributes.readMoreButtonIconDesktopBorderRadiusCssStyle,
		Tablet: attributes.readMoreButtonIconTabletBorderRadiusCssStyle,
		Mobile: attributes.readMoreButtonIconMobileBorderRadiusCssStyle,
	}[ device ];
	const iconGap = readMoreButtonIconGap?.[ device ]
		? `gap: ${ readMoreButtonIconGap[ device ] }${ readMoreButtonIconGapUnits[ device ] };`
		: '';
	const iconWidth = readMoreButtonIconWidth[ device ]
		? `width: ${ readMoreButtonIconWidth[ device ] }${ readMoreButtonIconWidthUnits[ device ] };`
		: '';
	const iconHeight = readMoreButtonIconHeight[ device ]
		? `height: ${ readMoreButtonIconHeight[ device ] }${ readMoreButtonIconHeightUnits[ device ] };`
		: '';
	const iconSizeWidth = readMoreButtonIconSize[ device ]
		? `width: ${ readMoreButtonIconSize[ device ] }${ readMoreButtonIconSizeUnits[ device ] };`
		: '';
	const iconSizeHeight = readMoreButtonIconSize[ device ]
		? `height: ${ readMoreButtonIconSize[ device ] }${ readMoreButtonIconSizeUnits[ device ] };`
		: '';
	const iconRotation = readMoreButtonIconRotation?.[ device ]
		? `transform: rotate(${ readMoreButtonIconRotation[ device ] }deg);`
		: '';
	const hoverTransform = buildReadMoreIconHoverTransform(
		attributes,
		device
	);

	if ( ! isDesktop ) {
		return `
            .${ blockId } .gslider-post-carousel-readmore {
                display: ${ showReadMoreButton?.[ device ] ? 'block' : 'none' };
                ${ btnMargin ? `margin: ${ btnMargin };` : '' }
                ${
					readMoreButtonAlign?.[ device ]
						? `text-align: ${ toTextAlign(
								readMoreButtonAlign[ device ]
						  ) };`
						: ''
				}
            }

            .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn {
                ${ getReadMoreButtonTypographyStyles( attributes, device ) }
                ${ btnBorderWidth ? `border-width: ${ btnBorderWidth };` : '' }
                ${
					btnBorderRadius
						? `border-radius: ${ btnBorderRadius };`
						: ''
				}
                ${ btnPadding ? `padding: ${ btnPadding };` : '' }
                ${ iconGap }
            }

            .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn .gslider-readmore-icon-wrap {
                ${ iconWidth }
                ${ iconHeight }
                ${
					iconBorderWidth ? `border-width: ${ iconBorderWidth };` : ''
				}
                ${
					iconBorderRadius
						? `border-radius: ${ iconBorderRadius };`
						: ''
				}
                ${ iconRotation }
            }

            .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn:hover .gslider-readmore-icon-wrap {
                ${ hoverTransform ? `transform: ${ hoverTransform };` : '' }
            }

            .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn .gslider-readmore-icon-wrap svg {
                ${ iconSizeWidth }
                ${ iconSizeHeight }
            }

            .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn .gslider-readmore-icon-wrap img {
                ${ iconSizeWidth }
                ${ iconSizeHeight }
            }
		`;
	}

	const btnBgNormal = getReadMoreButtonBackgroundNormalStyles( attributes );
	const btnBgHover = getReadMoreButtonBackgroundHoverStyles( attributes );
	const iconBgNormal =
		getReadMoreButtonIconBackgroundNormalStyles( attributes );
	const iconBgHover =
		getReadMoreButtonIconBackgroundHoverStyles( attributes );

	return `
        .${ blockId } .gslider-post-carousel-readmore {
            display: ${ showReadMoreButton?.Desktop ? 'block' : 'none' };
            ${ btnMargin ? `margin: ${ btnMargin };` : '' }
            ${
				readMoreButtonAlign?.Desktop
					? `text-align: ${ toTextAlign(
							readMoreButtonAlign.Desktop
					  ) };`
					: ''
			}
        }

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn {
            ${ getReadMoreButtonTypographyStyles(
				attributes,
				'Desktop',
				true
			) }
            ${ readMoreButtonColor ? `color: ${ readMoreButtonColor };` : '' }
            ${ btnBgNormal }
            ${
				readMoreButtonBorder ? `border: ${ readMoreButtonBorder };` : ''
			}
            ${
				readMoreButtonBorderColor
					? `border-color: ${ readMoreButtonBorderColor };`
					: ''
			}
            ${ btnBorderWidth ? `border-width: ${ btnBorderWidth };` : '' }
            ${ btnBorderRadius ? `border-radius: ${ btnBorderRadius };` : '' }
            ${
				readMoreButtonBoxShadowCssValue
					? `box-shadow: ${ readMoreButtonBoxShadowCssValue };`
					: ''
			}
            ${ btnPadding ? `padding: ${ btnPadding };` : '' }
            ${
				readMoreButtonWidth === 'full'
					? 'display: flex; width: 100%;'
					: 'display: inline-flex;'
			}
            align-items: center;
            justify-content: center;
            ${ iconGap }
            position: relative;
            overflow: hidden;
            transition: all .3s ease-in-out;
        }

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn:hover {
            ${
				readMoreButtonColorHover
					? `color: ${ readMoreButtonColorHover };`
					: ''
			}
            ${ btnBgHover }
            ${
				readMoreButtonBorderHoverColor
					? `border-color: ${ readMoreButtonBorderHoverColor };`
					: ''
			}
            ${
				readMoreButtonBoxShadowHoverCssValue
					? `box-shadow: ${ readMoreButtonBoxShadowHoverCssValue };`
					: ''
			}
            ${ buildReadMoreHoverAnimRule( readMoreButtonHoverAnimation ) }
        }

        ${
			readMoreButtonHoverAnimation === 'shimmer'
				? `
        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn::after {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
            transition: none;
        }
        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn:hover::after {
            left: 100%;
            transition: all 0.6s ease-in-out;
        }
        `
				: ''
		}

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn .gslider-readmore-icon-wrap {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            ${ iconWidth }
            ${ iconHeight }
            ${
				readMoreButtonIconBorder
					? `border: ${ readMoreButtonIconBorder };`
					: ''
			}
            ${
				readMoreButtonIconBorderColor
					? `border-color: ${ readMoreButtonIconBorderColor };`
					: ''
			}
            ${ iconBorderWidth ? `border-width: ${ iconBorderWidth };` : '' }
            ${ iconBorderRadius ? `border-radius: ${ iconBorderRadius };` : '' }
            ${
				readMoreButtonIconBoxShadowCssValue
					? `box-shadow: ${ readMoreButtonIconBoxShadowCssValue };`
					: ''
			}
            ${ iconBgNormal }
            ${ iconRotation }
            transition: all .3s ease-in-out;
        }

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn:hover .gslider-readmore-icon-wrap {
            ${
				readMoreButtonIconBorderHoverColor
					? `border-color: ${ readMoreButtonIconBorderHoverColor };`
					: ''
			}
            ${
				readMoreButtonIconBoxShadowHoverCssValue
					? `box-shadow: ${ readMoreButtonIconBoxShadowHoverCssValue };`
					: ''
			}
            ${ iconBgHover }
            ${ hoverTransform ? `transform: ${ hoverTransform };` : '' }
        }

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn .gslider-readmore-icon-wrap svg {
            ${
				readMoreButtonIconColor
					? `fill: ${ readMoreButtonIconColor };`
					: ''
			}
            ${
				readMoreButtonIconColor
					? `stroke: ${ readMoreButtonIconColor };`
					: ''
			}
            ${ iconSizeWidth }
            ${ iconSizeHeight }
            transition: all .3s ease-in-out;
        }

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn:hover .gslider-readmore-icon-wrap svg {
            ${
				readMoreButtonIconColorHover
					? `fill: ${ readMoreButtonIconColorHover };`
					: ''
			}
            ${
				readMoreButtonIconColorHover
					? `stroke: ${ readMoreButtonIconColorHover };`
					: ''
			}
        }

        .${ blockId } .gslider-post-carousel-readmore a.gslider-post-carousel-readmore-btn .gslider-readmore-icon-wrap img {
            ${ iconSizeWidth }
            ${ iconSizeHeight }
            transition: all .3s ease-in-out;
        }
	`;
};
