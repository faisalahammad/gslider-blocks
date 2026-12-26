import type { ReactElement, ReactNode } from 'react';
import type { Device, Responsive } from '@Utils/types';

interface ResponsiveAlignmentControlProps {
	label?: string;
	options: { label: ReactNode; value: string }[];
	alignmentValue: Responsive< string >;
	setAlignmentValue: ( value: Responsive< string > ) => void;
	deviceType: Device;
	/** Called with `alignmentValue`, which is no attribute of a block. */
	setAttributes( attributes: object ): void;
	className?: string;
}

export default function ResponsiveAlignmentControl(
	props: ResponsiveAlignmentControlProps
): ReactElement;
