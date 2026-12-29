/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import attributeDefinitions from '../../attributes/comparisonAttributes';
import type { Device, InspectorProps } from '../../types';

/**
 * The setting that only the type Spotlight has.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The control.
 */
const SpotlightControls = ( { attributes, setAttributes }: InspectorProps ) => {
	const deviceType = attributes.deviceType as Device;
	return (
		<ResponsiveRangeControl
			label={ __( 'Lens Size', 'gslider-blocks' ) }
			min={ 60 }
			max={ 600 }
			step={ 10 }
			rangeValue={ attributes.spotlightSize }
			onChangeValue={ ( value ) =>
				setAttributes( { spotlightSize: value } )
			}
			deviceType={ deviceType }
			resetFallbackValue={
				attributeDefinitions.spotlightSize.default[ deviceType ]
			}
			isRangeUnit={ false }
		/>
	);
};

export default SpotlightControls;
