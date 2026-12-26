import { __, sprintf } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { BaseControl, Button, Notice, Popover } from '@wordpress/components';
import { useRef, useState } from '@wordpress/element';
import InputControls from '@Components/input-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import { IMAGE_SLIDER_VIDEO_SOURCE } from '@Constants';
import type { Media } from '@wordpress/block-editor';
import { isFileVideoUrl } from '../videoFile';
import Field from './Field';
import { getVideoExternalId } from './slideVideo';
import type { Poster, SlideVideo } from './slideVideo';
import type { SliderImage } from '../types';

const NO_VIDEO: SlideVideo = {
	videoSource: 'html5',
	videoExternalUrl: '',
	videoExternalId: '',
};

/** The first one is saved without the key. */
const PLAYBACK = [
	{ label: __( 'Click to play', 'gslider-blocks' ), value: '' },
	{ label: __( 'Background loop', 'gslider-blocks' ), value: 'background' },
];

/**
 * The name of a file, as the media library shows it.
 *
 * @param url Address of the file.
 * @return Name with its extension.
 */
const fileName = ( url: string ) => {
	const name = url.split( /[?#]/ )[ 0 ].split( '/' ).pop() || '';
	try {
		return decodeURIComponent( name );
	} catch ( error ) {
		return name;
	}
};

interface FileFieldProps {
	/** What the file is for. */
	name: string;
	type: 'image' | 'video';
	fileId?: number;
	fileUrl?: string;
	buttonText: string;
	onSelect: ( media: Media ) => void;
	/** The media library opens or closes. */
	onToggle: ( isOpen: boolean ) => void;
}

/**
 * The name of a chosen file and a button for the media library.
 *
 * @param props
 * @param props.name       What the file is for.
 * @param props.type       The type of file the library shows.
 * @param props.fileId     The chosen file.
 * @param props.fileUrl    Its address.
 * @param props.buttonText Text of the button.
 * @param props.onSelect   Gets the new file.
 * @param props.onToggle   Told when the library opens and closes.
 * @return The field.
 */
const FileField = ( {
	name,
	type,
	fileId,
	fileUrl,
	buttonText,
	onSelect,
	onToggle,
}: FileFieldProps ) => {
	const buttonRef = useRef< HTMLButtonElement >( null );
	return (
		<Field name={ name }>
			<BaseControl.VisualLabel>{ name }</BaseControl.VisualLabel>
			{ fileUrl && (
				<p className="gslider-slide-video-file">
					{ fileName( fileUrl ) }
				</p>
			) }
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ type ] }
					value={ fileId }
					onSelect={ ( media ) =>
						onSelect( Array.isArray( media ) ? media[ 0 ] : media )
					}
					onClose={ () => {
						onToggle( false );
						// Once the popover can be seen again.
						setTimeout( () => buttonRef.current?.focus() );
					} }
					render={ ( { open } ) => (
						<Button
							ref={ buttonRef }
							variant="secondary"
							onClick={ () => {
								onToggle( true );
								open();
							} }
						>
							{ buttonText }
						</Button>
					) }
				/>
			</MediaUploadCheck>
		</Field>
	);
};

interface SlideVideoPopoverProps {
	item: SliderImage;
	/** The button that opened it. */
	anchor: HTMLElement;
	/** Whether the slide plays a video now. */
	hasVideo: boolean;
	onSave: ( video: SlideVideo, poster: Poster | null ) => void;
	/** Escape and Cancel. */
	onClose: () => void;
	/** The focus went somewhere else. */
	onFocusOutside: () => void;
}

/**
 * Sets the video of one slide. What is chosen waits here until it is saved, so
 * typing does not start the slider again.
 *
 * @param props
 * @param props.item           The slide.
 * @param props.anchor         The button that opened it, which it stands below.
 * @param props.hasVideo       Whether the slide plays a video now.
 * @param props.onSave         Gets the video, and the poster when it is a new one.
 * @param props.onClose        Closes the popover, on Escape or Cancel.
 * @param props.onFocusOutside Closes it when the focus is elsewhere.
 * @return The popover.
 */
