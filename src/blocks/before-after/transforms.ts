/* eslint-disable import/no-unresolved */
import { createBlock } from '@wordpress/blocks';
import {
	hasBindings,
	isUploading,
	toPlainText,
} from '@Carousel/coreImageBlocks';
import savedText from '@Carousel/savedText';
import { cleanAddress } from './imageOf';
import { completeItem, setAlt, setImage } from './items';
import type { BeforeAfterAttributes, ComparisonItem } from './types';

/** Attributes of `core/image` that a comparison can use. */
interface ImageBlockAttributes {
	id?: number;
	url?: string;
	alt?: string;
	metadata?: { bindings?: Record< string, unknown > };
}

interface ImageBlock {
	name: string;
	attributes: ImageBlockAttributes;
}

interface GalleryAttributes {
	anchor?: string;
	/** A gallery that loads its images from a query. */
	dynamicContent?: unknown;
}

/**
 * Whether two Image blocks can become a comparison: both have a file that a
 * comparison can show, and no value from somewhere else.
 *
 * @param images Attributes of the blocks.
 * @return True for exactly two such blocks.
 */
const isPair = ( images: ImageBlockAttributes[] ) =>
	images.length === 2 &&
	images.every(
		( image ) =>
			!! cleanAddress( image.url ?? '' ) &&
			! isUploading( image.url ) &&
			! hasBindings( image )
	);

/**
 * Makes a Before/After block of two images. An empty alt text stays empty: the
 * page then shows the one of the media library.
 *
 * @param images   Attributes of two Image blocks, the before image first.
 * @param globalID HTML anchor.
 * @return The block with one comparison.
 */
const toBeforeAfter = ( images: ImageBlockAttributes[], globalID?: string ) => {
	const items = ( [ 'before', 'after' ] as const ).reduce< ComparisonItem[] >(
		( all, side, index ) => {
			const { id, url = '', alt = '' } = images[ index ];
			const attachment = Number.isInteger( id ) && id! > 0 ? id! : null;
			return setAlt( setImage( all, side, url, attachment ), side, alt );
		},
		[]
	);
	return createBlock( 'gslider-blocks/before-after', {
		items,
		...( globalID && { globalID } ),
	} );
};

/**
 * Whether a comparison tells more than its two images can: an Image block has no
 * place for the title, the text, the details and the button of a case, or for a
 * third image that shows.
 *
 * @param item        The comparison, with every key.
 * @param compareType Type of the block.
 * @return True when Image blocks would lose something the author wrote or chose.
 */
const hasMore = ( item: ComparisonItem, compareType?: string ) =>
	[
		item.eyebrow,
		item.title,
		item.textHtml,
		item.buttonText,
		item.buttonUrl,
		...item.details.flatMap( ( { label, value } ) => [ label, value ] ),
	].some( ( text ) => toPlainText( text ).trim() ) ||
	( compareType === 'three' && !! item.middleUrl );

/**
 * The two images of a comparison, as Image blocks take them.
 *
 * @param item The comparison, with every key.
 * @return Attributes of two Image blocks, the before image first.
 */
const imagesOf = ( item: ComparisonItem ): ImageBlockAttributes[] =>
	( [ 'before', 'after' ] as const ).map( ( side ) => ( {
		...( item[ `${ side }Id` ] && { id: item[ `${ side }Id` ] } ),
		url: savedText( cleanAddress( item[ `${ side }Url` ] ) ),
		alt: savedText( item[ `${ side }Alt` ] ),
	} ) );

const transforms = {
	from: [
		{
			type: 'block',
			blocks: [ 'core/image' ],
			// Both functions get a list, also for one block.
			isMultiBlock: true,
			isMatch: ( images: ImageBlockAttributes[] ) =>
				Array.isArray( images ) && isPair( images ),
			transform: ( images: ImageBlockAttributes[] ) =>
				toBeforeAfter( images ),
		},
		{
			type: 'block',
			blocks: [ 'core/gallery' ],
			isMatch: (
				{ dynamicContent }: GalleryAttributes,
				block?: { innerBlocks?: ImageBlock[] }
			) => {
				const blocks = block?.innerBlocks ?? [];
				return (
					! dynamicContent &&
					blocks.every( ( { name } ) => name === 'core/image' ) &&
					isPair( blocks.map( ( { attributes } ) => attributes ) )
				);
			},
			transform: (
				{ anchor }: GalleryAttributes,
				innerBlocks: ImageBlock[]
			) =>
				toBeforeAfter(
					innerBlocks.map( ( { attributes } ) => attributes ),
					anchor
				),
		},
	],
	to: [
		{
			type: 'block',
			blocks: [ 'core/image' ],
			isMatch: ( { items, compareType }: BeforeAfterAttributes ) => {
				const item = completeItem( items[ 0 ] );
				return (
					items.length === 1 &&
					imagesOf( item ).every( ( { url } ) => url ) &&
					! hasMore( item, compareType )
				);
			},
			transform: ( { items }: BeforeAfterAttributes ) =>
				imagesOf( completeItem( items[ 0 ] ) ).map( ( image ) =>
					createBlock( 'core/image', { ...image } )
				),
		},
	],
};

export default transforms;
