/**
 * Play/pause button of a carousel that moves on its own, for a static block.
 *
 * Without props it is the form that save() prints. THAT FORM IS STORED IN
 * POSTS: a change to it needs a deprecation entry in every static block that
 * saves it. It holds no name, no icon and no `hidden`, so no language is
 * stored, and nothing is taken out when a user without `unfiltered_html`
 * saves. namePlayPause() completes it on the page; until then it is hidden by
 * styles/_play-pause-saved.scss.
 *
 * With names it is the preview for the editor, which is never saved.
 */

import type { MouseEventHandler } from 'react';
import { PLAY_PAUSE_ICONS, UNNAMED_CLASS } from './playPauseNames';

interface PreviewProps {
	/** Name while the carousel moves. */
	labelPause: string;
	/** Name while it is paused. */
	labelPlay: string;
	/**
	 * Whether the preview is paused. The icon follows the class `is-paused` of
	 * the block wrapper, as on the page.
	 */
	paused?: boolean;
	onClick?: MouseEventHandler< HTMLButtonElement >;
}

type Props = PreviewProps | { [ Name in keyof PreviewProps ]?: undefined };

/**
 * @param props            Component properties. None for the saved form.
 * @param props.labelPause Name while the carousel moves.
 * @param props.labelPlay  Name while it is paused.
 * @param props.paused     Whether the preview is paused.
 * @param props.onClick    Click handler of the preview.
 * @return The button.
 */
const PlayPauseButton = ( {
	labelPause,
	labelPlay,
	paused = false,
	onClick,
}: Props ) =>
	labelPause === undefined ? (
		<button
			type="button"
			className={ `gslider-play-pause ${ UNNAMED_CLASS }` }
		/>
	) : (
		<button
			type="button"
			className="gslider-play-pause"
			aria-label={ paused ? labelPlay : labelPause }
			data-label-pause={ labelPause }
			data-label-play={ labelPlay }
			onClick={ onClick }
			dangerouslySetInnerHTML={ { __html: PLAY_PAUSE_ICONS } }
		/>
	);

export default PlayPauseButton;
