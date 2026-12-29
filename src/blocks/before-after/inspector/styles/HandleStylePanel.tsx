/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { handleShape, hasHandleIcon } from '../../handleShape';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: size and colors of the handle, width and color of the line.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const HandleStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const shape = handleShape( attributes.handleShape );
	const deviceType = attributes.deviceType as Device;

	return (
		<PanelBody
			title={ __( 'Handle and Divider', 'gslider-blocks' ) }
			opened={ openPanel === 'handle' }
			onToggle={ () => onTogglePanel( 'handle' ) }
		>
			{ shape !== 'none' && (
				<ResponsiveRangeControl
					label={ __( 'Handle Size', 'gslider-blocks' ) }
					rangeValue={ attributes.handleSize }
					onChangeValue={ ( value ) =>
						setAttributes( { handleSize: value } )
					}
					deviceType={ deviceType }
					isRangeUnit={ false }
					min={ 12 }
					max={ 120 }
					step={ 1 }
					resetFallbackValue=""
				/>
			) }
			{ hasHandleIcon( shape ) && (
				<ColorControl
					label={ __( 'Icon Color', 'gslider-blocks' ) }
					color={ attributes.handleColor }
					onChangeColor={ ( value ) =>
						setAttributes( { handleColor: value ?? '' } )
					}
					defaultColor=""
				/>
			) }
			{ shape !== 'none' && shape !== 'arrows' && (
				<>
					<ColorControl
						label={ __( 'Handle Background', 'gslider-blocks' ) }
						color={ attributes.handleBackgroundColor }
						onChangeColor={ ( value ) =>
							setAttributes( {
								handleBackgroundColor: value ?? '',
							} )
						}
						defaultColor=""
					/>
					<ColorControl
						label={ __( 'Handle Border Color', 'gslider-blocks' ) }
						color={ attributes.handleBorderColor }
						onChangeColor={ ( value ) =>
							setAttributes( { handleBorderColor: value ?? '' } )
						}
						defaultColor=""
					/>
				</>
			) }
			{ attributes.showDivider !== false && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Line Width', 'gslider-blocks' ) }
						rangeValue={ attributes.dividerWidth }
						onChangeValue={ ( value ) =>
							setAttributes( { dividerWidth: value } )
						}
						deviceType={ deviceType }
						isRangeUnit={ false }
						min={ 1 }
						max={ 20 }
						step={ 1 }
						resetFallbackValue=""
					/>
					<ColorControl
						label={ __( 'Line Color', 'gslider-blocks' ) }
						color={ attributes.dividerColor }
						onChangeColor={ ( value ) =>
							setAttributes( { dividerColor: value ?? '' } )
						}
						defaultColor=""
					/>
				</>
			) }
		</PanelBody>
	);
};

export default HandleStylePanel;
