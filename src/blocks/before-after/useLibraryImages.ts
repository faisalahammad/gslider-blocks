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
 * Asks the media library for the images of all comparisons and the watermark.
 *
 * @param items       The comparisons.
 * @param watermarkId Attachment ID of the watermark, 0 without one.
 * @return Per attachment ID what is known. An image that is still loading, was
 *         deleted or is no image has no entry.
 */
const useLibraryImages = ( items: ComparisonItem[], watermarkId = 0 ) => {
	const ids = [
		...new Set( [
			...items.flatMap( ( { beforeId, middleId, afterId } ) => [
				beforeId,
				middleId,
				afterId,
			] ),
			watermarkId,
		] ),
	]
		.filter( ( id ) => id > 0 )
		.join();
	// The same list as before while no entry has changed.
	const attachments = useSelect(
		( select ) => {
			const core = select( 'core' ) as unknown as
				| CoreSelectors
				| undefined;
			return ids
				.split( ',' )
				.filter( Boolean )
				.map(
					( id ) =>
						core?.getEntityRecord(
							'postType',
							'attachment',
							Number( id ),
							{ context: 'view' }
						)
				);
		},
		[ ids ]
	);

	return useMemo( () => {
		const images: Record< number, LibraryImage > = {};
		ids.split( ',' ).forEach( ( id, index ) => {
			const attachment = attachments[ index ];
			if ( attachment && isImageFile( attachment ) ) {
				images[ Number( id ) ] = {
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
		} );
		return images;
	}, [ ids, attachments ] );
};

export default useLibraryImages;
