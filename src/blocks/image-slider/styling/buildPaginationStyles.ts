/**
 * Image Slider Block - rules of the pagination
 */

import { NAMES } from '../names';
import type { Device, ImageSliderAttributes, Responsive } from '../types';
import { isVertical } from '../vertical';
import visibleSlides from '../visibleSlides';

const getPaginationPositionCss = (
	paginationType: string,
	progressbarPosition: Responsive< string >,
	progressbarUnits: Responsive< string >,
	dotsPosition: Responsive< string >,
	dotsUnits: Responsive< string >,
	device: Device
) => {
	if ( paginationType === 'progressbar' ) {
		return progressbarPosition[ device ]
			? `top: ${ progressbarPosition[ device ] }${ progressbarUnits[ device ] } !important;`
			: '';
	}
	return dotsPosition[ device ]
		? `bottom: ${ dotsPosition[ device ] }${ dotsUnits[ device ] } !important;`
		: '';
};

const getResponsiveOutsideOffset = (
	offsetObj: Responsive< string >,
	unitObj: Responsive< string >,
	devices: Device[]
) => {
	for ( const device of devices ) {
		if ( offsetObj?.[ device ] ) {
			return `${ offsetObj[ device ] }${ unitObj?.[ device ] || 'px' }`;
		}
	}
	return '30px';
};

const getHasPaginationCss = (
	blockId: string,
	showPagination: Responsive< boolean >,
	device: Device,
	fallbackDevices: Device[],
	offset: string
) => {
	const rule = ( marginBottom: string ) =>
		`.${ blockId }.gslider-image-slider-wrapper.has-pagination { margin-bottom: ${ marginBottom }; }`;

	if ( showPagination?.[ device ] ) {
		return rule( offset );
	}
	if ( fallbackDevices.some( ( d ) => showPagination?.[ d ] ) ) {
		return rule( '0' );
	}
	return '';
};

/**
 * The bullets of a vertical slider, for the rule that puts them below it.
 *
 * @param attributes Block attributes.
 * @return CSS selector and a comma, or an empty string for a horizontal slider.
 */
const verticalBullets = ( attributes: ImageSliderAttributes ) =>
	isVertical( attributes )
		? `.${ attributes.blockId }.gslider-image-slider-wrapper.is-direction-vertical .swiper-pagination-bullets.swiper-pagination-vertical, `
		: '';

/**
 * What the text settings of the number style: the number, or the list of names.
 *
 * @param attributes                Block attributes.
 * @param attributes.paginationType The type that is in use.
 * @return Class of the pagination.
 */
const textClass = ( { paginationType }: ImageSliderAttributes ) =>
	paginationType === NAMES
		? 'swiper-pagination-bullets'
		: 'swiper-pagination-fraction';

/**
 * The number of names on a device, so that the stylesheet can keep the room of
 * the list free until Swiper starts.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string for the other types.
 */
const nameCount = ( attributes: ImageSliderAttributes, device: Device ) =>
	attributes.paginationType === NAMES
		? `.${
				attributes.blockId
		  }.gslider-image-slider-wrapper { --gslider-names: ${
				attributes.showPagination?.[ device ]
					? visibleSlides( attributes.images || [] ).length
					: 0
		  }; }`
		: '';

