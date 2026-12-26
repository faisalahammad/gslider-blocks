import type { ReactNode } from 'react';
import type { Device, Responsive } from '@Utils/types';
import { SHAPE_DIVIDER_PATHS } from './shapeDividerPaths';

/** In front of the slides, or in each slide behind its content. */
export type DividerLayer = 'front' | 'behind';

interface DividerAttributes {
	enableTopDivider?: Responsive< boolean >;
	topDividerShape?: string;
	topDividerLayer?: string;
	enableBottomDivider?: Responsive< boolean >;
	bottomDividerShape?: string;
	bottomDividerLayer?: string;
}

type Render = ( position: string, shape: string ) => ReactNode;

/**
 * The saved form, which fillShapeDividers() draws on the page. STORED IN
 * POSTS: a change to it needs a deprecation entry in every block that saves it.
 *
 * @param position Edge of the slider.
 * @param shape    Shape name.
 * @return Empty element, or null for an unknown shape.
 */
const savedDivider: Render = ( position, shape ) =>
	Object.prototype.hasOwnProperty.call( SHAPE_DIVIDER_PATHS, shape ) ? (
		<div
			key={ position }
			className={ `gslider-shape-divider gslider-shape-divider-${ position }` }
			data-shape={ shape }
		/>
	) : null;

/**
 * The dividers that belong in one place of the slider.
 *
 * @param attributes Attributes of the block.
 * @param layer      The place that is printed.
 * @param device     Device of the editor. Without one, for save(), a divider
 *                   counts when any device has it on.
 * @param render     Element of one divider. The saved form without one.
 * @return The dividers, none of them when they are off.
 */
export const shapeDividers = (
	attributes: DividerAttributes,
	layer: DividerLayer,
	device?: Device,
	render: Render = savedDivider
) =>
	( [ 'top', 'bottom' ] as const ).map( ( position ) => {
		const isTop = position === 'top';
		const enable = isTop
			? attributes.enableTopDivider
			: attributes.enableBottomDivider;
		const isOn = device
			? enable?.[ device ]
			: enable?.Desktop || enable?.Tablet || enable?.Mobile;
		const chosen =
			( isTop
				? attributes.topDividerLayer
				: attributes.bottomDividerLayer ) === 'behind'
				? 'behind'
				: 'front';
		const shape = isTop
			? attributes.topDividerShape
			: attributes.bottomDividerShape;

		return isOn && chosen === layer
			? render( position, shape ?? '' )
			: null;
	} );
