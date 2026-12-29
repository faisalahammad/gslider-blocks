/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import { filterEffectOf } from '../../filterType';
import type { Device, InspectorProps } from '../../types';

const EFFECT_OPTIONS = [
	{ label: __( 'Black and White', 'gslider-blocks' ), value: 'grayscale' },
	{ label: __( 'Sepia', 'gslider-blocks' ), value: 'sepia' },
	{ label: __( 'Blur', 'gslider-blocks' ), value: 'blur' },
	{ label: __( 'Saturation', 'gslider-blocks' ), value: 'saturate' },
	{ label: __( 'Brightness', 'gslider-blocks' ), value: 'brightness' },
];

/**
 * The settings that only the type Filter has.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The controls.
 */
const FilterControls = ( { attributes, setAttributes }: InspectorProps ) => {
	const { filterEffect, filterAmount } = attributes;

	return (
		<>
			<SelectControls
				label={ __( 'Effect', 'gslider-blocks' ) }
				options={ EFFECT_OPTIONS }
				value={ filterEffectOf( filterEffect ) }
				onChange={ ( value ) =>
					setAttributes( { filterEffect: value } )
				}
			/>
			<ResponsiveRangeControl
				label={ __( 'Effect Amount', 'gslider-blocks' ) }
				min={ 0 }
				max={ 100 }
				step={ 1 }
				rangeValue={ filterAmount }
				onChangeValue={ ( value ) =>
					setAttributes( { filterAmount: value } )
				}
				deviceType={ attributes.deviceType as Device }
				resetFallbackValue={ 100 }
				isRangeUnit={ false }
			/>
		</>
	);
};

export default FilterControls;
