/* eslint-disable import/no-unresolved */
import { parseVideo } from '@Carousel/embedVideo';
import savedText from '@Carousel/savedText';
import { usesFeature } from './compareTypes/features';
import type { CompareType } from './compareTypes/features';
import { cleanAddress } from './imageOf';
import type { ComparisonItem, Side } from './types';

/**
 * The address of a file, as VideoPair::FILE of PHP has it. The two readers of
 * video links take a space or a missing slash each in its own way.
 */
const FILE =
	/^[ \t\r\n]*https?:\/\/[\w.\u0080-\uffff-]+(?::\d+)?\/[^\0- "'<>\\?#]+\.(?:mp4|m4v|webm|ogv|ogg|mov)(?:[?#][^\0- "'<>\\]*)?[ \t\r\n]*$/i;

/**
 * Reads the address of a video file.
 *
 * @param stored Stored address.
 * @return The address, empty for anything but a file that a browser plays.
 */
export const videoFile = ( stored: string ) => {
	const address = savedText( stored ).trim();
	return FILE.test( stored ) && parseVideo( address )?.type === 'file'
		? cleanAddress( address )
		: '';
};

/**
 * The video files of a comparison, as VideoPair::files() of PHP decides it.
 *
 * @param item        The comparison, with every key.
 * @param compareType Type of the comparison.
 * @return Both addresses, or nothing: then the images show.
 */
const videosOf = (
	item: ComparisonItem,
	compareType: CompareType
): Record< Side, string > | null => {
	if ( ! usesFeature( compareType, 'video' ) ) {
		return null;
	}
	const before = videoFile( item.beforeVideoUrl );
	const after = videoFile( item.afterVideoUrl );
	return before && after ? { before, after } : null;
};

export default videosOf;
