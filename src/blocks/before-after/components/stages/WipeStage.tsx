/* eslint-disable import/no-unresolved */
import generateSvgIcon from '@Utils/generateSvgIcon';
import { hasHandleIcon } from '../../handleShape';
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
 * @param props.start      Start position on the desktop.
 * @param props.valueText  Value text of the control.
 * @param props.attributes Block attributes.
 * @return The frame.
 */
const WipeStage = ( {
	images,
	labels,
	watermark,
	start,
	valueText,
	attributes,
}: StageProps ) => {
	// Drawn from the icon library of the plugin. The saved markup of the icon is
	// for PHP, which cleans it: in the editor it could hold a script.
	const icon = hasHandleIcon( attributes.handleShape )
		? generateSvgIcon( attributes.handleIcon )
		: '';

	return (
		// A press in here moves the divider, not the slide around it.
		<div className="gslider-before-after-frame swiper-no-swiping">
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
				start={ start }
				valueText={ valueText }
			/>
			<div className="gslider-before-after-divider" aria-hidden="true">
				<span className="gslider-before-after-handle">
					{ icon && (
						<span
							className="gslider-before-after-handle-icon"
							dangerouslySetInnerHTML={ { __html: icon } }
						/>
					) }
				</span>
			</div>
			<PauseButton attributes={ attributes } />
		</div>
	);
};

export default WipeStage;
