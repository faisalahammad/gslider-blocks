import type { ReactElement } from 'react';
import type { Device, Responsive } from '@Utils/types';

type Unit = 'px' | '%' | 'vh' | 'vw' | 'em' | 'rem';

interface Bounds {
	min: number;
	max: number;
	step: number;
}

interface RangeProps< Value extends string | number > {
	label: string;
	rangeValue: Responsive< Value >;
	/**
	 * The new value of the current device is always a string, also where the
	 * default is a number. The other devices keep what they had.
	 */
	onChangeValue: ( value: Responsive< Value | string > ) => void;
	deviceType: Device;
	/** For all units. Goes before the bounds of the unit. */
	min?: number;
	max?: number;
	step?: number;
	/** One value or one per unit. An empty string lets the field be empty. */
	resetFallbackValue?:
		| string
		| number
		| Partial< Record< Unit | 'default', string | number > >;
	unitBounds?: Partial< Record< Unit, Partial< Bounds > > >;
}

type UnitProps =
	| {
			isRangeUnit?: true;
			units: Responsive< string >;
			onUnitChange: ( units: Responsive< string > ) => void;
	  }
	| {
			isRangeUnit: false;
			units?: Responsive< string >;
			onUnitChange?: ( units: Responsive< string > ) => void;
	  };

export default function ResponsiveRangeControl< Value extends string | number >(
	props: RangeProps< Value > & UnitProps
): ReactElement;
