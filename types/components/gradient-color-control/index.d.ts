import type { ReactElement } from 'react';

interface GradientColorControlProps {
	label?: string;
	/** Shows a text field in place of the picker. */
	globalCustomGradientSwitcher?: boolean;
	setGlobalCustomGradientSwitcher: ( isCustom: boolean ) => void;
	globalCustomGradientInputValue?: string;
	setGlobalCustomGradientInputValue: ( gradient: string ) => void;
	globalGradientColor?: string | null;
	/** Gets no value when the gradient is cleared. */
	setGlobalGradientColor: ( gradient: string | undefined ) => void;
}

export default function GradientColorControl(
	props: GradientColorControlProps
): ReactElement;
