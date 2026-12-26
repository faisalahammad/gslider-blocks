/**
 * Image Slider Block - Style Generation
 * Returns Dynamic Generated CSS
 */

import {
	buildGlobalDesktop,
	buildGlobalTablet,
	buildGlobalMobile,
} from './styling/buildGlobalStyles';
import {
	buildImageDesktop,
	buildImageTablet,
	buildImageMobile,
} from './styling/buildImageStyles';
import {
	buildCaptionDesktop,
	buildCaptionTablet,
	buildCaptionMobile,
} from './styling/buildCaptionStyles';
import {
	buildTooltipDesktop,
	buildTooltipTablet,
	buildTooltipMobile,
} from './styling/buildTooltipStyles';
import {
	buildNavigationDesktop,
	buildNavigationTablet,
	buildNavigationMobile,
} from './styling/buildNavigationStyles';
import {
	buildPaginationDesktop,
	buildPaginationTablet,
	buildPaginationMobile,
} from './styling/buildPaginationStyles';
import type { ImageSliderAttributes } from './types';

/**
 * Generate block styles from attributes
 * @param attributes - Block attributes
 * @return CSS string
 */
const generateImageSliderStyle = ( attributes: ImageSliderAttributes ) => {
	/** Start All Block Style */
	const imageSliderCSS = `
        ${ buildGlobalDesktop( attributes ) }
        
        ${ buildImageDesktop( attributes ) }

        ${ buildCaptionDesktop( attributes ) }

        ${ buildTooltipDesktop( attributes ) }

        ${ buildNavigationDesktop( attributes ) }

        ${ buildPaginationDesktop( attributes ) }

        @media only screen and (max-width: 1024px) {

            ${ buildGlobalTablet( attributes ) }

            ${ buildImageTablet( attributes ) }

            ${ buildCaptionTablet( attributes ) }

            ${ buildTooltipTablet( attributes ) }

            ${ buildNavigationTablet( attributes ) }

            ${ buildPaginationTablet( attributes ) }
        }
        
        @media only screen and (max-width: 767px) {

            ${ buildGlobalMobile( attributes ) }

            ${ buildImageMobile( attributes ) }

            ${ buildCaptionMobile( attributes ) }

            ${ buildTooltipMobile( attributes ) }

            ${ buildNavigationMobile( attributes ) }

            ${ buildPaginationMobile( attributes ) }
        }
    `;
	/** End All Block Style */

	return `${ imageSliderCSS }`.replace( /\s+/g, ' ' ).trim();
};

export default generateImageSliderStyle;
