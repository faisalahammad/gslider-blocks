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
import buildCaptionSplit from './styling/buildCaptionSplitStyles';
import {
	buildCaptionDesktop,
	buildCaptionTablet,
	buildCaptionMobile,
} from './styling/buildCaptionStyles';
import {
	buildButtonDesktop,
	buildButtonTablet,
	buildButtonMobile,
} from './styling/buildButtonStyles';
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
import buildMarquee from './styling/buildMarqueeStyles';
import buildProgressLine from './styling/buildProgressLineStyles';
import buildSlideButton from './styling/buildSlideButtonStyles';
import buildSlideOverlays from './styling/buildSlideOverlayStyles';
import buildSlowZoom from './styling/buildSlowZoomStyles';
import { getShapeDividersCss } from '@Carousel/styling/shapeDividers';
import buildThumbnails from './styling/buildThumbnailStyles';
import buildCursorFollowerStyles from '@Carousel/styling/buildCursorFollowerStyles';
import { withMarquee } from './marquee';
import { withRows } from './rows';
import type { ImageSliderAttributes } from './types';
import { withVertical } from './vertical';

/**
 * Generate block styles from attributes
 * @param chosen - Block attributes
 * @return CSS string
 */
const generateImageSliderStyle = ( chosen: ImageSliderAttributes ) => {
	const attributes = withRows( withVertical( withMarquee( chosen ) ) );
	/** Start All Block Style */
	const imageSliderCSS = `
        ${ buildGlobalDesktop( attributes ) }
        
        ${ buildImageDesktop( attributes ) }

        ${ buildSlideOverlays( attributes ) }

        ${ buildCaptionBelow( attributes, 'Desktop' ) }${ buildCaptionSplit(
			attributes,
			'Desktop'
		) }

        ${ buildCaptionDesktop( attributes ) }


        ${ buildSlideButton( attributes, 'Desktop' ) }

        ${ buildButtonDesktop( attributes ) }

        ${ buildTooltipDesktop( attributes ) }

        ${ buildNavigationDesktop( attributes ) }

        ${ buildPaginationDesktop( attributes ) }

        ${ buildSlowZoom( attributes, 'Desktop' ) }

        ${ buildThumbnails( attributes, 'Desktop' ) }

        ${ buildProgressLine( attributes, 'Desktop' ) }
        ${ getShapeDividersCss(
			`.${ attributes.blockId } > .swiper`,
			attributes,
			'Desktop'
		) }

        ${ buildMarquee( attributes, 'Desktop' ) }

        @media only screen and (max-width: 1024px) {

            ${ buildGlobalTablet( attributes ) }

            ${ buildImageTablet( attributes ) }

            ${ buildCaptionBelow( attributes, 'Tablet' ) }${ buildCaptionSplit(
				attributes,
				'Tablet'
			) }

            ${ buildCaptionTablet( attributes ) }


            ${ buildSlideButton( attributes, 'Tablet' ) }

            ${ buildButtonTablet( attributes ) }

            ${ buildTooltipTablet( attributes ) }

            ${ buildNavigationTablet( attributes ) }

            ${ buildPaginationTablet( attributes ) }

            ${ buildSlowZoom( attributes, 'Tablet' ) }

            ${ buildThumbnails( attributes, 'Tablet' ) }

            ${ buildProgressLine( attributes, 'Tablet' ) }

            ${ buildMarquee( attributes, 'Tablet' ) }
            ${ getShapeDividersCss(
				`.${ attributes.blockId } > .swiper`,
				attributes,
				'Tablet'
			) }
        }
        
        @media only screen and (max-width: 767px) {

            ${ buildGlobalMobile( attributes ) }

            ${ buildImageMobile( attributes ) }

            ${ buildCaptionBelow( attributes, 'Mobile' ) }${ buildCaptionSplit(
				attributes,
				'Mobile'
			) }

            ${ buildCaptionMobile( attributes ) }


            ${ buildSlideButton( attributes, 'Mobile' ) }

            ${ buildButtonMobile( attributes ) }

            ${ buildTooltipMobile( attributes ) }

            ${ buildNavigationMobile( attributes ) }

            ${ buildPaginationMobile( attributes ) }

            ${ buildSlowZoom( attributes, 'Mobile' ) }

            ${ buildThumbnails( attributes, 'Mobile' ) }

            ${ buildProgressLine( attributes, 'Mobile' ) }

            ${ buildMarquee( attributes, 'Mobile' ) }
            ${ getShapeDividersCss(
				`.${ attributes.blockId } > .swiper`,
				attributes,
				'Mobile'
			) }
        }
    `;
	/** End All Block Style */

	const css = `${ imageSliderCSS }`.replace( /\s+/g, ' ' ).trim();

	return css + buildCursorFollowerStyles( attributes );
};

export default generateImageSliderStyle;
