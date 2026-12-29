import { MediaPlaceholder } from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import type imageOf from '../imageOf';
import type { Side } from '../types';

interface ImagePlaceholdersProps {
	/** The image of each side; its address is empty without an image. */
	images: Record< Side, ReturnType< typeof imageOf > >;
	onSelect: ( side: Side, media?: Media ) => void;
	onSelectAddress: ( side: Side, address: string ) => void;
	onError: ( error: string | Error ) => void;
}

/**
 * The canvas while an image is missing: a place to choose it, and the other
 * image when there is one.
 *
 * @param props                 Component properties.
 * @param props.images          The image of each side.
 * @param props.onSelect        Gets the side and the chosen or uploaded file.
 * @param props.onSelectAddress Gets the side and a typed address.
 * @param props.onError         Gets the message of a failed upload.
 * @return Both sides next to each other.
 */
const ImagePlaceholders = ( {
	images,
	onSelect,
	onSelectAddress,
	onError,
}: ImagePlaceholdersProps ) => (
	<div className="gslider-before-after-sides">
		{ ( [ 'before', 'after' ] as const ).map( ( side ) =>
			! images[ side ].src ? (
				<MediaPlaceholder
					key={ side }
					icon={
						<span className="dashicons dashicons-format-image" />
					}
					labels={ {
						title:
							side === 'before'
								? __( 'Before image', 'gslider-blocks' )
								: __( 'After image', 'gslider-blocks' ),
						instructions: __(
							'Upload an image or choose one from your media library.',
							'gslider-blocks'
						),
					} }
					onSelect={ ( media ) => onSelect( side, media as Media ) }
					onSelectURL={ ( address ) =>
						onSelectAddress( side, address )
					}
					onError={ onError }
					accept="image/*"
					allowedTypes={ [ 'image' ] }
				/>
			) : (
				<img
					key={ side }
					src={ images[ side ].src }
					alt={ images[ side ].alt }
				/>
			)
		) }
	</div>
);

export default ImagePlaceholders;
