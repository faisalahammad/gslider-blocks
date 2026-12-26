import type { ReactNode } from 'react';

/**
 * A named group. The controls print their label beside the field, where a
 * screen reader does not connect the two.
 *
 * @param props
 * @param props.name     What the control sets.
 * @param props.children The control.
 * @return The group.
 */
const Field = ( { name, children }: { name: string; children: ReactNode } ) => (
	<div role="group" aria-label={ name } className="gslider-slide-text-field">
		{ children }
	</div>
);

export default Field;
