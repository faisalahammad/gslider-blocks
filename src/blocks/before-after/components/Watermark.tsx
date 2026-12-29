/* eslint-disable import/no-unresolved */
import savedText from '@Carousel/savedText';
import imageOf from '../imageOf';
import type { LibraryImages } from '../imageOf';
import { completeItem } from '../items';
import type { BeforeAfterAttributes } from '../types';

export const WATERMARK_PLACES = [
	'top-start',
	'top-center',
	'top-end',
	'center-start',
	'center-center',
	'center-end',
	'bottom-start',
	'bottom-center',
	'bottom-end',
];

export type WatermarkAttributes = Partial<
	Pick<
		BeforeAfterAttributes,
		| 'watermarkType'
		| 'watermarkText'
		| 'watermarkImageId'
		| 'watermarkImageUrl'
		| 'watermarkPosition'
	>
>;

/**
 * The mark over both images, as BeforeAfterRenderer::render_watermark() prints
 * it. It is decoration, so a screen reader does not hear it.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.media      What the media library knows about the images.
 * @return The mark, or nothing without a text or an image.
 */
const Watermark = ( {
	attributes: {
		watermarkType,
		watermarkText = '',
		watermarkImageId = 0,
		watermarkImageUrl = '',
		watermarkPosition = '',
	},
	media,
}: {
	attributes: WatermarkAttributes;
	media: LibraryImages;
} ) => {
	const text =
		watermarkType === 'text' ? savedText( watermarkText ).trim() : '';
	const image =
		watermarkType === 'image'
			? imageOf(
					completeItem( {
						beforeId: watermarkImageId,
						beforeUrl: watermarkImageUrl,
					} ),
					'before',
					media,
					'large'
			  )
			: undefined;
	if ( ! text && ! image?.src ) {
		return null;
	}

	const place = WATERMARK_PLACES.includes( watermarkPosition )
		? watermarkPosition
		: 'bottom-end';
	return (
		<span
			className={ `gslider-before-after-watermark is-${ place }` }
			aria-hidden="true"
		>
			{ image ? (
				<img
					{ ...image }
					alt=""
					className="gslider-before-after-watermark-image"
					loading="lazy"
					decoding="async"
					draggable={ false }
				/>
			) : (
				text
			) }
		</span>
	);
};

export default Watermark;
