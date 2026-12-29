import { __ } from '@wordpress/i18n';
import { controlName } from '../../caseName';
import { THREE_STARTS } from '../../startPosition';
import Divider from '../Divider';
import RangeInput from '../RangeInput';
import type { StageProps } from './types';

const { first, second } = THREE_STARTS;

/** Two dividers never get closer than this, in percent. The script has the same. */
const GAP = 5;

const withLabel = ( pattern: string, label: string ) =>
	pattern.split( '{label}' ).join( label );

/**
 * The type Three Images: a divider on each side of the middle image.
 *
 * @param props             Component properties.
 * @param props.images      The three images.
 * @param props.labels      The label of each image, or `null`.
 * @param props.typedLabels The labels the author typed.
 * @param props.watermark   The mark over the images, or nothing.
 * @param props.caseName    Name of the case, one of several.
 * @param props.attributes  Block attributes.
 * @return The frame.
 */
const ThreeStage = ( {
	images,
	labels,
	typedLabels,
	watermark,
	caseName,
	attributes,
}: StageProps ) => (
	<div className="gslider-before-after-frame swiper-no-swiping">
		{ images }
		{ labels &&
			( [ 'before', 'middle', 'after' ] as const ).map( ( side ) => (
				<span
					key={ side }
					className={ `gslider-before-after-label is-${ side }` }
				>
					{ labels[ side ] }
				</span>
			) ) }
		{ watermark }
		<RangeInput
			className="gslider-before-after-range"
			name={ controlName(
				__( 'Divider between before and middle', 'gslider-blocks' ),
				caseName
			) }
			start={ first }
			max={ second - GAP }
			valueText={
				typedLabels.before
					? withLabel(
							/* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2019. Both stay as they are: where the first of three images ends. */
							__( '{label} ends at {value}%', 'gslider-blocks' ),
							typedLabels.before
					  )
					: /* translators: {value} is a number from 0 to 100 and stays as it is: where the first of three images ends. */
					  __( 'Before ends at {value}%', 'gslider-blocks' )
			}
		/>
		<Divider attributes={ attributes } />
		<RangeInput
			className="gslider-before-after-range"
			name={ controlName(
				__( 'Divider between middle and after', 'gslider-blocks' ),
				caseName
			) }
			start={ second }
			min={ first + GAP }
			valueText={
				typedLabels.after
					? withLabel(
							/* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2024. Both stay as they are: where the last of three images starts. */
							__(
								'{label} starts at {value}%',
								'gslider-blocks'
							),
							typedLabels.after
					  )
					: /* translators: {value} is a number from 0 to 100 and stays as it is: where the last of three images starts. */
					  __( 'After starts at {value}%', 'gslider-blocks' )
			}
		/>
		<Divider attributes={ attributes } isSecond />
	</div>
);

export default ThreeStage;
