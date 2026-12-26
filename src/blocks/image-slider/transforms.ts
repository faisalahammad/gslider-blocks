/* eslint-disable import/no-unresolved */
import { createBlock } from '@wordpress/blocks';
import {
	createItemIds,
	hasBindings,
	isImageCover,
	toPlainText,
} from '@Carousel/coreImageBlocks';

/** Attributes of `core/image` that a slide can use. */
interface ImageBlockAttributes {
	id?: number;
	url?: string;
	alt?: string;
	title?: string;
	/** Rich text. */
	caption?: unknown;
	href?: string;
	lightbox?: { enabled?: boolean };
	metadata?: { bindings?: Record< string, unknown > };
}

interface ImageBlock {
	name: string;
	attributes: ImageBlockAttributes;
}

/** Attributes of `core/cover` that a slide can use. */
interface CoverAttributes {
	id?: number;
	url?: string;
	alt?: string;
	backgroundType?: string;
}

/** A block in a cover. */
interface CoverChild {
	name: string;
	attributes: {
		/** Rich text of a heading or a paragraph. */
		content?: unknown;
	};
}

interface GalleryAttributes {
	anchor?: string;
	linkTo?: string;
	/** A gallery that loads its images from a query. */
	dynamicContent?: unknown;
}

/**
 * Check whether an inner block is a `core/image` entry with a usable image URL.
 *
 * @param block Inner block inside `core/gallery`.
 * @return True when the block can be converted into a slide.
 */
const isConvertibleImage = ( block: ImageBlock ) =>
	block?.name === 'core/image' && !! block?.attributes?.url;

/**
 * Check whether an inner `core/image` block uses WordPress Block Bindings.
 *
 * @param block Inner block inside `core/gallery`.
 * @return True when any image attribute is dynamically bound.
 */
const hasImageBindings = ( block: ImageBlock ) =>
	block?.name === 'core/image' && hasBindings( block.attributes );

/**
 * Transform that converts a native core/gallery block into an Image Slider block.
 * Each gallery image becomes one slide entry.
 *
 * Gallery image blocks carry `id`, `url`, `alt`, `caption`, `href`, and optional
 * `lightbox` settings in their attributes. The slider's image item schema is
 * `{ id, url, alt, link, caption, tooltipText }`, so we map the known fields and
 * leave `tooltipText` empty so the editor controls can fill it in.
 *
 * @param attributes        The gallery's own attributes.
 * @param attributes.anchor Optional HTML anchor carried over as `globalID`.
 * @param attributes.linkTo Optional gallery link destination (`lightbox`, `media`, etc.).
 * @param innerBlocks       The gallery's child blocks (core/image entries).
 * @return The transformed Image Slider block.
 */
const toImageSlider = (
	{ anchor, linkTo }: GalleryAttributes = {},
	innerBlocks: ImageBlock[] = []
) => {
	const nextId = createItemIds();
	const convertibleImages = innerBlocks.filter( isConvertibleImage );

	const images = convertibleImages.map( ( { attributes: image } ) => ( {
		id: nextId( image.id ),
		url: image.url,
		alt: image.alt || image.title || '',
		caption: toPlainText( image.caption ),
		link: image.href || '',
		tooltipText: '',
	} ) );

	const hasLinks = images.some( ( image ) => !! image.link );
	const hasCaptions = images.some( ( image ) => !! image.caption );
	const hasLightbox =
		! hasLinks &&
		( linkTo === 'lightbox' ||
			convertibleImages.some(
				( { attributes: image } ) => !! image?.lightbox?.enabled
			) );

	return createBlock( 'gslider-blocks/image-slider', {
		globalID: anchor || '',
		images,
		enableimageLinks: hasLinks,
		enableLightbox: {
			Desktop: hasLightbox,
			Tablet: hasLightbox,
			Mobile: hasLightbox,
		},
		showCaption: {
			Desktop: hasCaptions,
			Tablet: hasCaptions,
			Mobile: hasCaptions,
		},
	} );
};

/**
 * Whether a file is still on its way to the media library. Its address works in
 * this browser tab only.
 *
 * @param url Address of the image.
 * @return True for a `blob:` URL.
 */
