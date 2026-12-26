/**
 * Names and icons for a play/pause button that a static block saved.
 *
 * Text in the language of the site is never stored in a post, and WordPress
 * takes inline SVG out of content that a user without `unfiltered_html` saves.
 * So the saved button is empty (PlayPauseButton.tsx), and gets both here.
 */

/** Class of a saved button without a name. The stylesheet hides it. */
export const UNNAMED_CLASS = 'is-unnamed';

/** The icons of the button. Same markup as NavigationBuilder::render_play_pause(). */
export const PLAY_PAUSE_ICONS =
	'<svg class="gslider-play-pause-icon is-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' +
	'<svg class="gslider-play-pause-icon is-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';

/** Names for a page without translated ones. */
const FALLBACK = { pause: 'Pause carousel', play: 'Play carousel' };

/**
 * The button for a slider that was saved without one: the same as the form that
 * PlayPauseButton.tsx saves. namePlayPause() completes it.
 *
 * @return The button, not yet in the page.
 */
export const createPlayPause = (): HTMLButtonElement => {
	const button = document.createElement( 'button' );
	button.type = 'button';
	button.className = `gslider-play-pause ${ UNNAMED_CLASS }`;
	return button;
};

/**
 * Give a saved button its icons and names, and show it. Call it before
 * initPlayPause(), which swaps the names. A button with names stays as it is.
 *
 * @param button       The `.gslider-play-pause` button.
 * @param labels       Names in the language of the site, from readLabels().
 * @param labels.pause Name while the slider moves.
 * @param labels.play  Name while it is paused.
 */
export const namePlayPause = (
	button: HTMLElement,
	labels: { pause?: unknown; play?: unknown } = {}
) => {
	if ( button.hasAttribute( 'data-label-pause' ) ) {
		return;
	}
	const nameOf = ( key: 'pause' | 'play' ) => {
		const text = labels[ key ];
		return typeof text === 'string' && text.trim() ? text : FALLBACK[ key ];
	};

	if ( ! button.querySelector( '.gslider-play-pause-icon' ) ) {
		button.insertAdjacentHTML( 'beforeend', PLAY_PAUSE_ICONS );
	}
	button.setAttribute( 'aria-label', nameOf( 'pause' ) );
	button.setAttribute( 'data-label-pause', nameOf( 'pause' ) );
	button.setAttribute( 'data-label-play', nameOf( 'play' ) );
	// Last: the button must not be reachable without a name.
	button.classList.remove( UNNAMED_CLASS );
};
