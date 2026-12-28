/**
 * Layout of the carousel before Swiper starts, and without JavaScript.
 *
 * Until the carousel script runs, the slides take the width Swiper will give
 * them: the same columns, gap and peek, and the same cap on columns in a
 * narrow container as fitColumns.ts. The block's height then does not change
 * when the carousel starts. style.scss lays the slides out from the custom
 * properties set here.
 */

import type { Device, ProductCarouselAttributes } from '../types';

/** Narrowest card before a column is dropped, as fitColumns.ts. */
const MIN_CARD_WIDTH = 200;

/** Part of a column shown with peek, as ProductCarouselRenderer::PEEK. */
const PEEK = 0.25;

/** Column defaults, as the attribute and the PHP renderer. */
const DEFAULT_COLUMNS = { Desktop: 3, Tablet: 2, Mobile: 1 };

/** Gap default, as the attribute. */
const DEFAULT_GAP = 10;

/**
 * Columns Swiper shows on a device, as SwiperSettingsBuilder::slides_per_view()
 * and ProductCarouselRenderer::swiper_attributes() compute them.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Columns.
 */
export const startColumns = (
	attributes: ProductCarouselAttributes,
	device: Device
) => {
	const raw = parseFloat(
		attributes.carouselPerColumn?.[ device ] as string
	);
	let columns = Number.isFinite( raw )
		? Math.max( 1, raw )
		: DEFAULT_COLUMNS[ device ];
	if ( attributes.peekNextProduct?.[ device ] ) {
		columns += PEEK;
	}
	return Math.round( columns * 100 ) / 100;
};

/**
 * Gap Swiper uses on a device, in pixels.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Gap.
 */
export const startGap = (
	attributes: ProductCarouselAttributes,
	device: Device
) => {
	const raw = parseInt(
		attributes.carouselPerColumnGap?.[ device ] as string,
		10
	);
	return Number.isFinite( raw ) ? raw : DEFAULT_GAP;
};

/**
 * Whether the pagination takes room under the slides on a device, as the
 * started carousel gives it (style.scss): bullets or a fraction, shown on
 * the device, outside the marquee and the desktop grid.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return 1 or 0.
 */
export const startPagination = (
	attributes: ProductCarouselAttributes,
	device: Device
) => {
	const mode = attributes.carouselMode || 'carousel';
	if (
		mode === 'marquee' ||
		( mode === 'mobile-only' && device === 'Desktop' ) ||
		attributes.paginationType === 'progressbar'
	) {
		return 0;
	}
	const shown = attributes.showPagination?.[ device ];
	return shown === undefined || shown ? 1 : 0;
};

/**
 * Start-layout custom properties of one device. Phones get no narrowest
 * card: there the container is the screen, and fitColumns.ts leaves the
 * Mobile columns as they are.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param wrapper    Wrapper selector.
 * @return CSS rule.
 */
export const buildStartStyles = (
	attributes: ProductCarouselAttributes,
	device: Device,
	wrapper: string
) => `
        ${ wrapper } {
            --gslider-start-pagination: ${ startPagination(
				attributes,
				device
			) };
        }
        ${ wrapper } > .swiper {
            --gslider-start-columns: ${ startColumns( attributes, device ) };
            --gslider-start-gap: ${ startGap( attributes, device ) }px;
            --gslider-start-min-card: ${
				device === 'Mobile' ? 0 : MIN_CARD_WIDTH
			}px;
        }
	`;

export default buildStartStyles;
