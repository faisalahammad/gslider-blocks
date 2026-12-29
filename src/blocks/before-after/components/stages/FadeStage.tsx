import { __ } from '@wordpress/i18n';
import { controlName } from '../../caseName';
import PauseButton from '../PauseButton';
import RangeInput from '../RangeInput';
import type { StageProps } from './types';

/**
 * The type Fade: one image blends into the other. The control is under the
 * picture, below two words that go to its ends.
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
 * @return The frame and what is under it.
 */
const FadeStage = ( {
	images,
	labels,
	watermark,
	frameData,
	caseName,
	start,
	valueText,
	attributes,
}: StageProps ) => {
	// One image alone, or how much of the first one. The script goes on from here.
	const drawn: Record< number, string | undefined > = {
		0: labels?.after,
		100: labels?.before,
	};

	return (
		<>
			<div
				className="gslider-before-after-frame swiper-no-swiping"
				{ ...frameData }
			>
				{ images }
				{ labels && (
					<span
						className="gslider-before-after-readout"
						aria-hidden="true"
					>
						{ drawn[ start ] ??
							valueText
								.split( '{value}' )
								.join( String( start ) ) }
					</span>
				) }
				{ watermark }
				<PauseButton attributes={ attributes } />
			</div>
			{ labels && (
				<div className="gslider-before-after-ends swiper-no-swiping">
					<button
						type="button"
						className="gslider-before-after-end is-before"
					>
						{ labels.before }
					</button>
					<button
						type="button"
						className="gslider-before-after-end is-after"
					>
						{ labels.after }
					</button>
				</div>
			) }
			<RangeInput
				className="gslider-before-after-range swiper-no-swiping"
				name={ controlName(
					__( 'Compare before and after', 'gslider-blocks' ),
					caseName
				) }
				start={ start }
				valueText={ valueText }
			/>
		</>
	);
};

export default FadeStage;
