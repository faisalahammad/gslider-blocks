import { __ } from '@wordpress/i18n';
import { controlName } from '../../caseName';
import type { StageProps } from './types';

/**
 * The type Switch: the whole image changes. Two buttons above the picture, or
 * one below it that is held down.
 *
 * @param props            Component properties.
 * @param props.images     Both images.
 * @param props.labels     The label of each side, or `null`.
 * @param props.watermark  The mark over both images.
 * @param props.words      The name of each side, also while the labels are off.
 * @param props.attributes Block attributes.
 * @param props.caseName   Name of the case, one of several.
 * @return The frame and its buttons.
 */
const SwitchStage = ( {
	images,
	labels,
	watermark,
	words,
	attributes,
	caseName,
}: StageProps ) => {
	const isHold = attributes.switchMode === 'hold';

	return (
		<>
			{ ! isHold && (
				<div
					className="gslider-before-after-switch"
					role="group"
					aria-label={ controlName(
						__( 'Image shown', 'gslider-blocks' ),
						caseName
					) }
				>
					{ /* The script changes the state, React does not. */ }
					<button type="button" aria-pressed="true">
						{ words.before }
					</button>
					<button type="button" aria-pressed="false">
						{ words.after }
					</button>
				</div>
			) }
			<div
				className={ `gslider-before-after-frame${
					isHold ? ' is-hold swiper-no-swiping' : ''
				}` }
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
			</div>
			{ isHold && (
				<button
					type="button"
					className="gslider-before-after-hold swiper-no-swiping"
					aria-pressed="false"
					aria-label={
						caseName
							? controlName(
									__( 'Hold to see after', 'gslider-blocks' ),
									caseName
							  )
							: undefined
					}
				>
					{ __( 'Hold to see after', 'gslider-blocks' ) }
				</button>
			) }
		</>
	);
};

export default SwitchStage;
