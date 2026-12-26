import type { ReactElement, ReactNode } from 'react';

interface InspectorControlProps {
	/** A tab without content is left out. */
	generalControls?: ReactNode;
	styleControls?: ReactNode;
	advancedControls?: ReactNode;
}

export default function InspectorControl(
	props: InspectorControlProps
): ReactElement;
