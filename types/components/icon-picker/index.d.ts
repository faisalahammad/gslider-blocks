import type { ReactElement } from 'react';

interface IconPickerProps {
	/** Name of the icon, or an empty string. */
	value: string;
	setIconHandler: ( icon: string ) => void;
}

export default function IconPicker( props: IconPickerProps ): ReactElement;
