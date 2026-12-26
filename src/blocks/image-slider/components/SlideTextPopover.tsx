import { __, sprintf } from '@wordpress/i18n';
import { Button, Popover } from '@wordpress/components';
import { useState } from '@wordpress/element';
import InputControls from '@Components/input-control';
import SwitcherControl from '@Components/switcher-control';
import type { ReactNode } from 'react';
import type { SliderImage } from '../types';

type SlideText = Pick< SliderImage, 'alt' | 'altDecorative' | 'caption' >;

interface SlideTextPopoverProps {
	item: SliderImage;
	/** The button that opened it. */
	anchor: HTMLElement;
	/** The image is a link or opens the lightbox, so it needs a name. */
	isLinked: boolean;
	onSave: ( text: SlideText ) => void;
	/** Escape and Cancel. */
	onClose: () => void;
	/** The focus went somewhere else. */
	onFocusOutside: () => void;
}

/**
 * A named group. The controls print their label beside the field, where a
 * screen reader does not connect the two.
 *
 * @param props
 * @param props.name     What the control sets.
 * @param props.children The control.
 * @return The group.
 */
const Field = ( { name, children }: { name: string; children: ReactNode } ) => (
	<div role="group" aria-label={ name } className="gslider-slide-text-field">
		{ children }
	</div>
);

/**
 * Edits the caption and the alternative text of one slide. What is typed waits
 * here until it is saved, so typing does not start the slider again.
 *
 * @param props
 * @param props.item           The slide.
 * @param props.anchor         The button that opened it, which it stands below.
 * @param props.isLinked       Whether its image is a link on some device.
 * @param props.onSave         Gets the texts.
 * @param props.onClose        Closes the popover, on Escape or Cancel.
 * @param props.onFocusOutside Closes it when the focus is elsewhere.
 * @return The popover.
 */
export default function SlideTextPopover( {
	item,
	anchor,
	isLinked,
	onSave,
	onClose,
	onFocusOutside,
}: SlideTextPopoverProps ) {
	const [ caption, setCaption ] = useState( item.caption || '' );
	const [ alt, setAlt ] = useState( item.alt || '' );
	const [ isDecorative, setIsDecorative ] = useState( !! item.altDecorative );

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
				<div className="gslider-image-link-popover-buttons-wrapper">
					<Button
						variant="primary"
						onClick={ () =>
							onSave( {
								caption: caption.trim(),
								alt: alt.trim(),
								altDecorative: isDecorative,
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
