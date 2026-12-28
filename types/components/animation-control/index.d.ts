import type { ReactElement } from 'react';
import type { AttributeValue, Device } from '@Utils/types';
import type { animationAttributes } from './animation-attributes';

type AnimationAttributes = {
	[ Name in keyof typeof animationAttributes ]: AttributeValue<
		( typeof animationAttributes )[ Name ]
	>;
};

interface AnimationControlProps {
	attributes: AnimationAttributes;
	/** A color gets no value when its selected swatch is clicked again. */
	setAttributes: ( attributes: Partial< AnimationAttributes > ) => void;
	opened?: boolean;
	onToggle?: ( isOpen: boolean ) => void;
	deviceType?: Device;
	/** The four parts are shown unless they are switched off. */
	showEntrance?: boolean;
	showStagger?: boolean;
	showHover?: boolean;
	showTilt?: boolean;
}

export default function AnimationControl(
	props: AnimationControlProps
): ReactElement;
