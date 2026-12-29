import {
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import type { ComparisonItem, Side } from '../types';

interface ImageToolbarProps {
	item: ComparisonItem;
	/** The sides that have an image. */
	sides: Side[];
	onSelect: ( side: Side, media?: Media ) => void;
	onSwap: () => void;
}

/**
 * Block toolbar: a button that exchanges the images, and one for each image that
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
		<ToolbarGroup>
			<ToolbarButton onClick={ onSwap }>
				{ __( 'Swap images', 'gslider-blocks' ) }
			</ToolbarButton>
		</ToolbarGroup>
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
								{ side === 'before'
									? __(
											'Replace before image',
											'gslider-blocks'
									  )
									: __(
											'Replace after image',
											'gslider-blocks'
									  ) }
							</ToolbarButton>
						) }
					/>
				) ) }
			</ToolbarGroup>
		</MediaUploadCheck>
	</BlockControls>
);

export default ImageToolbar;
