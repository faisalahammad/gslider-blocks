import thumbnailAttributes from './attributes/thumbnailAttributes';
import slideKey from './slideKey';
import { sideThumbs } from './thumbnailSide';
import type { Device, ImageSliderAttributes, SliderImage } from './types';

type StripAttributes = Pick<
	ImageSliderAttributes,
	'showThumbnails' | 'thumbnailGap' | 'thumbnailPosition'
>;

/**
 * The space between two thumbnails, in pixels. The settings of the strip and
 * its CSS have to use the same number.
 *
 * @param attributes              Block attributes.
 * @param attributes.thumbnailGap Per device.
 * @param device                  Desktop, Tablet or Mobile.
 * @return Pixels, the default where nothing usable is set.
 */
export const thumbnailGapOf = (
	{ thumbnailGap }: Pick< StripAttributes, 'thumbnailGap' >,
	device: Device
) => {
	const gap = parseFloat( String( thumbnailGap?.[ device ] ) );
	return gap >= 0 ? gap : thumbnailAttributes.thumbnailGap.default[ device ];
};

/**
 * Whether a device shows the thumbnail strip.
 *
 * @param attributes                Block attributes.
 * @param attributes.showThumbnails Per device. Anything but `true` is off.
 * @return True with a strip.
 */
export const hasThumbnails = ( {
	showThumbnails,
}: Pick< StripAttributes, 'showThumbnails' > ) =>
	showThumbnails?.Desktop === true ||
	showThumbnails?.Tablet === true ||
	showThumbnails?.Mobile === true;

/**
 * The strip of thumbnails that is saved after the slider.
 *
 * What this prints is stored in posts, with the class names of the shared
 * styles in styles/_thumb-strip.scss. A change of the markup needs a deprecated
 * version of the block. The names are in English: they are translated when the
 * page is rendered.
 *
 * @param attributes Block attributes.
 * @param slides     The slides that are printed, in their order.
 * @param isVideo    Whether a slide plays a video.
 * @return The strip, or null when it is off or there is one slide.
 */
const renderThumbnailStrip = (
	attributes: StripAttributes,
	slides: SliderImage[],
	isVideo: ( slide: SliderImage ) => boolean
) => {
	if ( ! hasThumbnails( attributes ) || slides.length < 2 ) {
		return null;
	}

	const sides = sideThumbs( attributes );
	const hasSide = sides.Desktop || sides.Tablet;
	const settingsOn = ( device: Device ) => ( {
		spaceBetween: thumbnailGapOf( attributes, device ),
		// On every device or on none: Swiper keeps what a breakpoint leaves out.
		...( hasSide && {
			direction: sides[ device ] ? 'vertical' : 'horizontal',
		} ),
	} );
	const settings = {
		breakpoints: {
			0: settingsOn( 'Mobile' ),
			768: settingsOn( 'Tablet' ),
			1025: settingsOn( 'Desktop' ),
		},
	};

	return (
		<div
			className="gslider-post-thumbs swiper"
			role="group"
			aria-label="Slide thumbnails"
			data-thumbs-settings={ JSON.stringify( settings ) }
		>
			<div className="swiper-wrapper">
				{ slides.map( ( slide, index ) => (
					<button
						key={ slideKey( slide, index ) }
						type="button"
						className={ `swiper-slide gslider-newsroom-queue-item${
							isVideo( slide ) ? ' is-video' : ''
						}` }
						aria-label={
							slide.alt?.trim() ||
							slide.caption?.trim() ||
							`Slide ${ index + 1 }`
						}
					>
						<span className="gslider-queue-thumb">
							<img src={ slide.url } alt="" loading="lazy" />
						</span>
					</button>
				) ) }
			</div>
		</div>
	);
};

export default renderThumbnailStrip;
