/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import attributeDefinitions from '../../attributes/comparisonAttributes';
import type { Device, InspectorProps } from '../../types';

/**
 * The settings that only the type Side by Side has.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The controls.
 */
const SideBySideControls = ( {
	attributes,
	setAttributes,
}: InspectorProps ) => {
	const { sideGap, sideStack } = attributes;
	const deviceType = attributes.deviceType as Device;

	return (
		<>
			<ResponsiveRangeControl
				label={ __( 'Gap', 'gslider-blocks' ) }
				min={ 0 }
				max={ 80 }
				step={ 1 }
				rangeValue={ sideGap }
				onChangeValue={ ( value ) =>
					setAttributes( { sideGap: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={
					attributeDefinitions.sideGap.default[ deviceType ]
				}
				isRangeUnit={ false }
			/>
			<ToggleControl
				label={ __( 'Stack on Phones', 'gslider-blocks' ) }
				help={ __(
					'Puts the images one above the other on a phone.',
					'gslider-blocks'
				) }
				checked={ sideStack !== false }
				onChange={ ( value ) => setAttributes( { sideStack: value } ) }
			/>
		</>
	);
};

export default SideBySideControls;
