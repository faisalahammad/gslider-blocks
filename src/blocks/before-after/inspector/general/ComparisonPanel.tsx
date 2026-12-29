/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import { compareTypeOf, usesFeature } from '../../compareTypes/features';
import type { Device, PanelProps } from '../../types';
import FilterControls from './FilterControls';
import SideBySideControls from './SideBySideControls';
import SpotlightControls from './SpotlightControls';

const TYPE_OPTIONS = [
	{ label: __( 'Wipe', 'gslider-blocks' ), value: 'wipe' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
	{ label: __( 'Switch', 'gslider-blocks' ), value: 'switch' },
	{ label: __( 'Diagonal', 'gslider-blocks' ), value: 'diagonal' },
	{ label: __( 'Curve', 'gslider-blocks' ), value: 'curve' },
	{ label: __( 'Three Images', 'gslider-blocks' ), value: 'three' },
	{ label: __( 'Side by Side', 'gslider-blocks' ), value: 'sideBySide' },
	{ label: __( 'Spotlight', 'gslider-blocks' ), value: 'spotlight' },
	{ label: __( 'Filter', 'gslider-blocks' ), value: 'filter' },
];

const SWITCH_OPTIONS = [
	{ label: __( 'Buttons', 'gslider-blocks' ), value: 'buttons' },
	{ label: __( 'Press and Hold', 'gslider-blocks' ), value: 'hold' },
];

const CURVE_OPTIONS = [
	{ label: __( 'Wave', 'gslider-blocks' ), value: 'wave' },
	{ label: __( 'Arc', 'gslider-blocks' ), value: 'arc' },
];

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
	const {
		compareType,
		switchMode,
		diagonalAngle,
		curveShape,
		orientation,
		swapSides,
		startPosition,
		moveOn,
		hoverReturn,
		showExpandButton,
	} = attributes;
	const uses = ( feature: Parameters< typeof usesFeature >[ 1 ] ) =>
		usesFeature( compareType, feature );
	const deviceType = attributes.deviceType as Device;
	// With two dividers the mouse cannot tell which one it means.
	const canHover = uses( 'hover' );
	const isHover = canHover && moveOn === 'hover';

	return (
		<PanelBody
			title={ __( 'Comparison', 'gslider-blocks' ) }
			opened={ openPanel === 'comparison' }
			onToggle={ () => onTogglePanel( 'comparison' ) }
		>
			<SelectControls
				label={ __( 'Comparison Type', 'gslider-blocks' ) }
				options={ TYPE_OPTIONS }
				value={ compareTypeOf( compareType ) }
				onChange={ ( value ) =>
					setAttributes( { compareType: value } )
				}
			/>
			{ compareTypeOf( compareType ) === 'switch' && (
				<SwitcherControl
					label={ __( 'Switch With', 'gslider-blocks' ) }
					options={ SWITCH_OPTIONS }
					value={ switchMode === 'hold' ? 'hold' : 'buttons' }
					onChange={ ( value ) =>
						setAttributes( { switchMode: value } )
					}
				/>
			) }
			{ compareTypeOf( compareType ) === 'diagonal' && (
				<ResponsiveRangeControl
					label={ __( 'Slant', 'gslider-blocks' ) }
					min={ -45 }
					max={ 45 }
					step={ 1 }
					rangeValue={ diagonalAngle }
					onChangeValue={ ( value ) =>
						setAttributes( { diagonalAngle: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ 15 }
					isRangeUnit={ false }
				/>
			) }
			{ compareTypeOf( compareType ) === 'curve' && (
				<SwitcherControl
					label={ __( 'Curve Shape', 'gslider-blocks' ) }
					options={ CURVE_OPTIONS }
					value={ curveShape === 'arc' ? 'arc' : 'wave' }
					onChange={ ( value ) =>
						setAttributes( { curveShape: value } )
					}
				/>
			) }
			{ compareTypeOf( compareType ) === 'spotlight' && (
				<SpotlightControls
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ uses( 'direction' ) && (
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
			) }
			{ uses( 'swapSides' ) && (
				<ToggleControl
					label={ __( 'Swap Sides', 'gslider-blocks' ) }
					help={ __(
						'Puts the after image where the before image stands. The labels go with their images.',
						'gslider-blocks'
					) }
					checked={ swapSides === true }
					onChange={ ( value ) =>
						setAttributes( { swapSides: value } )
					}
				/>
			) }
			{ compareTypeOf( compareType ) === 'sideBySide' && (
				<SideBySideControls
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ compareTypeOf( compareType ) === 'filter' && (
				<FilterControls
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ uses( 'startPosition' ) && (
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
			) }
			{ uses( 'moveOn' ) && (
				<>
					<SwitcherControl
						label={ __( 'Move On', 'gslider-blocks' ) }
						options={ MOVE_ON_OPTIONS.filter(
							( { value } ) => canHover || value !== 'hover'
						) }
						value={
							isHover || moveOn === 'click' ? moveOn : 'drag'
						}
						onChange={ ( value ) =>
							setAttributes( { moveOn: value } )
						}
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
								'The comparison goes back after the mouse has left the picture.',
								'gslider-blocks'
							) }
							checked={ hoverReturn }
							onChange={ ( value ) =>
								setAttributes( { hoverReturn: value } )
							}
						/>
					) }
				</>
			) }
			{ uses( 'expand' ) && (
				<ToggleControl
					label={ __( 'Show Expand Button', 'gslider-blocks' ) }
					help={ __(
						'A button in the corner opens the comparison large. It works the same there.',
						'gslider-blocks'
					) }
					checked={ showExpandButton === true }
					onChange={ ( value ) =>
						setAttributes( { showExpandButton: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default ComparisonPanel;
