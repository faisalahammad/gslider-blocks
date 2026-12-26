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
import buildCaptionBelow from './styling/buildCaptionBelowStyles';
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
import buildProgressLine from './styling/buildProgressLineStyles';
import buildSlowZoom from './styling/buildSlowZoomStyles';
import buildThumbnails from './styling/buildThumbnailStyles';
import buildCursorFollowerStyles from '@Carousel/styling/buildCursorFollowerStyles';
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

        ${ buildCaptionBelow( attributes, 'Desktop' ) }

        ${ buildCaptionDesktop( attributes ) }

        ${ buildTooltipDesktop( attributes ) }

        ${ buildNavigationDesktop( attributes ) }

        ${ buildPaginationDesktop( attributes ) }

        ${ buildSlowZoom( attributes, 'Desktop' ) }

        ${ buildThumbnails( attributes, 'Desktop' ) }

        ${ buildProgressLine( attributes, 'Desktop' ) }

        @media only screen and (max-width: 1024px) {

            ${ buildGlobalTablet( attributes ) }

            ${ buildImageTablet( attributes ) }

            ${ buildCaptionBelow( attributes, 'Tablet' ) }

            ${ buildCaptionTablet( attributes ) }

            ${ buildTooltipTablet( attributes ) }

            ${ buildNavigationTablet( attributes ) }

            ${ buildPaginationTablet( attributes ) }

            ${ buildSlowZoom( attributes, 'Tablet' ) }

            ${ buildThumbnails( attributes, 'Tablet' ) }

            ${ buildProgressLine( attributes, 'Tablet' ) }
        }
        
        @media only screen and (max-width: 767px) {

            ${ buildGlobalMobile( attributes ) }

            ${ buildImageMobile( attributes ) }

            ${ buildCaptionBelow( attributes, 'Mobile' ) }

            ${ buildCaptionMobile( attributes ) }

            ${ buildTooltipMobile( attributes ) }

            ${ buildNavigationMobile( attributes ) }

            ${ buildPaginationMobile( attributes ) }

            ${ buildSlowZoom( attributes, 'Mobile' ) }

            ${ buildThumbnails( attributes, 'Mobile' ) }

            ${ buildProgressLine( attributes, 'Mobile' ) }
        }
    `;
	/** End All Block Style */

	const css = `${ imageSliderCSS }`.replace( /\s+/g, ' ' ).trim();

	return css + buildCursorFollowerStyles( attributes );
};

export default generateImageSliderStyle;
