/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { BaseControl, PanelBody, ToggleControl } from '@wordpress/components';
import IconPicker from '@Components/icon-picker';
import SelectControls from '@Components/select-controls';
import { hasHandleIcon } from '../../handleShape';
import type { PanelProps } from '../../types';

const HANDLE_SHAPES = [
	{ label: __( 'Circle', 'gslider-blocks' ), value: 'circle' },
	{ label: __( 'Pill', 'gslider-blocks' ), value: 'pill' },
	{ label: __( 'Bar', 'gslider-blocks' ), value: 'bar' },
	{ label: __( 'Arrows', 'gslider-blocks' ), value: 'arrows' },
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
];

/**
 * General tab: the shape and the icon of the handle, and whether the line shows.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const HandlePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const { handleShape, handleIcon, showDivider } = attributes;

	return (
		<PanelBody
			title={ __( 'Handle and Divider', 'gslider-blocks' ) }
			opened={ openPanel === 'handle' }
			onToggle={ () => onTogglePanel( 'handle' ) }
		>
			<SelectControls
				label={ __( 'Handle Shape', 'gslider-blocks' ) }
				options={ HANDLE_SHAPES }
				value={ handleShape }
				onChange={ ( value ) =>
					setAttributes( { handleShape: value } )
				}
			/>
			{ hasHandleIcon( handleShape ) && (
				<BaseControl
					help={ __( 'Empty shows two arrows.', 'gslider-blocks' ) }
					__nextHasNoMarginBottom
				>
					<BaseControl.VisualLabel>
						{ __( 'Handle Icon', 'gslider-blocks' ) }
					</BaseControl.VisualLabel>
					<IconPicker
						value={ handleIcon }
						setIconHandler={ ( value ) =>
							setAttributes( { handleIcon: value } )
						}
					/>
				</BaseControl>
			) }
			<ToggleControl
				label={ __( 'Show Divider Line', 'gslider-blocks' ) }
				checked={ showDivider !== false }
				onChange={ ( value ) =>
					setAttributes( { showDivider: value } )
				}
			/>
		</PanelBody>
	);
};

export default HandlePanel;
