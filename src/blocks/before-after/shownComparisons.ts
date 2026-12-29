import { compareTypeOf } from './compareTypes/features';
import type { CompareType } from './compareTypes/features';
import { imagesOf, shownItem } from './filterType';
import type { LibraryImages } from './imageOf';
import { completeItem } from './items';
import type { BeforeAfterAttributes } from './types';

/**
 * What the page prints of a block: every item that has both images. The type is
 * the one of the whole block. With three images, an item without the middle one
 * is left out, unless none has one: then all are a wipe.
 * BeforeAfterRenderer::render() decides the same.
 *
 * @param attributes Block attributes.
 * @param media      What the media library knows about the images.
 * @return Per case the stored item, the item with every key, its images and the type.
 */
const shownComparisons = (
	attributes: Pick< BeforeAfterAttributes, 'items' > &
		Partial< Pick< BeforeAfterAttributes, 'compareType' | 'imageSize' > >,
	media: LibraryImages = {}
) => {
	const type = compareTypeOf( attributes.compareType );
	const complete = attributes.items
		.map( ( stored ) => {
			const item = shownItem( completeItem( stored ), type );
			const images = imagesOf( item, type, media, attributes.imageSize );
			return { stored, item, images };
		} )
		.filter( ( { images } ) => images.before.src && images.after.src );
	const withMiddle =
		type === 'three'
			? complete.filter( ( { images } ) => images.middle.src )
			: complete;
	const compareType: CompareType = withMiddle.length ? type : 'wipe';
	return ( withMiddle.length ? withMiddle : complete ).map( ( shown ) => ( {
		...shown,
		compareType,
	} ) );
};

export default shownComparisons;
