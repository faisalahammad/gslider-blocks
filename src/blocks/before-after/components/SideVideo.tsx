import { __ } from '@wordpress/i18n';
import type { CSSProperties } from 'react';
import { controlName } from '../caseName';
import type imageOf from '../imageOf';
import type { Side } from '../types';

interface SideVideoProps {
	side: Side;
	/** Address of the file. */
	file: string;
	/** The image of the side. */
	poster: ReturnType< typeof imageOf >;
	style?: CSSProperties;
}

/**
 * The video of one side in the place of its image, as VideoPair::render() prints
 * it. It shows the image until it plays, and the canvas never plays it.
 *
 * @param props        Component properties.
 * @param props.side   Which side.
 * @param props.file   Address of the file.
 * @param props.poster The image of the side.
 * @param props.style  Its focus point.
 * @return The video.
 */
const SideVideo = ( { side, file, poster, style }: SideVideoProps ) => {
	// The after side gives the frame its height, before any file arrives.
	const size =
		side === 'after' && poster.width && poster.height
			? { width: poster.width, height: poster.height }
			: {};
	return (
		<video
			src={ file }
			className={ `gslider-before-after-image is-${ side }` }
			poster={ poster.src }
			{ ...size }
			aria-label={ poster.alt || undefined }
			aria-hidden={ poster.alt ? undefined : true }
			style={ style }
			muted
			playsInline
			preload="metadata"
		/>
	);
};

export default SideVideo;

/**
 * The button that plays and pauses both videos. It is hidden until the script of
 * the page runs. The canvas shows it, and it plays nothing there.
 *
 * @param props          Component properties.
 * @param props.caseName Name of the case, one of several.
 * @return The button.
 */
export const PlayButton = ( { caseName }: { caseName?: string } ) => (
	<button
		type="button"
		className="gslider-before-after-play"
		aria-label={ controlName(
			__( 'Play videos', 'gslider-blocks' ),
			caseName
		) }
		data-label-play={ controlName(
			__( 'Play videos', 'gslider-blocks' ),
			caseName
		) }
		data-label-pause={ controlName(
			__( 'Pause videos', 'gslider-blocks' ),
			caseName
		) }
		hidden
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path className="is-play" d="M8 5v14l11-7z" />
			<path className="is-pause" d="M8 5v14M16 5v14" />
		</svg>
	</button>
);
