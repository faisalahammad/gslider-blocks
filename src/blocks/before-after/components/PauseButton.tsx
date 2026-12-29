/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import PlayPauseButton from '@Carousel/PlayPauseButton';
import sweepPath from '../sweepPath';
import type { SweepAttributes } from '../sweepPath';
import type { BeforeAfterAttributes } from '../types';

/**
 * The button that stops a movement without end, as
 * BeforeAfterRenderer::render_pause_button() prints it.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @return The button, or nothing.
 */
const PauseButton = ( {
	attributes,
}: {
	attributes: SweepAttributes &
		Partial< Pick< BeforeAfterAttributes, 'showPauseButton' > >;
} ) =>
	sweepPath( attributes ) && attributes.showPauseButton !== false ? (
		<PlayPauseButton
			labelPause={ __( 'Pause movement', 'gslider-blocks' ) }
			labelPlay={ __( 'Play movement', 'gslider-blocks' ) }
		/>
	) : null;

export default PauseButton;
