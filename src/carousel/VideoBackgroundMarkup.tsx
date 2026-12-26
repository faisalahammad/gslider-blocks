/**
 * Background video of a slide, for save() and the editor. The front end part is
 * videoBackground.ts.
 */

/**
 * A URL the browser may load: http or https only.
 *
 * @param url Stored URL.
 * @return The URL, or an empty string.
 */
export const getVideoFileUrl = ( url?: string ) =>
	url && /^https?:\/\/[^\s"'<>]+$/i.test( url ) ? url : '';

interface Props {
	url: string;
	poster?: string;
	loop?: boolean;
	muted?: boolean;
	/** The pause button. The editor never plays, so it has none. */
	hasToggle?: boolean;
}

const VideoBackground = ( {
	url,
	poster,
	loop = true,
	muted = true,
	hasToggle = false,
}: Props ) => {
	if ( ! url ) {
		return null;
	}

	return (
		<>
			<video
				className="gslider-video-bg"
				src={ url }
				poster={ getVideoFileUrl( poster ) || undefined }
				muted={ muted }
				loop={ loop }
				playsInline
				preload="metadata"
				aria-hidden="true"
			/>
			{ hasToggle && (
				<button
					type="button"
					className="gslider-video-toggle"
					data-state="paused"
					aria-label="Play video"
					hidden
				>
					<span
						className="gslider-video-toggle-icon"
						aria-hidden="true"
					></span>
				</button>
			) }
		</>
	);
};

export default VideoBackground;
