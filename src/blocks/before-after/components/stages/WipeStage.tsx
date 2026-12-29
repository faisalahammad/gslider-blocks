import { __ } from '@wordpress/i18n';
import { controlName } from '../../caseName';
import Divider from '../Divider';
import PauseButton from '../PauseButton';
import RangeInput from '../RangeInput';
import type { StageProps } from './types';

/**
 * The type Wipe: a divider between the two images.
 *
 * @param props            Component properties.
 * @param props.images     Both images.
 * @param props.labels     The label of each side, or `null`.
 * @param props.watermark  The mark over both images.
 * @param props.frameData  What the script of two videos reads from the frame.
 * @param props.start      Start position on the desktop.
 * @param props.caseName   Name of the case, one of several.
 * @param props.valueText  Value text of the control.
 * @param props.attributes Block attributes.
 * @return The frame.
 */
const WipeStage = ( {
	images,
	labels,
	watermark,
	frameData,
	caseName,
	start,
	valueText,
	attributes,
}: StageProps ) => (
	// A press in here moves the divider, not the slide around it.
	<div
		className="gslider-before-after-frame swiper-no-swiping"
		{ ...frameData }
	>
		{ images }
		{ labels && (
			<>
				<span className="gslider-before-after-label is-before">
					{ labels.before }
				</span>
				<span className="gslider-before-after-label is-after">
					{ labels.after }
				</span>
			</>
		) }
		{ watermark }
		<RangeInput
			className="gslider-before-after-range"
			name={ controlName(
				__( 'Compare before and after', 'gslider-blocks' ),
				caseName
			) }
			start={ start }
			valueText={ valueText }
		/>
		<Divider attributes={ attributes } />
		<PauseButton attributes={ attributes } />
	</div>
);

export default WipeStage;
