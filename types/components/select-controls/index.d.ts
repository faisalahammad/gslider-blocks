import type { ReactElement } from 'react';

interface SelectControlsProps {
	label?: string;
	options: { label: string; value: string; disabled?: boolean }[];
	value?: string;
	onChange: ( value: string ) => void;
}

export default function SelectControls(
	props: SelectControlsProps
): ReactElement;
