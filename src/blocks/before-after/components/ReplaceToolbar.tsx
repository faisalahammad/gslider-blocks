import {
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import type { ComparisonItem, Side } from '../types';

interface ReplaceToolbarProps {
	item: ComparisonItem;
	/** The sides that have an image. */
	sides: Side[];
	onSelect: ( side: Side, media?: Media ) => void;
}

/**
 * Block toolbar: a button for each image that replaces it.
 *
 * @param props          Component properties.
 * @param props.item     The comparison.
 * @param props.sides    The sides that have an image.
 * @param props.onSelect Gets the side and the chosen file.
 * @return The buttons.
 */
const ReplaceToolbar = ( { item, sides, onSelect }: ReplaceToolbarProps ) => (
	<BlockControls>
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

export default ReplaceToolbar;
