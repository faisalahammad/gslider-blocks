/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import { NORMAL_HOVER } from '@Constants';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the buttons.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ButtonsStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: Omit< PanelProps, 'deviceType' > ) => (
	<PanelBody
		title={ __( 'Buttons', 'gslider-blocks' ) }
		opened={ openPanel === 'controls' }
		onToggle={ () => onTogglePanel( 'controls' ) }
	>
		<>
			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.controlsColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { controlsColorSwitcher: value } )
				}
			/>
			{ attributes.controlsColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.controlsColor }
					onChangeColor={ ( value ) =>
						setAttributes( { controlsColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.controlsColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.controlsColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { controlsColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
	</PanelBody>
);

export default ButtonsStylePanel;
