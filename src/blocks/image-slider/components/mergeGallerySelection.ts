import type { SliderImage } from '../types';

/**
 * The slides the media library does not know, as they have no ID, by the ID of
 * the chosen slide they stand behind. Those at the start have the key 0.
 *
 * @param chosen IDs of the chosen images.
 * @param images The slides there are now.
 * @return The slides without an ID, in groups.
 */
const slidesWithoutId = (
	chosen: Set< SliderImage[ 'id' ] >,
	images: SliderImage[]
) => {
	const groups = new Map< SliderImage[ 'id' ], SliderImage[] >();
	let before: SliderImage[ 'id' ] = 0;
	images.forEach( ( image ) => {
		if ( ! image.id ) {
			groups.set( before, [ ...( groups.get( before ) ?? [] ), image ] );
		} else if ( chosen.has( image.id ) ) {
			before = image.id;
		}
	} );
	return groups;
};

/**
 * The slides after a new choice in the gallery. A slide that stays keeps what
 * was set for it in the block. A setting added to the slides later belongs in
 * here too, or "Edit images" drops it. The gallery cannot show a slide without
 * an ID, so such a slide stays, behind the slide it stood behind.
 *
 * @param selection The chosen images, as slides with nothing set.
 * @param images    The slides there are now.
 * @return The new slides, in the order of the selection.
 */
const mergeGallerySelection = (
	selection: SliderImage[],
	images: SliderImage[]
): SliderImage[] => {
	const others = slidesWithoutId(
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
