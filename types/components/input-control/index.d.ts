import type { ReactElement, ReactNode } from 'react';

interface InputControlsProps {
	label?: string;
	value?: string;
	/** Gets what `InputControl` of `@wordpress/components` hands on. */
	onChangeValue: ( value: string | undefined ) => void;
	helpText?: ReactNode;
}

export default function InputControls(
	props: InputControlsProps
): ReactElement;
