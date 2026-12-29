import {
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import type { ComparisonItem, ImageSide } from '../types';

const replaceText = ( side: ImageSide ) =>
	( {
		before: __( 'Replace before image', 'gslider-blocks' ),
		middle: __( 'Replace middle image', 'gslider-blocks' ),
		after: __( 'Replace after image', 'gslider-blocks' ),
	} )[ side ];

interface ImageToolbarProps {
	item: ComparisonItem;
	/** The sides that have an image. */
	sides: ImageSide[];
	onSelect: ( side: ImageSide, media?: Media ) => void;
	/** Without it there is no button to exchange them. */
	onSwap?: () => void;
}

/**
 * Block toolbar: a button that exchanges the before and the after image, and one for each image that
 * replaces it.
 *
 * @param props          Component properties.
 * @param props.item     The comparison.
 * @param props.sides    The sides that have an image.
 * @param props.onSelect Gets the side and the chosen file.
 * @param props.onSwap   Exchanges the images.
 * @return The buttons.
 */
const ImageToolbar = ( {
	item,
	sides,
	onSelect,
	onSwap,
}: ImageToolbarProps ) => (
	<BlockControls>
		{ onSwap && (
			<ToolbarGroup>
				<ToolbarButton onClick={ onSwap }>
					{ __( 'Swap images', 'gslider-blocks' ) }
				</ToolbarButton>
			</ToolbarGroup>
		) }
		<MediaUploadCheck>
			<ToolbarGroup>
				{ sides.map( ( side ) => (
					<MediaUpload
						key={ side }
						allowedTypes={ [ 'image' ] }
						value={ item[ `${ side }Id` ] }
						onSelect={ ( media ) =>
							onSelect( side, media as Media )
						}
						render={ ( { open } ) => (
							<ToolbarButton onClick={ open }>
								{ replaceText( side ) }
							</ToolbarButton>
						) }
					/>
				) ) }
			</ToolbarGroup>
		</MediaUploadCheck>
	</BlockControls>
);

export default ImageToolbar;
