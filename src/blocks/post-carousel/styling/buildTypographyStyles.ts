/**
 * Post Title and Excerpt CSS builders for the Post Carousel block.
 */

import {
	buildTitleColorStyles,
	toTextAlign,
} from '@Carousel/styling/styleHelpers';
import type { Device, PostCarouselAttributes } from '../types';

/**
 * Get post title typography styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getPostTitleTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.postTitleFontFamily
				? `font-family: ${ attributes.postTitleFontFamily };`
				: ''
		}
		${
			attributes.postTitleFontSize?.[ device ] &&
			attributes.postTitleFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.postTitleFontSize[ device ] }${ attributes.postTitleFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.postTitleFontWeight
				? `font-weight: ${ attributes.postTitleFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.postTitleFontStyle
				? `font-style: ${ attributes.postTitleFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.postTitleTextTransform
				? `text-transform: ${ attributes.postTitleTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.postTitleTextDecoration
				? `text-decoration: ${ attributes.postTitleTextDecoration };`
				: ''
		}
		${
			attributes.postTitleLineHeight?.[ device ] &&
			attributes.postTitleLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.postTitleLineHeight[ device ] }${ attributes.postTitleLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.postTitleLetterSpacing?.[ device ] &&
			attributes.postTitleLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.postTitleLetterSpacing[ device ] }${ attributes.postTitleLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.postTitleWordSpacing?.[ device ] &&
			attributes.postTitleWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.postTitleWordSpacing[ device ] }${ attributes.postTitleWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Get post excerpt typography styles
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const getPostExcerptTypographyStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';

	return `
		${
			isDesktop && attributes.postExcerptFontFamily
				? `font-family: ${ attributes.postExcerptFontFamily };`
				: ''
		}
		${
			attributes.postExcerptFontSize?.[ device ] &&
			attributes.postExcerptFontSizeUnits?.[ device ]
				? `font-size: ${ attributes.postExcerptFontSize[ device ] }${ attributes.postExcerptFontSizeUnits[ device ] };`
				: ''
		}
		${
			isDesktop && attributes.postExcerptFontWeight
				? `font-weight: ${ attributes.postExcerptFontWeight };`
				: ''
		}
		${
			isDesktop && attributes.postExcerptFontStyle
				? `font-style: ${ attributes.postExcerptFontStyle };`
				: ''
		}
		${
			isDesktop && attributes.postExcerptTextTransform
				? `text-transform: ${ attributes.postExcerptTextTransform };`
				: ''
		}
		${
			isDesktop && attributes.postExcerptTextDecoration
				? `text-decoration: ${ attributes.postExcerptTextDecoration };`
				: ''
		}
		${
			attributes.postExcerptLineHeight?.[ device ] &&
			attributes.postExcerptLineHeightUnits?.[ device ]
				? `line-height: ${ attributes.postExcerptLineHeight[ device ] }${ attributes.postExcerptLineHeightUnits[ device ] };`
				: ''
		}
		${
			attributes.postExcerptLetterSpacing?.[ device ] &&
			attributes.postExcerptLetterSpacingUnits?.[ device ]
				? `letter-spacing: ${ attributes.postExcerptLetterSpacing[ device ] }${ attributes.postExcerptLetterSpacingUnits[ device ] };`
				: ''
		}
		${
			attributes.postExcerptWordSpacing?.[ device ] &&
			attributes.postExcerptWordSpacingUnits?.[ device ]
				? `word-spacing: ${ attributes.postExcerptWordSpacing[ device ] }${ attributes.postExcerptWordSpacingUnits[ device ] };`
				: ''
		}
	`;
};

/**
 * Resolve the inline-end margin of the Post Title divider from alignment.
 *
 * @param align Title alignment keyword.
 * @return Margin value ('0' or 'auto').
 */
const getDividerMarginRight = ( align: string ) => {
	if ( align === 'center' ) {
		return 'auto';
	}
	return align === 'right' ? '0' : 'auto';
};

