import type { ReactElement, ReactNode } from 'react';

interface SwitcherControlProps< Value extends string | boolean > {
	label?: string;
	/** The label may be an icon, the value may be a boolean. */
	options: { label: ReactNode; value: Value }[];
	value?: Value;
	onChange: ( value: Value ) => void;
	help?: ReactNode;
}

export default function SwitcherControl< Value extends string | boolean >(
	props: SwitcherControlProps< Value >
): ReactElement;
