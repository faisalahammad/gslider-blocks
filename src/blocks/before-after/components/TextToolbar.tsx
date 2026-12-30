/* eslint-disable import/no-unresolved */
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ToolbarCaptionIcon } from '@Utils/svgIcons';

interface TextToolbarProps {
	isPressed: boolean;
	onToggle: () => void;
}

/**
 * Block toolbar: a button that shows the fields for a title and a text while
 * they are empty.
 *
 * @param props           Component properties.
 * @param props.isPressed Whether they show.
 * @param props.onToggle  Shows or hides them.
 * @return The button.
 */
const TextToolbar = ( { isPressed, onToggle }: TextToolbarProps ) => (
	<BlockControls>
		<ToolbarGroup>
			<ToolbarButton
				icon={ <ToolbarCaptionIcon /> }
				label={ __( 'Title and text', 'gslider-blocks' ) }
				isActive={ isPressed }
				onClick={ onToggle }
			/>
		</ToolbarGroup>
	</BlockControls>
);

export default TextToolbar;
