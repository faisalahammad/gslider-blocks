import { __, sprintf } from '@wordpress/i18n';
import { Button, Notice, Popover } from '@wordpress/components';
import { useState } from '@wordpress/element';
import InputControls from '@Components/input-control';
import SwitcherControl from '@Components/switcher-control';
import { cleanSlideHash } from '@Carousel/slideHash';
import Field from './Field';
import type { SliderImage } from '../types';

type SlideText = Pick<
	SliderImage,
	'alt' | 'altDecorative' | 'caption' | 'slideHash'
>;

interface SlideTextPopoverProps {
	item: SliderImage;
	/** The button that opened it. */
	anchor: HTMLElement;
	/** The image is a link or opens the lightbox, so it needs a name. */
	isLinked: boolean;
	/** Slides have a link of their own. */
	hasAnchor: boolean;
	/** The anchors of the other slides. */
	otherAnchors: string[];
	onSave: ( text: SlideText ) => void;
	/** Escape and Cancel. */
	onClose: () => void;
	/** The focus went somewhere else. */
	onFocusOutside: () => void;
}

/**
 * Edits the caption, the alternative text and the anchor of one slide. What is typed waits
 * here until it is saved, so typing does not start the slider again.
 *
 * @param props
 * @param props.item           The slide.
 * @param props.anchor         The button that opened it, which it stands below.
 * @param props.isLinked       Whether its image is a link on some device.
 * @param props.hasAnchor      Whether slides have a link of their own.
 * @param props.otherAnchors   The anchors of the other slides.
 * @param props.onSave         Gets the texts.
 * @param props.onClose        Closes the popover, on Escape or Cancel.
 * @param props.onFocusOutside Closes it when the focus is elsewhere.
 * @return The popover.
 */
export default function SlideTextPopover( {
	item,
	anchor,
	isLinked,
	hasAnchor,
	otherAnchors,
	onSave,
	onClose,
	onFocusOutside,
}: SlideTextPopoverProps ) {
	const [ caption, setCaption ] = useState( item.caption || '' );
	const [ alt, setAlt ] = useState( item.alt || '' );
	const [ isDecorative, setIsDecorative ] = useState( !! item.altDecorative );

	const [ typedHash, setTypedHash ] = useState( item.slideHash || '' );
	const slideHash = cleanSlideHash( typedHash );

	const informative = __( 'Informative', 'gslider-blocks' );
	const decorative = __( 'Decorative', 'gslider-blocks' );

	return (
		<Popover
			anchor={ anchor }
			placement="bottom"
			onClose={ onClose }
			onFocusOutside={ onFocusOutside }
			focusOnMount="firstElement"
			className="gslider-image-link-popover gslider-slide-text-popover"
		>
			<div className="gslider-image-link-popover-wrapper">
				<Field name={ __( 'Caption', 'gslider-blocks' ) }>
					<InputControls
						label={ __( 'Caption', 'gslider-blocks' ) }
						value={ caption }
						onChangeValue={ ( value ) => setCaption( value ?? '' ) }
						helpText={ __(
							'Shown on the slide when Show Caption is on.',
							'gslider-blocks'
						) }
					/>
				</Field>
				{ isLinked ? (
					<p className="gslider-slide-text-field">
						{ __(
							'This image is a link or opens the lightbox. It needs alt text, so it cannot be decorative.',
							'gslider-blocks'
						) }
					</p>
				) : (
					<Field
						name={ sprintf(
							/* translators: %s: The chosen role, "Informative" or "Decorative". */
							__( 'Image role: %s', 'gslider-blocks' ),
							isDecorative ? decorative : informative
						) }
					>
						<SwitcherControl
							label={ __( 'Image role', 'gslider-blocks' ) }
							options={ [
								{ label: informative, value: 'informative' },
								{ label: decorative, value: 'decorative' },
							] }
							value={
								isDecorative ? 'decorative' : 'informative'
							}
							onChange={ ( value ) =>
								setIsDecorative( value === 'decorative' )
							}
						/>
					</Field>
				) }
				{ ( isLinked || ! isDecorative ) && (
					<Field name={ __( 'Alt text', 'gslider-blocks' ) }>
						<InputControls
							label={ __( 'Alt text', 'gslider-blocks' ) }
							value={ alt }
							onChangeValue={ ( value ) => setAlt( value ?? '' ) }
							helpText={ __(
								'Describe the image for people who cannot see it.',
								'gslider-blocks'
							) }
						/>
					</Field>
				) }
				{ hasAnchor && (
					<Field name={ __( 'Slide Anchor', 'gslider-blocks' ) }>
						<InputControls
							label={ __( 'Slide Anchor', 'gslider-blocks' ) }
							value={ typedHash }
							onChangeValue={ ( value ) =>
								setTypedHash( value ?? '' )
							}
							helpText={
								slideHash
									? sprintf(
											/* translators: %s: The end of a link, such as "#my-photo". */
											__(
												'The link to this slide ends with %s',
												'gslider-blocks'
											),
											`#${ slideHash }`
									  )
									: __(
											'Gives the slide its own link. Use letters a to z, digits and hyphens, such as my-photo.',
											'gslider-blocks'
									  )
							}
						/>
						{ !! slideHash &&
							otherAnchors.includes( slideHash ) && (
								<Notice
									status="warning"
									isDismissible={ false }
								>
									{ __(
										'Another slide has this anchor. A link opens the first of the two.',
										'gslider-blocks'
									) }
								</Notice>
							) }
					</Field>
				) }
				<div className="gslider-image-link-popover-buttons-wrapper">
					<Button
						variant="primary"
						onClick={ () =>
							onSave( {
								caption: caption.trim(),
								alt: alt.trim(),
								altDecorative: isDecorative,
								slideHash,
							} )
						}
						className="gslider-image-link-save-button"
					>
						{ __( 'Save', 'gslider-blocks' ) }
					</Button>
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
