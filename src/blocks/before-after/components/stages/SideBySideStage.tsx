import type { CSSProperties } from 'react';
import type { Side } from '../../types';
import type { StageProps } from './types';

const SIDES: Side[] = [ 'before', 'after' ];

/**
 * The type Side by Side: two images next to each other, each with its label
 * above it. The before image comes first, also when the stylesheet swaps them.
 *
 * @param props              Component properties.
 * @param props.image        Prints the image of one side.
 * @param props.ratio        Shape of the after image, which both images take.
 * @param props.labels       The label of each side, or `null`.
 * @param props.watermark    The mark, which each image has.
 * @param props.expandButton The button that opens both large, in their end corner.
 * @param props.attributes   Block attributes.
 * @return The frame.
 */
const SideBySideStage = ( {
	image,
	ratio,
	labels,
	watermark,
	expandButton,
	attributes,
}: StageProps ) => (
	<div
		className="gslider-before-after-frame"
		style={
			ratio
				? ( { '--gslider-ba-ratio': ratio } as CSSProperties )
				: undefined
		}
	>
		{ SIDES.map( ( side ) => (
			<div
				key={ side }
				className={ `gslider-before-after-side is-${ side }` }
			>
				{ labels && (
					<span
						className={ `gslider-before-after-label is-${ side }` }
					>
						{ labels[ side ] }
					</span>
				) }
				{ image( side ) }
				{ side ===
					( attributes.swapSides === true ? 'before' : 'after' ) &&
					expandButton }
				{ watermark }
			</div>
		) ) }
	</div>
);

export default SideBySideStage;
