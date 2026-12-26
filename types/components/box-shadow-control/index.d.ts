import type { ReactElement } from 'react';

/**
 * Offset X, offset Y, blur and spread as numbers, then `inset` or an empty
 * string, then the colour. The list is empty until the author sets a shadow. An
 * entry can be missing, and is `null` once the block is saved.
 */
export type ShadowValues = ( number | string | null | undefined )[];

interface BoxShadowSettingsControlProps {
	label?: string;
	initialShadowValue?: ShadowValues;
	onBoxShadowChange: ( values: ShadowValues ) => void;
	/** Gets the value for `box-shadow`. */
	onBoxShadowStyleChange?: ( style: string ) => void;
}

export default function BoxShadowSettingsControl(
	props: BoxShadowSettingsControlProps
): ReactElement;
