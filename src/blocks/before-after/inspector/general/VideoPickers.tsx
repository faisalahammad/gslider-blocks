import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import {
	BaseControl,
	Button,
	Notice,
	ToggleControl,
} from '@wordpress/components';
import { useRef } from '@wordpress/element';
import type { ComparisonItem, InspectorProps, Side } from '../../types';
import { videoFile } from '../../videosOf';

interface VideoPickerProps {
	label: string;
	/** Stored address of the file, empty without one. */
	url: string;
	onChange: ( url: string ) => void;
}

/**
 * The name of a file, as the media library shows it.
 *
 * @param url Address of the file.
 * @return Name with its extension.
 */
const fileName = ( url: string ) => {
	const name = url.split( /[?#]/ )[ 0 ].split( '/' ).pop() ?? '';
	try {
		return decodeURIComponent( name );
	} catch ( error ) {
		return name;
	}
};

/**
 * Chooses the video file of one side.
 *
 * @param props          Component properties.
 * @param props.label    What the file is for.
 * @param props.url      Stored address of the file.
 * @param props.onChange Gets the address of another file, or an empty text.
 * @return The picker.
 */
const VideoPicker = ( { label, url, onChange }: VideoPickerProps ) => {
	const buttonRef = useRef< HTMLButtonElement >( null );
	return (
		<BaseControl __nextHasNoMarginBottom>
			<div role="group" aria-label={ label }>
				<BaseControl.VisualLabel>{ label }</BaseControl.VisualLabel>
				{ url && <p>{ fileName( url ) }</p> }
				<MediaUploadCheck>
					<MediaUpload
						allowedTypes={ [ 'video' ] }
						onSelect={ ( media: Media | Media[] ) =>
							onChange( [ media ].flat()[ 0 ].url )
						}
						render={ ( { open } ) => (
							<Button
								ref={ buttonRef }
								variant="secondary"
								onClick={ open }
							>
								{ url
									? __( 'Replace', 'gslider-blocks' )
									: __( 'Select video', 'gslider-blocks' ) }
							</Button>
						) }
					/>
				</MediaUploadCheck>
				{ url && (
					<Button
						variant="tertiary"
						isDestructive
						onClick={ () => {
							// This button goes with the file.
							buttonRef.current?.focus();
							onChange( '' );
						} }
					>
						{ __( 'Remove', 'gslider-blocks' ) }
					</Button>
				) }
				{ url && ! videoFile( url ) && (
					<Notice status="error" isDismissible={ false }>
						{ __(
							'This file type cannot be played in the browser. Use MP4 or WebM.',
							'gslider-blocks'
						) }
					</Notice>
				) }
			</div>
		</BaseControl>
	);
};

interface VideoPickersProps extends InspectorProps {
	item?: Partial< ComparisonItem >;
	onChange: ( side: Side, url: string ) => void;
}

/**
 * The two video files of a comparison, and how they play.
 *
 * @param props               Component properties.
 * @param props.item          The comparison.
 * @param props.onChange      Gets the side and the address of its file.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Both pickers and the two switches.
 */
const VideoPickers = ( {
	item,
	onChange,
	attributes,
	setAttributes,
}: VideoPickersProps ) => (
	<>
		<VideoPicker
			label={ __( 'Before video', 'gslider-blocks' ) }
			url={ item?.beforeVideoUrl ?? '' }
			onChange={ ( url ) => onChange( 'before', url ) }
		/>
		<VideoPicker
			label={ __( 'After video', 'gslider-blocks' ) }
			url={ item?.afterVideoUrl ?? '' }
			onChange={ ( url ) => onChange( 'after', url ) }
		/>
		<p className="components-base-control__help">
			{ __(
				'Video files only, no links to a video site. The videos show once both sides have one, without sound and with one button that plays both. The images stay as their posters.',
				'gslider-blocks'
			) }
		</p>
		<ToggleControl
			label={ __( 'Autoplay Videos', 'gslider-blocks' ) }
			help={ __(
				'Starts both when half of the picture is in view. Not for visitors who ask for less motion.',
				'gslider-blocks'
			) }
			checked={ attributes.videoAutoplay === true }
			onChange={ ( value ) => setAttributes( { videoAutoplay: value } ) }
		/>
		<ToggleControl
			label={ __( 'Loop Videos', 'gslider-blocks' ) }
			help={ __(
				'Both start again together when the before video ends.',
				'gslider-blocks'
			) }
			checked={ attributes.videoLoop === true }
			onChange={ ( value ) => setAttributes( { videoLoop: value } ) }
		/>
	</>
);

export default VideoPickers;