/**
 * The rules of the pagination.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildPaginationDesktop = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		paginationType,
		paginationPositionType,
		showPagination,
		paginationDotsDesktopMarginCssStyle,
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		paginationNormalDotsBgColor,
		paginationActiveDotsBgColor,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		paginationNormalDotsBorder,
		paginationNormalDotsBorderColor,
		paginationNormalDotsBorderHoverColor,
		paginationNormalDotsDesktopBorderCssStyle,
		paginationNormalDotsDesktopBorderRadiusCssStyle,
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		paginationActiveDotsBorder,
		paginationActiveDotsBorderColor,
		paginationActiveDotsBorderHoverColor,
		paginationActiveDotsDesktopBorderCssStyle,
		paginationActiveDotsDesktopBorderRadiusCssStyle,
		paginationFractionFontFamily,
		paginationFractionFontSize,
		paginationFractionFontSizeUnits,
		paginationFractionFontWeight,
		paginationFractionFontStyle,
		paginationFractionTextTransform,
		paginationFractionTextDecoration,
		paginationFractionLineHeight,
		paginationFractionLineHeightUnits,
		paginationFractionLetterSpacing,
		paginationFractionLetterSpacingUnits,
		paginationFractionWordSpacing,
		paginationFractionWordSpacingUnits,
		paginationFractionColor,
		paginationFractionColorHover,
		paginationProgressbarBGColor,
		paginationProgressbarBGActiveColor,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
	} = attributes;

	return `
        ${ nameCount(
			attributes,
			'Desktop'
		) }.${ blockId } .swiper-pagination {
            ${ getPaginationPositionCss(
				paginationType,
				paginationProgressbarPosition,
				paginationProgressbarPositionUnits,
				paginationDotsPosition,
				paginationDotsPositionUnits,
				'Desktop'
			) }
            ${
				paginationDotsDesktopMarginCssStyle
					? `margin: ${ paginationDotsDesktopMarginCssStyle };`
					: ''
			}
        }

        ${
			paginationType === NAMES
				? ''
				: `.${ blockId } .swiper-pagination-bullet {
            ${
				paginationNormalDotsBgColor
					? `background-color: ${ paginationNormalDotsBgColor };`
					: ''
			}
            ${
				paginationNormalDotsBorder
					? `border: ${ paginationNormalDotsBorder };`
					: ''
			}
			${
				paginationNormalDotsDesktopBorderCssStyle
					? `border-width: ${ paginationNormalDotsDesktopBorderCssStyle };`
					: ''
			}   
			${
				paginationNormalDotsDesktopBorderRadiusCssStyle
					? `border-radius: ${ paginationNormalDotsDesktopBorderRadiusCssStyle };`
					: ''
			}
            ${
				paginationNormalDotsBorderColor
					? `border-color: ${ paginationNormalDotsBorderColor };`
					: ''
			}
            ${
				paginationNormalDotsWidth.Desktop
					? `width: ${ paginationNormalDotsWidth.Desktop }${ paginationNormalDotsWidthUnits.Desktop };`
					: ''
			}
            ${
				paginationNormalDotsHeight.Desktop
					? `height: ${ paginationNormalDotsHeight.Desktop }${ paginationNormalDotsHeightUnits.Desktop };`
					: ''
			}
        }

        .${ blockId } .swiper-pagination-bullet-active {
            ${
				paginationActiveDotsBgColor
					? `background-color: ${ paginationActiveDotsBgColor };`
					: ''
			}
            ${
				paginationActiveDotsBorder
					? `border: ${ paginationActiveDotsBorder };`
					: ''
			}
			${
				paginationActiveDotsDesktopBorderCssStyle
					? `border-width: ${ paginationActiveDotsDesktopBorderCssStyle };`
					: ''
			}   
			${
				paginationActiveDotsDesktopBorderRadiusCssStyle
					? `border-radius: ${ paginationActiveDotsDesktopBorderRadiusCssStyle };`
					: ''
			}
            ${
				paginationActiveDotsBorderColor
					? `border-color: ${ paginationActiveDotsBorderColor };`
					: ''
			}
            ${
				paginationActiveDotsWidth.Desktop
					? `width: ${ paginationActiveDotsWidth.Desktop }${ paginationActiveDotsWidthUnits.Desktop };`
					: ''
			}
            ${
				paginationActiveDotsHeight.Desktop
					? `height: ${ paginationActiveDotsHeight.Desktop }${ paginationActiveDotsHeightUnits.Desktop };`
					: ''
			}
        }

        .${ blockId } .swiper-pagination-bullet:hover {
            ${
				paginationNormalDotsBorderHoverColor
					? `border-color: ${ paginationNormalDotsBorderHoverColor };`
					: ''
			}
        }

        .${ blockId } .swiper-pagination-bullet-active:hover {
            ${
				paginationActiveDotsBorderHoverColor
					? `border-color: ${ paginationActiveDotsBorderHoverColor };`
					: ''
			}
        }`
		}

        .${ blockId } .${ textClass( attributes ) } { 
            ${
				paginationFractionFontFamily
					? `font-family: ${ paginationFractionFontFamily };`
					: ''
			}
            ${
				paginationFractionFontSize.Desktop &&
				paginationFractionFontSizeUnits.Desktop
					? `font-size: ${ paginationFractionFontSize.Desktop }${ paginationFractionFontSizeUnits.Desktop };`
					: ''
			}
            ${
				paginationFractionFontWeight
					? `font-weight: ${ paginationFractionFontWeight };`
					: ''
			}
            ${
				paginationFractionFontStyle
					? `font-style: ${ paginationFractionFontStyle };`
					: ''
			}
            ${
				paginationFractionTextTransform
					? `text-transform: ${ paginationFractionTextTransform };`
					: ''
			}
            ${
				paginationFractionTextDecoration
					? `text-decoration: ${ paginationFractionTextDecoration };`
					: ''
			}
            ${
				paginationFractionLineHeight.Desktop &&
				paginationFractionLineHeightUnits.Desktop
					? `line-height: ${ paginationFractionLineHeight.Desktop }${ paginationFractionLineHeightUnits.Desktop };`
					: ''
			}
            ${
				paginationFractionLetterSpacing.Desktop &&
				paginationFractionLetterSpacingUnits.Desktop
					? `letter-spacing: ${ paginationFractionLetterSpacing.Desktop }${ paginationFractionLetterSpacingUnits.Desktop };`
					: ''
			}
            ${
				paginationFractionWordSpacing.Desktop &&
				paginationFractionWordSpacingUnits.Desktop
					? `word-spacing: ${ paginationFractionWordSpacing.Desktop }${ paginationFractionWordSpacingUnits.Desktop };`
					: ''
			}
            ${
				paginationFractionColor
					? `color: ${ paginationFractionColor };`
					: ''
			}
            transition: color .3s ease-in-out;
        }

        .${ blockId } .${
			paginationType === NAMES
				? 'swiper-pagination-bullet'
				: 'swiper-pagination-fraction'
		}:hover {
            ${
				paginationFractionColorHover
					? `color: ${ paginationFractionColorHover };`
					: ''
			}
        }

        .${ blockId } .swiper-pagination-progressbar {
            ${
				paginationProgressbarBGColor
					? `background-color: ${ paginationProgressbarBGColor };`
					: ''
			}
            ${
				paginationProgressbarHeight.Desktop
					? `height: ${ paginationProgressbarHeight.Desktop }${ paginationProgressbarHeightUnits.Desktop };`
					: ''
			}
        }

        .${ blockId } .swiper-pagination-progressbar .swiper-pagination-progressbar-fill {
            ${
				paginationProgressbarBGActiveColor
					? `background-color: ${ paginationProgressbarBGActiveColor };`
					: ''
			}
        }

        ${
			paginationPositionType === 'outside'
				? `   
            .${ blockId }.gslider-image-slider-wrapper .swiper-horizontal>.swiper-pagination-bullets,
            .${ blockId }.gslider-image-slider-wrapper .swiper-pagination-bullets.swiper-pagination-horizontal,
            ${ verticalBullets(
				attributes
			) }.${ blockId }.gslider-image-slider-wrapper .swiper-pagination-custom,
            .${ blockId }.gslider-image-slider-wrapper .swiper-pagination-fraction {
                bottom: -${
					paginationOutsideOffset?.Desktop
						? `${ paginationOutsideOffset.Desktop }${
								paginationOutsideOffsetUnits?.Desktop || 'px'
						  }`
						: '30px'
				} !important;
            }
        `
				: ''
		}

        ${
			paginationPositionType === 'outside' && showPagination?.Desktop
				? `
        .${ blockId }.gslider-image-slider-wrapper.has-pagination {
            margin-bottom: ${
				paginationOutsideOffset?.Desktop
					? `${ paginationOutsideOffset.Desktop }${
							paginationOutsideOffsetUnits?.Desktop || 'px'
					  }`
					: '30px'
			};
        }
        `
				: ''
		}
	`;
};

/**
 * The rules of the pagination on a tablet.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildPaginationTablet = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		paginationType,
		paginationPositionType,
		showPagination,
		paginationDotsTabletMarginCssStyle,
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		paginationNormalDotsTabletBorderCssStyle,
		paginationNormalDotsTabletBorderRadiusCssStyle,
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		paginationActiveDotsTabletBorderCssStyle,
		paginationActiveDotsTabletBorderRadiusCssStyle,
		paginationFractionFontSize,
		paginationFractionFontSizeUnits,
		paginationFractionLineHeight,
		paginationFractionLineHeightUnits,
		paginationFractionLetterSpacing,
		paginationFractionLetterSpacingUnits,
		paginationFractionWordSpacing,
		paginationFractionWordSpacingUnits,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
	} = attributes;

	return `
            ${ nameCount(
				attributes,
				'Tablet'
			) }.${ blockId } .swiper-pagination {
                ${ getPaginationPositionCss(
					paginationType,
					paginationProgressbarPosition,
					paginationProgressbarPositionUnits,
					paginationDotsPosition,
					paginationDotsPositionUnits,
					'Tablet'
				) }
                ${
					paginationDotsTabletMarginCssStyle
						? `margin: ${ paginationDotsTabletMarginCssStyle };`
						: ''
				}
            }

            ${
				paginationType === NAMES
					? ''
					: `.${ blockId } .swiper-pagination-bullet {
                ${
					paginationNormalDotsTabletBorderCssStyle
						? `border-width: ${ paginationNormalDotsTabletBorderCssStyle };`
						: ''
				}   
                ${
					paginationNormalDotsTabletBorderRadiusCssStyle
						? `border-radius: ${ paginationNormalDotsTabletBorderRadiusCssStyle };`
						: ''
				}
                ${
					paginationNormalDotsWidth.Tablet
						? `width: ${ paginationNormalDotsWidth.Tablet }${ paginationNormalDotsWidthUnits.Tablet };`
						: ''
				}
                ${
					paginationNormalDotsHeight.Tablet
						? `height: ${ paginationNormalDotsHeight.Tablet }${ paginationNormalDotsHeightUnits.Tablet };`
						: ''
				}
            }

            .${ blockId } .swiper-pagination-bullet-active {
                ${
					paginationActiveDotsTabletBorderCssStyle
						? `border-width: ${ paginationActiveDotsTabletBorderCssStyle };`
						: ''
				}   
                ${
					paginationActiveDotsTabletBorderRadiusCssStyle
						? `border-radius: ${ paginationActiveDotsTabletBorderRadiusCssStyle };`
						: ''
				}
                ${
					paginationActiveDotsWidth.Tablet
						? `width: ${ paginationActiveDotsWidth.Tablet }${ paginationActiveDotsWidthUnits.Tablet };`
						: ''
				}
                ${
					paginationActiveDotsHeight.Tablet
						? `height: ${ paginationActiveDotsHeight.Tablet }${ paginationActiveDotsHeightUnits.Tablet };`
						: ''
				}
            }`
			}

            .${ blockId } .${ textClass( attributes ) } { 
                ${
					paginationFractionFontSize.Tablet &&
					paginationFractionFontSizeUnits.Tablet
						? `font-size: ${ paginationFractionFontSize.Tablet }${ paginationFractionFontSizeUnits.Tablet };`
						: ''
				}
                ${
					paginationFractionLineHeight.Tablet &&
					paginationFractionLineHeightUnits.Tablet
						? `line-height: ${ paginationFractionLineHeight.Tablet }${ paginationFractionLineHeightUnits.Tablet };`
						: ''
				}
                ${
					paginationFractionLetterSpacing.Tablet &&
					paginationFractionLetterSpacingUnits.Tablet
						? `letter-spacing: ${ paginationFractionLetterSpacing.Tablet }${ paginationFractionLetterSpacingUnits.Tablet };`
						: ''
				}
                ${
					paginationFractionWordSpacing.Tablet &&
					paginationFractionWordSpacingUnits.Tablet
						? `word-spacing: ${ paginationFractionWordSpacing.Tablet }${ paginationFractionWordSpacingUnits.Tablet };`
						: ''
				}
            }

            .${ blockId } .swiper-pagination-progressbar {
                ${
					paginationProgressbarHeight.Tablet
						? `height: ${ paginationProgressbarHeight.Tablet }${ paginationProgressbarHeightUnits.Tablet };`
						: ''
				}
            }

            ${
				paginationPositionType === 'outside'
					? `   
                .${ blockId }.gslider-image-slider-wrapper .swiper-horizontal>.swiper-pagination-bullets,
                .${ blockId }.gslider-image-slider-wrapper .swiper-pagination-bullets.swiper-pagination-horizontal,
                ${ verticalBullets(
					attributes
				) }.${ blockId }.gslider-image-slider-wrapper .swiper-pagination-custom,
                .${ blockId }.gslider-image-slider-wrapper .swiper-pagination-fraction {
                    bottom: -${ getResponsiveOutsideOffset(
						paginationOutsideOffset,
						paginationOutsideOffsetUnits,
						[ 'Tablet', 'Desktop' ]
					) } !important;
                }
            `
					: ''
			}

            ${
				paginationPositionType === 'outside'
					? `
                ${ getHasPaginationCss(
					blockId,
					showPagination,
					'Tablet',
					[ 'Desktop' ],
					getResponsiveOutsideOffset(
						paginationOutsideOffset,
						paginationOutsideOffsetUnits,
						[ 'Tablet', 'Desktop' ]
					)
				) }
            `
					: ''
			}
	`;
};

/**
 * The rules of the pagination on a phone.
 *
 * @param attributes Block attributes.
 * @return CSS rules.
 */
