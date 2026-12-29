/* eslint-disable import/no-unresolved */
import type { Media } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import isImageFile from '@Carousel/isImageFile';
import type { LibraryImage } from './imageOf';
import type { ComparisonItem } from './types';

/** An attachment, as the REST API gives it. */
interface Attachment extends Pick< Media, 'media_type' | 'mime_type' > {
	source_url: string;
	alt_text?: string;
	media_details?: {
		width?: number;
		height?: number;
		sizes?: Record<
			string,
			{ source_url: string; width: number; height: number }
		>;
	};
}

interface CoreSelectors {
	getEntityRecord: (
		kind: string,
		name: string,
		id: number,
		query: { context: string }
	) => Attachment | undefined;
}

/**
 * Asks the media library for the images of a comparison and the watermark.
 *
 * @param item        The comparison.
 * @param watermarkId Attachment ID of the watermark, 0 without one.
 * @return Per attachment ID what is known. An image that is still loading, was
 *         deleted or is no image has no entry.
 */
const useLibraryImages = ( item?: ComparisonItem, watermarkId = 0 ) => {
	const useAttachment = ( id = 0 ) =>
		useSelect(
			( select ) =>
				id > 0
					? (
							select( 'core' ) as unknown as
								| CoreSelectors
								| undefined
					   )?.getEntityRecord( 'postType', 'attachment', id, {
							context: 'view',
					  } )
					: undefined,
			[ id ]
		);
	const beforeId = item?.beforeId;
	const middleId = item?.middleId;
	const afterId = item?.afterId;
	const before = useAttachment( beforeId );
	const middle = useAttachment( middleId );
	const after = useAttachment( afterId );
	const watermark = useAttachment( watermarkId );

	return useMemo( () => {
		const images: Record< number, LibraryImage > = {};
		const add = ( id?: number, attachment?: Attachment ) => {
			if ( id && attachment && isImageFile( attachment ) ) {
				images[ id ] = {
					url: attachment.source_url,
					alt: attachment.alt_text ?? '',
					width: attachment.media_details?.width ?? 0,
					height: attachment.media_details?.height ?? 0,
					sizes: Object.fromEntries(
						Object.entries(
							attachment.media_details?.sizes ?? {}
						).map( ( [ name, { source_url: url, ...file } ] ) => [
							name,
							{ ...file, url },
						] )
					),
				};
			}
		};
		add( beforeId, before );
		add( middleId, middle );
		add( afterId, after );
		add( watermarkId, watermark );
		return images;
	}, [
		beforeId,
		before,
		middleId,
		middle,
		afterId,
		after,
		watermarkId,
		watermark,
	] );
};

export default useLibraryImages;
