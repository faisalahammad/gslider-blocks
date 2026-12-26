import type { ReactElement } from 'react';

interface ColorControlProps {
	label: string;
	color?: string;
	/** Gets no value when the selected swatch is clicked again. */
	onChangeColor: ( color: string | undefined ) => void;
	/** The colour that the reset button sets. An empty string without one. */
	defaultColor?: string;
}

export default function ColorControl( props: ColorControlProps ): ReactElement;