export const buildPaginationMobile = ( attributes: ImageSliderAttributes ) => {
	const {
		blockId,
		paginationType,
		paginationPositionType,
		showPagination,
		paginationDotsMobileMarginCssStyle,
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		paginationNormalDotsMobileBorderCssStyle,
		paginationNormalDotsMobileBorderRadiusCssStyle,
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		paginationActiveDotsMobileBorderCssStyle,
		paginationActiveDotsMobileBorderRadiusCssStyle,
		paginationFractionFontSize,
		paginationFractionFontSizeUnits,
		paginationFractionLineHeight,
		paginationFractionLineHeightUnits,
		paginationFractionLetterSpacing,
		paginationFractionLetterSpacingUnits,
		paginationFractionWordSpacing,
		paginationFractionWordSpacingUnits,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
	} = attributes;

	return `
            ${ nameCount(
				attributes,
				'Mobile'
			) }.${ blockId } .swiper-pagination {
                ${ getPaginationPositionCss(
					paginationType,
					paginationProgressbarPosition,
					paginationProgressbarPositionUnits,
					paginationDotsPosition,
					paginationDotsPositionUnits,
					'Mobile'
				) }
                ${
					paginationDotsMobileMarginCssStyle
						? `margin: ${ paginationDotsMobileMarginCssStyle };`
						: ''
				}
            }

            ${
				paginationType === NAMES
					? ''
					: `.${ blockId } .swiper-pagination-bullet {
                ${
					paginationNormalDotsMobileBorderCssStyle
						? `border-width: ${ paginationNormalDotsMobileBorderCssStyle };`
						: ''
				}   
                ${
					paginationNormalDotsMobileBorderRadiusCssStyle
						? `border-radius: ${ paginationNormalDotsMobileBorderRadiusCssStyle };`
						: ''
				}
                ${
					paginationNormalDotsWidth.Mobile
						? `width: ${ paginationNormalDotsWidth.Mobile }${ paginationNormalDotsWidthUnits.Mobile };`
						: ''
				}
                ${
					paginationNormalDotsHeight.Mobile
						? `height: ${ paginationNormalDotsHeight.Mobile }${ paginationNormalDotsHeightUnits.Mobile };`
						: ''
				}
            }

            .${ blockId } .swiper-pagination-bullet-active {
                ${
					paginationActiveDotsMobileBorderCssStyle
						? `border-width: ${ paginationActiveDotsMobileBorderCssStyle };`
						: ''
				}   
                ${
					paginationActiveDotsMobileBorderRadiusCssStyle
						? `border-radius: ${ paginationActiveDotsMobileBorderRadiusCssStyle };`
						: ''
				}
                ${
					paginationActiveDotsWidth.Mobile
						? `width: ${ paginationActiveDotsWidth.Mobile }${ paginationActiveDotsWidthUnits.Mobile };`
						: ''
				}
                ${
					paginationActiveDotsHeight.Mobile
						? `height: ${ paginationActiveDotsHeight.Mobile }${ paginationActiveDotsHeightUnits.Mobile };`
						: ''
				}
            }`
			}

            .${ blockId } .${ textClass( attributes ) } { 
                ${
					paginationFractionFontSize.Mobile &&
					paginationFractionFontSizeUnits.Mobile
						? `font-size: ${ paginationFractionFontSize.Mobile }${ paginationFractionFontSizeUnits.Mobile };`
						: ''
				}
                ${
					paginationFractionLineHeight.Mobile &&
					paginationFractionLineHeightUnits.Mobile
						? `line-height: ${ paginationFractionLineHeight.Mobile }${ paginationFractionLineHeightUnits.Mobile };`
						: ''
				}
                ${
					paginationFractionLetterSpacing.Mobile &&
					paginationFractionLetterSpacingUnits.Mobile
						? `letter-spacing: ${ paginationFractionLetterSpacing.Mobile }${ paginationFractionLetterSpacingUnits.Mobile };`
						: ''
				}
                ${
					paginationFractionWordSpacing.Mobile &&
					paginationFractionWordSpacingUnits.Mobile
						? `word-spacing: ${ paginationFractionWordSpacing.Mobile }${ paginationFractionWordSpacingUnits.Mobile };`
						: ''
				}
            }

            .${ blockId } .swiper-pagination-progressbar {
                ${
					paginationProgressbarHeight.Mobile
						? `height: ${ paginationProgressbarHeight.Mobile }${ paginationProgressbarHeightUnits.Mobile };`
						: ''
				}
            }

            ${
				paginationPositionType === 'outside'
					? `   
                .${ blockId }.gslider-image-slider-wrapper .swiper-horizontal>.swiper-pagination-bullets,
                .${ blockId }.gslider-image-slider-wrapper .swiper-pagination-bullets.swiper-pagination-horizontal,
                ${ verticalBullets(
					attributes
				) }.${ blockId }.gslider-image-slider-wrapper .swiper-pagination-custom,
                .${ blockId }.gslider-image-slider-wrapper .swiper-pagination-fraction {
                    bottom: -${ getResponsiveOutsideOffset(
						paginationOutsideOffset,
						paginationOutsideOffsetUnits,
						[ 'Mobile', 'Tablet', 'Desktop' ]
					) } !important;
                }
            `
					: ''
			}

            ${
				paginationPositionType === 'outside'
					? `
                ${ getHasPaginationCss(
					blockId,
					showPagination,
					'Mobile',
					[ 'Desktop', 'Tablet' ],
					getResponsiveOutsideOffset(
						paginationOutsideOffset,
						paginationOutsideOffsetUnits,
						[ 'Mobile', 'Tablet', 'Desktop' ]
					)
				) }
            `
					: ''
			}
	`;
};