/**
 * Build Post Title hover underline animation CSS rules.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
const buildTitleUnderlineAnim = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		enablePostTitleHoverUnderlineAnim,
		postTitleHoverUnderlineBottomOffset,
		postTitleHoverUnderlineHeight,
		postTitleHoverUnderlineColor,
		postTitleNormalClassicColor,
		postTitleHoverUnderlineTransitionSpeed,
	} = attributes;

	if ( ! enablePostTitleHoverUnderlineAnim ) {
		return '';
	}

	const bottomOffset =
		postTitleHoverUnderlineBottomOffset?.[ device ] || '-2';
	const height = postTitleHoverUnderlineHeight?.[ device ] || '2';
	const speed = postTitleHoverUnderlineTransitionSpeed?.[ device ] || '0.3';

	if ( device !== 'Desktop' ) {
		return `
            .${ blockId } .gslider-post-carousel-title .gslider-post-title-text::after {
                bottom: ${ bottomOffset }px !important;
                height: ${ height }px !important;
                transition: transform ${ speed }s ease-in-out !important;
            }
		`;
	}

	return `
        .${ blockId } .gslider-post-carousel-title .gslider-post-title-text {
            position: relative !important;
            display: inline-block;
        }
        .${ blockId } .gslider-post-carousel-title a {
            text-decoration: none !important;
        }
        .${ blockId } .gslider-post-carousel-title .gslider-post-title-text::after {
            content: '' !important;
            position: absolute !important;
            left: 0 !important;
            bottom: ${ bottomOffset }px !important;
            width: 100% !important;
            height: ${ height }px !important;
            background-color: ${
				postTitleHoverUnderlineColor ||
				postTitleNormalClassicColor ||
				'#333'
			} !important;
            transform: scaleX(0) !important;
            transform-origin: left !important;
            transition: transform ${ speed }s ease-in-out !important;
            pointer-events: none;
        }
        .${ blockId } .gslider-post-carousel-card:hover .gslider-post-carousel-title .gslider-post-title-text::after {
            transform: scaleX(1) !important;
        }
	`;
};

/**
 * Build Post Title divider pseudo-element CSS rules.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
const buildTitleDivider = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		showPostTitleDivider,
		postTitleAlign,
		postTitleDividerWidth,
		postTitleDividerWidthUnits,
		postTitleDividerHeight,
		postTitleDividerHeightUnits,
		postTitleDividerStyle,
		postTitleDividerColor,
		postTitleDividerHoverColor,
		postTitleNormalCustomGradientSwitcher,
		postTitleNormalCustomGradientInputValue,
		postTitleNormalGradientColor,
		enablePostTitleDividerHoverExpand,
	} = attributes;

	if ( ! showPostTitleDivider ) {
		return '';
	}

	const align = postTitleAlign[ device ];
	const marginLeft = align === 'center' ? 'auto' : '0';
	const marginRight = getDividerMarginRight( align );
	const widthVal = `${ postTitleDividerWidth[ device ] }${ postTitleDividerWidthUnits[ device ] }`;
	const heightVal = `${ postTitleDividerHeight[ device ] }${ postTitleDividerHeightUnits[ device ] }`;

	if ( device !== 'Desktop' ) {
		const sizeRule =
			postTitleDividerStyle === 'gradient'
				? `height: ${ heightVal } !important;`
				: `border-bottom-width: ${ heightVal } !important;`;

		return `
            .${ blockId } .gslider-post-carousel-title-wrapper.has-divider::after {
                margin-inline-start: ${ marginLeft } !important;
                margin-inline-end: ${ marginRight } !important;
                width: ${ widthVal } !important;
                ${ sizeRule }
            }
		`;
	}

	const dividerBackground = postTitleNormalCustomGradientSwitcher
		? postTitleNormalCustomGradientInputValue
		: postTitleNormalGradientColor || 'linear-gradient(90deg, #333, #666)';

	const dividerStyleCss =
		postTitleDividerStyle === 'gradient'
			? `
                height: ${ heightVal } !important;
                background: ${ dividerBackground } !important;
                border: none !important;
            `
			: `border-bottom: ${ heightVal } ${ postTitleDividerStyle } ${ postTitleDividerColor } !important;`;

	return `
        .${ blockId } .gslider-post-carousel-title-wrapper.has-divider::after {
            content: '' !important;
            display: block !important;
            margin-top: 10px !important;
            margin-inline-start: ${ marginLeft } !important;
            margin-inline-end: ${ marginRight } !important;
            width: ${ widthVal } !important;
            height: 0 !important;
            ${ dividerStyleCss }
            transition: all 0.3s ease-in-out !important;
        }
        .${ blockId } .gslider-post-carousel-card:hover .gslider-post-carousel-title-wrapper.has-divider::after {
            ${
				postTitleDividerHoverColor &&
				postTitleDividerStyle !== 'gradient'
					? `border-color: ${ postTitleDividerHoverColor } !important;`
					: ''
			}
            ${
				enablePostTitleDividerHoverExpand
					? 'width: 100% !important;'
					: ''
			}
        }
	`;
};

/**
 * Build Post Title CSS rules for Desktop or Tablet/Mobile breakpoints.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildTitleStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const { blockId, postTitleAlign } = attributes;
	const margin = {
		Desktop: attributes.postTitleDesktopMarginCssStyle,
		Tablet: attributes.postTitleTabletMarginCssStyle,
		Mobile: attributes.postTitleMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.postTitleDesktopPaddingCssStyle,
		Tablet: attributes.postTitleTabletPaddingCssStyle,
		Mobile: attributes.postTitleMobilePaddingCssStyle,
	}[ device ];
	const isDesktop = device === 'Desktop';
	const normalColor = isDesktop
		? buildTitleColorStyles( attributes, 'Normal' )
		: '';
	const hoverColor = isDesktop
		? buildTitleColorStyles( attributes, 'Hover' )
		: '';

	return `
        .${ blockId } .gslider-post-carousel-title-wrapper .gslider-post-carousel-title {
            ${
				postTitleAlign?.[ device ]
					? `text-align: ${ toTextAlign(
							postTitleAlign[ device ]
					  ) };`
					: ''
			}
            ${ getPostTitleTypographyStyles( attributes, device ) }
            ${ normalColor }
            ${ margin ? `margin: ${ margin };` : '' }
            ${ padding ? `padding: ${ padding };` : '' }
            ${ isDesktop ? 'transition: all .3s ease-in-out;' : '' }
        }

        ${
			isDesktop
				? `
            .${ blockId } .gslider-post-carousel-title-wrapper .gslider-post-carousel-title a {
                ${ normalColor }
                transition: all .3s ease-in-out;
            }

            .${ blockId } .gslider-post-carousel-title-wrapper .gslider-post-carousel-title a:hover {
                ${ hoverColor }
            }
        `
				: ''
		}

        ${ buildTitleUnderlineAnim( attributes, device ) }
        ${ buildTitleDivider( attributes, device ) }
	`;
};

/**
 * Build Post Excerpt CSS rules for Desktop or Tablet/Mobile breakpoints.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS string.
 */
