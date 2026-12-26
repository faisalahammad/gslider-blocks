import type { ReactElement } from 'react';
import type { Device, Responsive } from '@Utils/types';

/** The fields save strings, an empty one for a side without a value. */
export interface Sides {
	top: string;
	right: string;
	bottom: string;
	left: string;
}

interface ResponsiveSpacingControlProps {
	label: string;
	deviceType: Device;
	/** Not used by the control. */
	onChangeDeviceType?: ( device: Device ) => void;
	units: Responsive< string >;
	onChangeUnits: ( units: Responsive< string > ) => void;
	desktopSpacing: Sides;
	onChangeDesktopSpacing: ( spacing: Sides ) => void;
	/** Gets the four sides as one CSS value, or an empty string. */
	desktopSpacingStyle?: ( style: string ) => void;
	tabletSpacing: Sides;
	onChangeTabletSpacing: ( spacing: Sides ) => void;
	tabletSpacingStyle?: ( style: string ) => void;
	mobileSpacing: Sides;
	onChangeMobileSpacing: ( spacing: Sides ) => void;
	mobileSpacingStyle?: ( style: string ) => void;
	isLinked?: boolean;
	onChangeLink: ( isLinked: boolean ) => void;
}

export default function ResponsiveSpacingControl(
	props: ResponsiveSpacingControlProps
): ReactElement;
