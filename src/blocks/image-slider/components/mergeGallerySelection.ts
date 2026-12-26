import type { SliderImage } from '../types';

/**
 * Whether the media library cannot know a slide. "Duplicate" gives a copy the
 * time in milliseconds and a fraction as its ID, and a slide made from an image
 * without an ID gets the time alone. The IDs of the library are far below that.
 *
 * @param slide    The slide.
 * @param slide.id
 * @return Whether its ID is missing or made up.
 */
const isUnknownToLibrary = ( { id }: SliderImage ) =>
	! id || id % 1 !== 0 || id >= 1e12;

/**
 * The slides the media library does not know, by the ID of the chosen slide
 * they stand behind. Those at the start have the key 0.
 *
 * @param chosen IDs of the chosen images.
 * @param images The slides there are now.
 * @return The slides the library does not know, in groups.
 */
const unknownSlides = (
	chosen: Set< SliderImage[ 'id' ] >,
	images: SliderImage[]
) => {
	const groups = new Map< SliderImage[ 'id' ], SliderImage[] >();
	let before: SliderImage[ 'id' ] = 0;
	images.forEach( ( image ) => {
		if ( isUnknownToLibrary( image ) ) {
			groups.set( before, [ ...( groups.get( before ) ?? [] ), image ] );
		} else if ( chosen.has( image.id ) ) {
			before = image.id;
		}
	} );
	return groups;
};

const BUTTON_KEYS = [
	'buttonText',
	'buttonLink',
	'buttonTargetLink',
	'buttonNofollow',
	'buttonSponsored',
] as const;

const buttonOf = ( slide: SliderImage ): Partial< SliderImage > =>
	Object.fromEntries(
		BUTTON_KEYS.filter( ( key ) => key in slide ).map( ( key ) => [
			key,
			slide[ key ],
		] )
	);

/**
 * The slides after a new choice in the gallery. A slide that stays keeps what
 * was set for it in the block. A setting added to the slides later belongs in
 * here too, or "Edit images" drops it. The gallery cannot show a copy or a slide
 * without an ID, so such a slide stays, behind the slide it stood behind.
 *
 * @param selection The chosen images, as slides with nothing set.
 * @param images    The slides there are now.
 * @return The new slides, in the order of the selection.
 */
const mergeGallerySelection = (
	selection: SliderImage[],
	images: SliderImage[]
): SliderImage[] => {
	const others = unknownSlides(
		new Set( selection.map( ( { id } ) => id ) ),
		images
	);
	const merged = selection.map( ( fresh ) => {
		const existing = images.find( ( image ) => image.id === fresh.id );
		if ( ! existing ) {
			return fresh;
		}
		return {
			...fresh,
			link: existing.link ?? fresh.link,
			tooltipText: existing.tooltipText ?? fresh.tooltipText,
			videoSource: existing.videoSource ?? fresh.videoSource,
			videoExternalUrl:
				existing.videoExternalUrl ?? fresh.videoExternalUrl,
			videoExternalId: existing.videoExternalId ?? fresh.videoExternalId,
			...( existing.videoFileUrl && {
				videoFileUrl: existing.videoFileUrl,
			} ),
			...( existing.videoFileId && {
				videoFileId: existing.videoFileId,
			} ),
			...( existing.videoPlayback && {
				videoPlayback: existing.videoPlayback,
			} ),
			...buttonOf( existing ),
			...( existing.overlayColor && {
				overlayColor: existing.overlayColor,
			} ),
			...( 'altDecorative' in existing && {
				altDecorative: existing.altDecorative,
			} ),
			...( existing.hidden === true && { hidden: true } ),
			...( existing.slideHash && { slideHash: existing.slideHash } ),
			// The other slides follow the media library.
			...( existing.textEdited && {
				alt: existing.alt,
				caption: existing.caption,
				textEdited: true,
			} ),
		};
	} );
	return [
		...( others.get( 0 ) ?? [] ),
		...merged.flatMap( ( slide ) => [
			slide,
			...( others.get( slide.id ) ?? [] ),
		] ),
	];
};

export default mergeGallerySelection;