export const buildExcerptStyles = (
	attributes: PostCarouselAttributes,
	device: Device
) => {
	const {
		blockId,
		postExcerptAlign,
		postExcerptColor,
		postExcerptColorHover,
		postExcerptLineClamp,
	} = attributes;

	const isDesktop = device === 'Desktop';
	const margin = {
		Desktop: attributes.postExcerptDesktopMarginCssStyle,
		Tablet: attributes.postExcerptTabletMarginCssStyle,
		Mobile: attributes.postExcerptMobileMarginCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.postExcerptDesktopPaddingCssStyle,
		Tablet: attributes.postExcerptTabletPaddingCssStyle,
		Mobile: attributes.postExcerptMobilePaddingCssStyle,
	}[ device ];
	const lineClamp = postExcerptLineClamp?.[ device ]
		? `
            display: -webkit-box;
            -webkit-box-orient: vertical;
            overflow: hidden;
            -webkit-line-clamp: ${ postExcerptLineClamp[ device ] };
        `
		: '';

	return `
        .${ blockId } .gslider-post-carousel-excerpt-wrapper .gslider-post-carousel-excerpt {
            ${
				postExcerptAlign?.[ device ]
					? `text-align: ${ toTextAlign(
							postExcerptAlign[ device ]
					  ) };`
					: ''
			}
            ${ getPostExcerptTypographyStyles( attributes, device ) }
            ${
				isDesktop && postExcerptColor
					? `color: ${ postExcerptColor };`
					: ''
			}
            ${ margin ? `margin: ${ margin };` : '' }
            ${ padding ? `padding: ${ padding };` : '' }
            ${ lineClamp }
            ${ isDesktop ? 'transition: all .3s ease-in-out;' : '' }
        }

        ${
			isDesktop
				? `
            .${ blockId } .gslider-post-carousel-excerpt-wrapper .gslider-post-carousel-excerpt:hover {
                ${
					postExcerptColorHover
						? `color: ${ postExcerptColorHover };`
						: ''
				}
            }
        `
				: ''
		}
	`;
};
