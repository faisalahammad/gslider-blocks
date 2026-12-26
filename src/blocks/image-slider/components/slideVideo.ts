import type { SliderImage } from '../types';

/** Only a strict ID match is stored, so the ID is safe to put in an embed URL later */
const VIDEO_ID_PATTERNS: Record< string, RegExp > = {
	youtube:
		/^(?:(?:https?:)?\/\/)?(?:[\w-]+\.)*(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i,
	/** A showcase, album, channel or group name is not the video ID, an unlisted video keeps its hash as id/hash */
	vimeo: /^(?:(?:https?:)?\/\/)?(?:[\w-]+\.)*vimeo\.com\/(?:(?:showcase|album|channels|groups)\/[^/?#]+\/|(?!(?:showcase|album|channels|groups)\/|\d+\/)[^/?#]+\/)*(\d+(?:\/[\da-f]+)?)(?:[/?#]|$)/i,
};

/**
 * The ID in the address of a YouTube or Vimeo video.
 *
 * @param type `youtube` or `vimeo`.
 * @param url  Address.
 * @return The ID, or an empty string.
 */
export const getVideoExternalId = ( type: string, url: string | undefined ) => {
	const value = ( url || '' ).trim();
	const id = value.match( VIDEO_ID_PATTERNS[ type ] )?.[ 1 ] || '';
	// Unlisted player links keep the hash in ?h= instead of the path
	const hash =
		type === 'vimeo' &&
		! id.includes( '/' ) &&
		value.match( /[?&]h=([\da-f]+)/i )?.[ 1 ];
	const videoId = id && hash ? `${ id }/${ hash }` : id;
	// Vimeo hashes are lowercase hex, the frontend only accepts that form
	return type === 'vimeo' ? videoId.toLowerCase() : videoId;
};

/** What the video popover holds. */
export interface SlideVideo {
	videoSource: string;
	videoExternalUrl: string;
	videoExternalId: string;
	videoFileUrl?: string;
	videoFileId?: number;
	/** Only for a file. */
	videoPlayback?: string;
}

export type Poster = Pick< SliderImage, 'id' | 'url' | 'alt' >;

/**
 * A slide with another video. It keeps only the keys of its source.
 *
 * @param slide Slide.
 * @param video What the popover holds, for all sources.
 * @return The changed slide.
 */
export const withVideo = (
	slide: SliderImage,
	video: SlideVideo
): SliderImage => {
	const { videoFileUrl, videoFileId, videoPlayback, ...others } = slide;
	const { videoSource } = video;
	const isExternal = videoSource === 'youtube' || videoSource === 'vimeo';
	return {
		...others,
		videoSource,
		videoExternalUrl: isExternal ? video.videoExternalUrl : '',
		videoExternalId: isExternal ? video.videoExternalId : '',
		...( videoSource === 'file' && {
			videoFileUrl: video.videoFileUrl,
			videoFileId: video.videoFileId,
			// A video that a click starts has no such key.
			...( video.videoPlayback && {
				videoPlayback: video.videoPlayback,
			} ),
		} ),
	};
};

/**
 * A slide with another image. Two slides never get the same ID: the editor
 * tells them apart by it.
 *
 * @param slide  Slide.
 * @param poster The new image, or null to keep the one there is.
 * @param images All slides.
 * @return The changed slide.
 */
export const withPoster = (
	slide: SliderImage,
	poster: Poster | null,
	images: SliderImage[]
): SliderImage => {
	if ( ! poster ) {
		return slide;
	}
	const isTaken = images.some(
		( { id } ) => id === poster.id && id !== slide.id
	);
	return { ...slide, ...poster, id: isTaken ? slide.id : poster.id };
};
