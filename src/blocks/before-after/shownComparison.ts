import { compareTypeOf } from './compareTypes/features';
import type { CompareType } from './compareTypes/features';
import imageOf from './imageOf';
import type { LibraryImages } from './imageOf';
import { completeItem } from './items';
import type { BeforeAfterAttributes } from './types';

/**
 * What the page prints of a block: the first item that has both images. Three
 * images without the middle one are a wipe. BeforeAfterRenderer::render()
 * decides the same.
 *
 * @param attributes Block attributes.
 * @param media      What the media library knows about the images.
 * @return The item, its images and the type; nothing without a complete item.
 */
const shownComparison = (
	attributes: Pick< BeforeAfterAttributes, 'items' > &
		Partial< Pick< BeforeAfterAttributes, 'compareType' | 'imageSize' > >,
	media: LibraryImages = {}
) => {
	const type = compareTypeOf( attributes.compareType );
	return attributes.items
		.map( ( stored ) => {
			const item = completeItem( stored );
			const { imageSize } = attributes;
			const images = {
				before: imageOf( item, 'before', media, imageSize ),
				middle: imageOf( item, 'middle', media, imageSize ),
				after: imageOf( item, 'after', media, imageSize ),
			};
			const compareType: CompareType =
				type === 'three' && ! images.middle.src ? 'wipe' : type;
			return { item, images, compareType };
		} )
		.find( ( { images } ) => images.before.src && images.after.src );
};

export default shownComparison;
