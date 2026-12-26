import type { ReactElement } from 'react';
import type { Device, Responsive } from '@Utils/types';

interface ResponsiveToggleControlProps {
	label?: string;
	toggleValue?: Responsive< boolean >;
	setToggleValue: ( value: Responsive< boolean > ) => void;
	deviceType: Device;
	/** Called with `toggleValue`, which is no attribute of a block. */
	setAttributes( attributes: object ): void;
	className?: string;
}

export default function ResponsiveToggleControl(
	props: ResponsiveToggleControlProps
): ReactElement;
