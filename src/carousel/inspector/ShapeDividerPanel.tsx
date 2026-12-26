/* eslint-disable import/no-unresolved */
import { PanelBody } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import {
	SHAPE_DIVIDER_HEIGHT_BOUNDS,
	SHAPE_DIVIDER_HEIGHT_FALLBACK,
	SHAPE_DIVIDER_OPTIONS,
	SHAPE_DIVIDER_POSITION,
} from '@Constants/shapeDividers';
import type { ShapeDividerAttributes } from '@Carousel/styling/shapeDividers';
import type { PanelProps } from '@Carousel/types';

const LAYER_OPTIONS = [
	{ label: __( 'In Front', 'gslider-blocks' ), value: 'front' },
	{ label: __( 'Behind Content', 'gslider-blocks' ), value: 'behind' },
];

type Attributes = Required< ShapeDividerAttributes > & {
	topDividerShape?: string;
	topDividerLayer?: string;
	bottomDividerShape?: string;
	bottomDividerLayer?: string;
};

interface Props
	extends Pick< PanelProps, 'deviceType' | 'isOpen' | 'onToggle' > {
	attributes: Attributes;
	setAttributes: ( attributes: Partial< Attributes > ) => void;
}

/**
 * Style inspector panel of the top and bottom shape dividers.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Shape divider panel element.
 */
const ShapeDividerPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: Props ) => {
	const {
		enableTopDivider,
		topDividerShape,
		topDividerLayer,
		topDividerColor,
		topDividerHeight,
		topDividerHeightUnits,
		topDividerOpacity,
		topDividerFlip,
		topDividerInvert,
		enableBottomDivider,
		bottomDividerShape,
		bottomDividerLayer,
		bottomDividerColor,
		bottomDividerHeight,
		bottomDividerHeightUnits,
		bottomDividerOpacity,
		bottomDividerFlip,
		bottomDividerInvert,
	} = attributes;

	// UI only: which divider the panel shows, not saved.
	const [ shapeDividerPosition, setShapeDividerPosition ] = useState( 'top' );

	return (
		<PanelBody
			title={ __( 'Shape Dividers', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<SwitcherControl
				options={ SHAPE_DIVIDER_POSITION }
				value={ shapeDividerPosition }
				onChange={ setShapeDividerPosition }
			/>
			{ shapeDividerPosition === 'top' && (
				<>
					<ResponsiveToggleControl
						label={ __( 'Top Shape Divider', 'gslider-blocks' ) }
						toggleValue={ enableTopDivider }
						setToggleValue={ ( value ) =>
							setAttributes( { enableTopDivider: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
					{ enableTopDivider?.[ deviceType ] && (
						<>
							<SelectControls
								label={ __(
									'Divider Shape',
									'gslider-blocks'
								) }
								options={ SHAPE_DIVIDER_OPTIONS }
								value={ topDividerShape }
								onChange={ ( value ) =>
									setAttributes( {
										topDividerShape: value,
									} )
								}
							/>
							<SwitcherControl
								options={ LAYER_OPTIONS }
								value={ topDividerLayer }
								onChange={ ( value ) =>
									setAttributes( { topDividerLayer: value } )
								}
							/>
							<ColorControl
								label={ __(
									'Divider Color',
									'gslider-blocks'
								) }
								color={ topDividerColor }
								onChangeColor={ ( value ) =>
									setAttributes( {
										topDividerColor: value,
									} )
								}
								defaultColor="#ffffff"
							/>
							<ResponsiveRangeControl
								label={ __(
									'Divider Height',
									'gslider-blocks'
								) }
								rangeValue={ topDividerHeight }
								onChangeValue={ ( value ) =>
									setAttributes( {
										topDividerHeight: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										topDividerHeightUnits: value,
									} )
								}
								deviceType={ deviceType }
								units={ topDividerHeightUnits }
								unitBounds={ SHAPE_DIVIDER_HEIGHT_BOUNDS }
								resetFallbackValue={
									SHAPE_DIVIDER_HEIGHT_FALLBACK
								}
							/>
							<ResponsiveRangeControl
								min={ 0 }
								max={ 1 }
								step={ 0.05 }
								label={ __( 'Opacity', 'gslider-blocks' ) }
								rangeValue={ topDividerOpacity }
								onChangeValue={ ( value ) =>
									setAttributes( {
										topDividerOpacity: value,
									} )
								}
								deviceType={ deviceType }
								resetFallbackValue={ '1' }
								isRangeUnit={ false }
							/>
							<ResponsiveToggleControl
								label={ __(
									'Flip Horizontally',
									'gslider-blocks'
								) }
								toggleValue={ topDividerFlip }
								setToggleValue={ ( value ) =>
									setAttributes( {
										topDividerFlip: value,
									} )
								}
								deviceType={ deviceType }
								setAttributes={ setAttributes }
							/>
							<ResponsiveToggleControl
								label={ __(
									'Invert Vertically',
									'gslider-blocks'
								) }
								toggleValue={ topDividerInvert }
								setToggleValue={ ( value ) =>
									setAttributes( {
										topDividerInvert: value,
									} )
								}
								deviceType={ deviceType }
								setAttributes={ setAttributes }
							/>
						</>
					) }
				</>
			) }
			{ shapeDividerPosition === 'bottom' && (
				<>
					<ResponsiveToggleControl
						label={ __( 'Bottom Shape Divider', 'gslider-blocks' ) }
						toggleValue={ enableBottomDivider }
						setToggleValue={ ( value ) =>
							setAttributes( { enableBottomDivider: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
					{ enableBottomDivider?.[ deviceType ] && (
						<>
							<SelectControls
								label={ __(
									'Divider Shape',
									'gslider-blocks'
								) }
								options={ SHAPE_DIVIDER_OPTIONS }
								value={ bottomDividerShape }
								onChange={ ( value ) =>
									setAttributes( {
										bottomDividerShape: value,
									} )
								}
							/>
							<SwitcherControl
								options={ LAYER_OPTIONS }
								value={ bottomDividerLayer }
								onChange={ ( value ) =>
									setAttributes( {
										bottomDividerLayer: value,
									} )
								}
							/>
							<ColorControl
								label={ __(
									'Divider Color',
									'gslider-blocks'
								) }
								color={ bottomDividerColor }
								onChangeColor={ ( value ) =>
									setAttributes( {
										bottomDividerColor: value,
									} )
								}
								defaultColor="#ffffff"
							/>
							<ResponsiveRangeControl
								label={ __(
									'Divider Height',
									'gslider-blocks'
								) }
								rangeValue={ bottomDividerHeight }
								onChangeValue={ ( value ) =>
									setAttributes( {
										bottomDividerHeight: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										bottomDividerHeightUnits: value,
									} )
								}
								deviceType={ deviceType }
								units={ bottomDividerHeightUnits }
								unitBounds={ SHAPE_DIVIDER_HEIGHT_BOUNDS }
								resetFallbackValue={
									SHAPE_DIVIDER_HEIGHT_FALLBACK
								}
							/>
							<ResponsiveRangeControl
								min={ 0 }
								max={ 1 }
								step={ 0.05 }
								label={ __( 'Opacity', 'gslider-blocks' ) }
								rangeValue={ bottomDividerOpacity }
								onChangeValue={ ( value ) =>
									setAttributes( {
										bottomDividerOpacity: value,
									} )
								}
								deviceType={ deviceType }
								resetFallbackValue={ '1' }
								isRangeUnit={ false }
							/>
							<ResponsiveToggleControl
								label={ __(
									'Flip Horizontally',
									'gslider-blocks'
								) }
								toggleValue={ bottomDividerFlip }
								setToggleValue={ ( value ) =>
									setAttributes( {
										bottomDividerFlip: value,
									} )
								}
								deviceType={ deviceType }
								setAttributes={ setAttributes }
							/>
							<ResponsiveToggleControl
								label={ __(
									'Invert Vertically',
									'gslider-blocks'
								) }
								toggleValue={ bottomDividerInvert }
								setToggleValue={ ( value ) =>
									setAttributes( {
										bottomDividerInvert: value,
									} )
								}
								deviceType={ deviceType }
								setAttributes={ setAttributes }
							/>
						</>
					) }
				</>
			) }
		</PanelBody>
	);
};

export default ShapeDividerPanel;
