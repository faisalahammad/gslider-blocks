/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Inspector
 * General tab: the images and how they are compared. Advanced tab: the wrapper,
 * as in every block. The Style tab shows once it has a setting.
 */

import { useState, memo } from '@wordpress/element';
import InspectorControl from '@Components/inspector-controls';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import ComparisonPanel from './inspector/general/ComparisonPanel';
import ImagesPanel from './inspector/general/ImagesPanel';
import type { Device, InspectorProps } from './types';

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
	const [ openAdvancedPanel, setOpenAdvancedPanel ] = useState<
		string | null
	>( 'layout' );
	const toggleAdvancedPanel = ( panel: string ) =>
		setOpenAdvancedPanel( ( open ) => ( open === panel ? null : panel ) );

	return (
		<InspectorControl
			generalControls={
				<>
					<ImagesPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					<ComparisonPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
				</>
			}
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ attributes.deviceType as Device }
					openPanel={ openAdvancedPanel }
					onTogglePanel={ toggleAdvancedPanel }
				/>
			}
		/>
	);
};

export default memo( Inspector );