export default function SlideVideoPopover( {
	item,
	anchor,
	hasVideo,
	onSave,
	onClose,
	onFocusOutside,
}: SlideVideoPopoverProps ) {
	const [ source, setSource ] = useState( item.videoSource || 'html5' );
	const [ url, setUrl ] = useState( item.videoExternalUrl || '' );
	const [ file, setFile ] = useState( {
		id: item.videoFileId,
		url: item.videoFileUrl,
	} );
	const [ playback, setPlayback ] = useState(
		item.videoPlayback === 'background' ? 'background' : ''
	);
	const [ poster, setPoster ] = useState< Poster | null >( null );
	const [ isLibraryOpen, setIsLibraryOpen ] = useState( false );
	// The focus leaves, and Escape can be pressed, before the state has changed.
	const isLibraryOpenRef = useRef( false );
	const onToggle = ( isOpen: boolean ) => {
		setIsLibraryOpen( isOpen );
		if ( isOpen ) {
			isLibraryOpenRef.current = true;
			return;
		}
		// The popover looks for the focus in a timer. One that waits since the
		// library opened has to find it open still.
		setTimeout( () => {
			isLibraryOpenRef.current = false;
		} );
	};
	const unlessLibraryIsOpen = ( close: () => void ) => () => {
		if ( ! isLibraryOpenRef.current ) {
			close();
		}
	};

	const isFile = source === 'file';
	const isExternal = source === 'youtube' || source === 'vimeo';
	const isSavedUrl =
		source === item.videoSource && url === item.videoExternalUrl;
	const videoId =
		( isSavedUrl && item.videoExternalId ) ||
		( isExternal ? getVideoExternalId( source, url ) : '' );
	const isPlayable = isFileVideoUrl( file.url );
	const sourceName =
		IMAGE_SLIDER_VIDEO_SOURCE.find( ( { value } ) => value === source )
			?.label ?? '';

	return (
		<Popover
			anchor={ anchor }
			placement="bottom"
			// Stays on a narrow screen.
			shift
			onClose={ unlessLibraryIsOpen( onClose ) }
			onFocusOutside={ unlessLibraryIsOpen( onFocusOutside ) }
			focusOnMount="firstElement"
			className={ `gslider-image-link-popover gslider-video-popover${
				isLibraryOpen ? ' is-library-open' : ''
			}` }
		>
			<div className="gslider-image-link-popover-wrapper">
				<Field
					name={ sprintf(
						/* translators: %s: The chosen source, such as "YouTube". */
						__( 'Video Source: %s', 'gslider-blocks' ),
						sourceName
					) }
				>
					<SelectControls
						label={ __( 'Video Source', 'gslider-blocks' ) }
						options={ IMAGE_SLIDER_VIDEO_SOURCE }
						value={ source }
						onChange={ setSource }
					/>
				</Field>
				{ isExternal && (
					<Field name={ __( 'Video URL', 'gslider-blocks' ) }>
						<InputControls
							label={ __( 'Video URL', 'gslider-blocks' ) }
							value={ url }
							onChangeValue={ ( value ) => setUrl( value ?? '' ) }
							helpText={
								url && ! videoId
									? __(
											'Could not find a video ID in this URL.',
											'gslider-blocks'
									  )
									: __(
											'The video opens on click, the slide image stays as its poster.',
											'gslider-blocks'
									  )
							}
						/>
					</Field>
				) }
				{ isFile && (
					<FileField
						name={ __( 'Video file', 'gslider-blocks' ) }
						type="video"
						fileId={ file.id }
						fileUrl={ file.url }
						buttonText={
							file.url
								? __( 'Replace', 'gslider-blocks' )
								: __( 'Select video', 'gslider-blocks' )
						}
						onSelect={ ( media ) =>
							setFile( { id: media.id, url: media.url } )
						}
						onToggle={ onToggle }
					/>
				) }
				{ isFile && file.url && ! isPlayable && (
					<Notice status="error" isDismissible={ false }>
						{ __(
							'This file type cannot be played in the browser. Use MP4 or WebM.',
							'gslider-blocks'
						) }
					</Notice>
				) }
				{ isFile && (
					<Field
						name={ sprintf(
							/* translators: %s: The chosen playback, such as "Background loop". */
							__( 'Playback: %s', 'gslider-blocks' ),
							PLAYBACK.find( ( { value } ) => value === playback )
								?.label ?? ''
						) }
					>
						<SwitcherControl
							label={ __( 'Playback', 'gslider-blocks' ) }
							options={ PLAYBACK }
							value={ playback }
							onChange={ setPlayback }
							help={
								playback
									? __(
											'The video plays without sound in a loop and has no controls of its own. The slider shows a pause button for it. Visitors who ask for reduced motion see the image.',
											'gslider-blocks'
									  )
									: __(
											'The video opens on click, the slide image stays as its poster.',
											'gslider-blocks'
									  )
							}
						/>
					</Field>
				) }
				{ ( isFile || isExternal ) && (
					<FileField
						name={ __( 'Poster image', 'gslider-blocks' ) }
						type="image"
						fileId={ poster?.id ?? item.id }
						fileUrl={ poster?.url ?? item.url }
						buttonText={ __(
							'Replace poster image',
							'gslider-blocks'
						) }
						onSelect={ ( media ) =>
							setPoster( {
								id: media.id,
								url: media.sizes?.full?.url || media.url,
								alt: media.alt || media.title || '',
							} )
						}
						onToggle={ onToggle }
					/>
				) }
				<div className="gslider-image-link-popover-buttons-wrapper">
					<Button
						variant="primary"
						disabled={
							( isExternal && ! videoId ) ||
							( isFile && ! isPlayable )
						}
						onClick={ () =>
							onSave(
								{
									videoSource: source,
									videoExternalUrl: url,
									videoExternalId: videoId,
									videoFileUrl: file.url,
									videoFileId: file.id,
									videoPlayback: playback,
								},
								isFile || isExternal ? poster : null
							)
						}
						className="gslider-image-link-save-button"
					>
						{ __( 'Save', 'gslider-blocks' ) }
					</Button>
					{ hasVideo && (
						<Button
							variant="secondary"
							isDestructive
							onClick={ () => onSave( NO_VIDEO, null ) }
							className="gslider-image-link-remove-button"
						>
							{ __( 'Remove Video', 'gslider-blocks' ) }
						</Button>
					) }
					<Button
						variant="tertiary"
						onClick={ onClose }
						className="gslider-image-link-cancel-button"
					>
						{ __( 'Cancel', 'gslider-blocks' ) }
					</Button>
				</div>
			</div>
		</Popover>
	);
}
