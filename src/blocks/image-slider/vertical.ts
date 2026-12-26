import { resolveCarouselDirection } from '@Carousel/carouselEffect';
import type { ImageSliderAttributes } from './types';

/** The attributes the direction depends on. `carouselMode` is of a marquee. */
type DirectionAttributes = Partial<
	Pick<
		ImageSliderAttributes,
		'carouselDirection' | 'carouselEffect' | 'carouselPerColumn'
	>
>;

/**
 * Whether the slides move up and down. The only place of this rule in the
 * block. BlockParser.php has the same one for the REST API.
 *
 * @param attributes Block attributes.
 * @return False with an effect that turns or stacks the slides sideways, and in
 *         a marquee, whatever the chosen direction is.
 */
export const isVertical = ( attributes: DirectionAttributes ): boolean =>
	attributes.carouselEffect !== 'creative' &&
	resolveCarouselDirection( attributes ) === 'vertical';

/**
 * The attributes a vertical slider runs with. The settings that it cannot have
 * are off, and stay stored in the block.
 *
 * @param attributes Block attributes.
 * @return The same object for a horizontal slider.
 */
export const withVertical = <
	Attributes extends Pick<
		ImageSliderAttributes,
		| 'carouselDirection'
		| 'carouselEffect'
		| 'carouselPerColumn'
		| 'carouselAutoWidth'
		| 'dynamicBullets'
		| 'imageAspectRatio'
	>,
>(
	attributes: Attributes
): Attributes =>
	isVertical( attributes )
		? {
				...attributes,
				carouselAutoWidth: {
					Desktop: false,
					Tablet: false,
					Mobile: false,
				},
				dynamicBullets: false,
				imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '' },
		  }
		: attributes;
