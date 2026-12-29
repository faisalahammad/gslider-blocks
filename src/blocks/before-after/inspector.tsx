/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Inspector
 * General tab: the images.
 */

import { useState, memo } from '@wordpress/element';
import InspectorControl from '@Components/inspector-controls';
import ImagesPanel from './inspector/general/ImagesPanel';
import type { InspectorProps } from './types';

/**
 * Before/After inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes }: InspectorProps ) => {
	const [ openPanel, setOpenPanel ] = useState< string | null >( 'images' );
	const togglePanel = ( panel: string ) =>
		setOpenPanel( ( open ) => ( open === panel ? null : panel ) );

	return (
		<InspectorControl
			generalControls={
				<ImagesPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanel={ openPanel }
					onTogglePanel={ togglePanel }
				/>
			}
		/>
	);
};

export default memo( Inspector );
