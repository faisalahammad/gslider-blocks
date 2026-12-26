import { getVideoFileUrl } from '@Carousel/VideoBackgroundMarkup';

/**
 * The background video of a slide. Slides saved before have no `backgroundType`.
 *
 * @param {Object} item Slide item.
 * @return {string} Video URL, or an empty string.
 */
export const getVideoBackgroundUrl = ( item ) =>
	item.backgroundType === 'video' ? getVideoFileUrl( item.videoUrl ) : '';
