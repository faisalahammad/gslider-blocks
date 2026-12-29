import { MediaPlaceholder } from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import type imageOf from '../imageOf';
import type { ImageSide } from '../types';

const titleOf = ( side: ImageSide ) =>
	( {
		before: __( 'Before image', 'gslider-blocks' ),
		middle: __( 'Middle image', 'gslider-blocks' ),
		after: __( 'After image', 'gslider-blocks' ),
	} )[ side ];

interface ImagePlaceholdersProps {
	/** The images the comparison needs, in their order. */
	sides: ImageSide[];
	/** The image of each side; its address is empty without an image. */
	images: Record< ImageSide, ReturnType< typeof imageOf > >;
	onSelect: ( side: ImageSide, media?: Media ) => void;
	onSelectAddress: ( side: ImageSide, address: string ) => void;
	onError: ( error: string | Error ) => void;
}

/**
 * The canvas while an image is missing: a place to choose it, and the others
 * that are there.
 *
 * @param props                 Component properties.
 * @param props.sides           The images the comparison needs.
 * @param props.images          The image of each side.
 * @param props.onSelect        Gets the side and the chosen or uploaded file.
 * @param props.onSelectAddress Gets the side and a typed address.
 * @param props.onError         Gets the message of a failed upload.
 * @return All sides next to each other.
 */
const ImagePlaceholders = ( {
	sides,
	images,
	onSelect,
	onSelectAddress,
	onError,
}: ImagePlaceholdersProps ) => (
	<div
		className={ `gslider-before-after-sides${
			sides.length > 2 ? ' has-three' : ''
		}` }
	>
		{ sides.map( ( side ) =>
			! images[ side ].src ? (
				<MediaPlaceholder
					key={ side }
					icon={
						<span className="dashicons dashicons-format-image" />
					}
					labels={ {
						title: titleOf( side ),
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
