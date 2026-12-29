import { __ } from '@wordpress/i18n';

/**
 * The button that opens the comparison large. It is hidden until the script of
 * the page runs. The canvas shows it, and it opens nothing there.
 *
 * @return The button.
 */
export const ExpandButton = () => (
	<button
		type="button"
		className="gslider-before-after-expand"
		aria-haspopup="dialog"
		aria-label={ __( 'Enlarge comparison', 'gslider-blocks' ) }
		hidden
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
		</svg>
	</button>
);

/**
 * The empty dialog of the large view. The script moves the comparison into it.
 *
 * @return The dialog.
 */
export const ExpandDialog = () => (
	<dialog
		className="gslider-before-after-dialog swiper-no-swiping"
		aria-label={ __( 'Enlarged comparison', 'gslider-blocks' ) }
	>
		<button
			type="button"
			className="gslider-before-after-close"
			aria-label={ __( 'Close', 'gslider-blocks' ) }
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M5 5l14 14M19 5L5 19" />
			</svg>
		</button>
	</dialog>
);
