/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import type { Device, PanelProps } from '../../types';

const DIRECTION_OPTIONS = [
	{ label: __( 'Left/Right', 'gslider-blocks' ), value: 'horizontal' },
	{ label: __( 'Up/Down', 'gslider-blocks' ), value: 'vertical' },
];

const MOVE_ON_OPTIONS = [
	{ label: __( 'Drag', 'gslider-blocks' ), value: 'drag' },
	{ label: __( 'Hover', 'gslider-blocks' ), value: 'hover' },
	{ label: __( 'Click', 'gslider-blocks' ), value: 'click' },
];

/**
 * General tab: how a visitor compares the images.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ComparisonPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const { orientation, swapSides, startPosition, moveOn, hoverReturn } =
		attributes;
	const deviceType = attributes.deviceType as Device;
	const isHover = moveOn === 'hover';

	return (
		<PanelBody
			title={ __( 'Comparison', 'gslider-blocks' ) }
			opened={ openPanel === 'comparison' }
			onToggle={ () => onTogglePanel( 'comparison' ) }
		>
			<ResponsiveAlignmentControl
				label={ __( 'Divider Direction', 'gslider-blocks' ) }
				options={ DIRECTION_OPTIONS }
				alignmentValue={ orientation }
				setAlignmentValue={ ( value ) =>
					setAttributes( { orientation: value } )
				}
				deviceType={ deviceType }
				// The control also writes a name of its own, which is no attribute.
				setAttributes={ () => {} }
			/>
			<ToggleControl
				label={ __( 'Swap Sides', 'gslider-blocks' ) }
				help={ __(
					'Puts the after image where the before image stands. The labels go with their images.',
					'gslider-blocks'
				) }
				checked={ swapSides === true }
				onChange={ ( value ) => setAttributes( { swapSides: value } ) }
			/>
			<ResponsiveRangeControl
				label={ __( 'Start Position', 'gslider-blocks' ) }
				min={ 0 }
				max={ 100 }
				step={ 1 }
				rangeValue={ startPosition }
				onChangeValue={ ( value ) =>
					setAttributes( { startPosition: value } )
				}
				deviceType={ deviceType }
				// An empty tablet or phone value follows the larger device.
				resetFallbackValue={ deviceType === 'Desktop' ? 50 : '' }
				isRangeUnit={ false }
			/>
			<SwitcherControl
				label={ __( 'Move On', 'gslider-blocks' ) }
				options={ MOVE_ON_OPTIONS }
				value={ isHover || moveOn === 'click' ? moveOn : 'drag' }
				onChange={ ( value ) => setAttributes( { moveOn: value } ) }
				help={
					isHover
						? __(
								'On touch screens visitors drag or tap.',
								'gslider-blocks'
						  )
						: undefined
				}
			/>
			{ isHover && (
				<ToggleControl
					label={ __( 'Return to Start', 'gslider-blocks' ) }
					help={ __(
						'The divider goes back after the mouse has left the picture.',
						'gslider-blocks'
					) }
					checked={ hoverReturn }
					onChange={ ( value ) =>
						setAttributes( { hoverReturn: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default ComparisonPanel;