const isUploading = ( url?: string ) => !! url?.startsWith( 'blob:' );

/**
 * Whether an Image block can become a slide.
 *
 * @param image Attributes of the block.
 * @return True when it has a file.
 */
const isUsableImage = ( image: ImageBlockAttributes ) =>
	!! image.url && ! isUploading( image.url );

/**
 * Whether a Cover block can become a slide.
 *
 * @param cover Attributes of the block.
 * @return True when its background is an image with a file.
 */
const isUsableCover = ( cover: CoverAttributes ) =>
	isImageCover( cover ) && ! isUploading( cover.url );

/**
 * Transform that converts Image blocks into one Image Slider block, as if they
 * were in a gallery.
 *
 * @param images Attributes of each selected block.
 * @return The transformed Image Slider block.
 */
const fromImages = ( images: ImageBlockAttributes[] ) =>
	toImageSlider(
		{},
		images
			.filter( isUsableImage )
			.map( ( attributes ) => ( { name: 'core/image', attributes } ) )
	);

/**
 * Get the caption for the slide of a cover: its first heading or paragraph with
 * text. Blocks inside other blocks do not count.
 *
 * @param blocks The blocks in the cover.
 * @return Plain text, empty when there is none.
 */
const coverCaption = ( blocks: CoverChild[] = [] ) =>
	blocks
		.filter( ( { name } ) =>
			[ 'core/heading', 'core/paragraph' ].includes( name )
		)
		// A line break keeps the words on both sides of it apart.
		.map( ( { attributes: { content } } ) =>
			toPlainText(
				String( content ?? '' ).replace( /<br\b[^>]*>/gi, ' ' )
			).trim()
		)
		.find( Boolean ) ?? '';

/**
 * Transform that converts Cover blocks into one Image Slider block, one slide
 * per cover with an image. The overlay and the other blocks in a cover are not
 * carried over.
 *
 * @param covers      Attributes of each selected block.
 * @param innerBlocks The blocks in each cover, in the same order.
 * @return The transformed Image Slider block.
 */
const fromCovers = (
	covers: CoverAttributes[],
	innerBlocks: CoverChild[][] = []
) => {
	const nextId = createItemIds();
	const images = covers
		.map( ( cover, index ) => ( { cover, blocks: innerBlocks[ index ] } ) )
		.filter( ( { cover } ) => isUsableCover( cover ) )
		.map( ( { cover, blocks } ) => ( {
			id: nextId( cover.id ),
			url: cover.url,
			alt: cover.alt || '',
			caption: coverCaption( blocks ),
			link: '',
			tooltipText: '',
		} ) );
	const hasCaptions = images.some( ( { caption } ) => !! caption );

	return createBlock( 'gslider-blocks/image-slider', {
		images,
		showCaption: {
			Desktop: hasCaptions,
			Tablet: hasCaptions,
			Mobile: hasCaptions,
		},
	} );
};

const transforms = {
	from: [
		// With `isMultiBlock` both functions get a list, also for one block.
		{
			type: 'block',
			blocks: [ 'core/image' ],
			isMultiBlock: true,
			isMatch: ( images: ImageBlockAttributes[] ) =>
				Array.isArray( images ) &&
				! images.some( hasBindings ) &&
				images.some( isUsableImage ),
			transform: fromImages,
		},
		{
			type: 'block',
			blocks: [ 'core/cover' ],
			isMultiBlock: true,
			isMatch: ( covers: CoverAttributes[] ) =>
				Array.isArray( covers ) && covers.some( isUsableCover ),
			transform: fromCovers,
		},
		{
			type: 'block',
			blocks: [ 'core/gallery' ],
			// Dynamic galleries, bound images, empty galleries, or galleries without populated images cannot be converted without losing data.
			isMatch: (
				{ dynamicContent }: GalleryAttributes,
				block?: { innerBlocks?: ImageBlock[] }
			) =>
				! dynamicContent &&
				! block?.innerBlocks?.some( hasImageBindings ) &&
				block?.innerBlocks?.some( isConvertibleImage ),
			transform: toImageSlider,
		},
	],
};

export default transforms;
