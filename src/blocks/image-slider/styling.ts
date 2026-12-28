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
import buildArrowsOff from './styling/buildArrowsOffStyles';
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
import buildPageFill from './styling/buildPageFillStyles';
import buildProgressLine from './styling/buildProgressLineStyles';
import buildSlideButton from './styling/buildSlideButtonStyles';
import buildSlideOverlays from './styling/buildSlideOverlayStyles';
import buildSlowZoom from './styling/buildSlowZoomStyles';
import buildThumbnails from './styling/buildThumbnailStyles';
import buildFramed from './styling/buildFramedStyles';
import buildUnfold from './styling/buildUnfoldStyles';
import { withMarquee } from './marquee';
import { withMosaic } from './mosaic';
import { withNames } from './names';
import { withRows } from './rows';
import { withTaper } from './taper';
import type { ImageSliderAttributes } from './types';
import { withUnfold } from './unfold';
import { withVertical } from './vertical';

/**
 * Generate block styles from attributes
 * @param chosen - Block attributes
 * @return CSS string
 */
const generateImageSliderStyle = ( chosen: ImageSliderAttributes ) => {
	const attributes = withNames(
		withTaper(
			withMosaic(
				withRows( withVertical( withMarquee( withUnfold( chosen ) ) ) )
			)
		)
	);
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

        ${ buildMarquee( attributes, 'Desktop' ) }${ buildPageFill(
			attributes,
			'Desktop'
		) }${ buildUnfold( attributes, 'Desktop' ) }${ buildFramed(
			attributes,
			'Desktop'
		) }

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

            ${ buildMarquee( attributes, 'Tablet' ) }${ buildPageFill(
				attributes,
				'Tablet'
			) }${ buildUnfold( attributes, 'Tablet' ) }${ buildFramed(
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

            ${ buildMarquee( attributes, 'Mobile' ) }${ buildPageFill(
				attributes,
				'Mobile'
			) }${ buildUnfold( attributes, 'Mobile' ) }${ buildFramed(
				attributes,
				'Mobile'
			) }
        }

        ${ buildArrowsOff( attributes ) }
    `;
	/** End All Block Style */

	return `${ imageSliderCSS }`.replace( /\s+/g, ' ' ).trim();
};

export default generateImageSliderStyle;
