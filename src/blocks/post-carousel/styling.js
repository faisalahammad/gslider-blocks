/**
 * Post Carousel Block - Style Generation
 * Composes modular CSS section builders across responsive breakpoints.
 */

import {
	buildContentWrapperStyles,
	buildGlobalDesktop,
	buildGlobalResponsive,
} from './styling/buildGlobalStyles';
import {
	buildBadgeOverlayResponsive,
	buildCardDesktop,
	buildCardResponsive,
	buildImageTagDesktop,
	buildImageTagResponsive,
	buildImageWrapperDesktop,
	buildImageWrapperResponsive,
} from './styling/buildCardMediaStyles';
import {
	buildNavigationStyles,
	buildPaginationStyles,
} from '@Carousel/styling/buildNavPaginationStyles';
import { WRAPPER_CLASS } from './classNames';
import slideLayout from './slideLayout';
import {
	buildExcerptStyles,
	buildTitleStyles,
} from './styling/buildTypographyStyles';
import {
	buildAuthorImageStyles,
	buildAuthorNameStyles,
	buildElementVisibilityStyles,
	buildPostDateStyles,
	buildReadMoreStyles,
	buildCardFooterStyles,
	buildCategoryStyles,
	buildTagStyles,
} from './styling/buildMetaReadmoreStyles';

/**
 * Build responsive breakpoint block rules for Tablet or Mobile.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     Target breakpoint ('Tablet' or 'Mobile').
 * @param {string} maxWidth   CSS max-width threshold (e.g. '1024px' or '767px').
 * @return {string} Media query CSS block.
 */
const buildResponsiveBreakpoint = ( attributes, device, maxWidth ) => `
    @media only screen and (max-width: ${ maxWidth }) {
        ${ buildGlobalResponsive( attributes, device ) }
        ${ buildCardResponsive( attributes, device ) }
        ${ buildContentWrapperStyles( attributes, device ) }
        ${ buildNavigationStyles(
			attributes,
			device,
			WRAPPER_CLASS,
			slideLayout( attributes )
		) }
        ${ buildPaginationStyles( attributes, device, WRAPPER_CLASS ) }
        ${ buildTitleStyles( attributes, device ) }
        ${ buildExcerptStyles( attributes, device ) }
        ${ buildBadgeOverlayResponsive( attributes, device ) }
        ${ buildImageWrapperResponsive( attributes, device ) }
        ${ buildElementVisibilityStyles( attributes, device ) }
        ${ buildCardFooterStyles( attributes, device ) }
        ${ buildCategoryStyles( attributes, device ) }
        ${ buildTagStyles( attributes, device ) }
        ${ buildImageTagResponsive( attributes, device ) }
        ${ buildAuthorImageStyles( attributes, device ) }
        ${ buildAuthorNameStyles( attributes, device ) }
        ${ buildPostDateStyles( attributes, device ) }
        ${ buildReadMoreStyles( attributes, device ) }
    }
`;

/**
 * Generate block styles from attributes.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} Minified CSS string.
 */
const generatePostCarouselStyle = ( attributes ) => {
	const postCarouselCSS = `
        ${ buildGlobalDesktop( attributes ) }
        ${ buildCardDesktop( attributes ) }
        ${ buildContentWrapperStyles( attributes, 'Desktop' ) }
        ${ buildNavigationStyles(
			attributes,
			'Desktop',
			WRAPPER_CLASS,
			slideLayout( attributes )
		) }
        ${ buildPaginationStyles( attributes, 'Desktop', WRAPPER_CLASS ) }
        ${ buildTitleStyles( attributes, 'Desktop' ) }
        ${ buildExcerptStyles( attributes, 'Desktop' ) }
        ${ buildImageWrapperDesktop( attributes ) }
        ${ buildElementVisibilityStyles( attributes, 'Desktop' ) }
        ${ buildCardFooterStyles( attributes, 'Desktop' ) }
        ${ buildCategoryStyles( attributes, 'Desktop' ) }
        ${ buildTagStyles( attributes, 'Desktop' ) }
        ${ buildImageTagDesktop( attributes ) }
        ${ buildAuthorImageStyles( attributes, 'Desktop' ) }
        ${ buildAuthorNameStyles( attributes, 'Desktop' ) }
        ${ buildPostDateStyles( attributes, 'Desktop' ) }
        ${ buildReadMoreStyles( attributes, 'Desktop' ) }
        ${ buildResponsiveBreakpoint( attributes, 'Tablet', '1024px' ) }
        ${ buildResponsiveBreakpoint( attributes, 'Mobile', '767px' ) }
	`;

	return postCarouselCSS.replace( /\s+/g, ' ' ).trim();
};

export default generatePostCarouselStyle;
