import { __ } from '@wordpress/i18n';
import { Button, Popover } from '@wordpress/components';
import { useState } from '@wordpress/element';
import InputControls from '@Components/input-control';
import UrlControl from '@Components/url-control';
import Field from './Field';
import type { SlideButtonValues } from './applySlideButton';
import type { SliderImage } from '../types';

interface SlideButtonPopoverProps {
	item: SliderImage;
	/** The toolbar button that opened it. */
	anchor: HTMLElement;
	onSave: ( values: SlideButtonValues ) => void;
	onRemove: () => void;
	/** Escape and Cancel. */
	onClose: () => void;
	/** The focus went somewhere else. */
	onFocusOutside: () => void;
}

/**
 * Edits the text and the link of the button of one slide. What is typed waits
 * here until it is saved, so typing does not start the slider again.
 *
 * @param props
 * @param props.item           The slide.
 * @param props.anchor         The toolbar button, which it stands below.
 * @param props.onSave         Gets the values.
 * @param props.onRemove       Takes the button off the slide.
 * @param props.onClose        Closes the popover, on Escape or Cancel.
 * @param props.onFocusOutside Closes it when the focus is elsewhere.
 * @return The popover.
 */
export default function SlideButtonPopover( {
	item,
	anchor,
	onSave,
	onRemove,
	onClose,
	onFocusOutside,
}: SlideButtonPopoverProps ) {
	const [ text, setText ] = useState( item.buttonText || '' );
	const [ link, setLink ] = useState( item.buttonLink || '' );
	const [ newTab, setNewTab ] = useState( !! item.buttonTargetLink );
	const [ nofollow, setNofollow ] = useState( !! item.buttonNofollow );
	const [ sponsored, setSponsored ] = useState( !! item.buttonSponsored );

	return (
		<Popover
			anchor={ anchor }
			placement="bottom"
			// Beside a narrow slide on a phone it would leave the window.
			shift
			onClose={ onClose }
			onFocusOutside={ onFocusOutside }
			focusOnMount="firstElement"
			className="gslider-image-link-popover gslider-slide-button-popover"
		>
			<div className="gslider-image-link-popover-wrapper">
				<Field name={ __( 'Button Text', 'gslider-blocks' ) }>
					<InputControls
						label={ __( 'Button Text', 'gslider-blocks' ) }
						value={ text }
						onChangeValue={ ( value ) => setText( value ?? '' ) }
					/>
				</Field>
				<Field name={ __( 'Button Link', 'gslider-blocks' ) }>
					<UrlControl
						label={ __( 'Button Link', 'gslider-blocks' ) }
						url={ link }
						onChangeUrl={ setLink }
						openInNewTab={ newTab }
						onChangeOpenInNewTab={ setNewTab }
						nofollow={ nofollow }
						onChangeNofollow={ setNofollow }
						sponsored={ sponsored }
						onChangeSponsored={ setSponsored }
					/>
				</Field>
				<div className="gslider-image-link-popover-buttons-wrapper">
					<Button
						variant="primary"
						disabled={ ! text.trim() || ! link.trim() }
						onClick={ () =>
							onSave( {
								text,
								link,
								newTab,
								nofollow,
								sponsored,
							} )
						}
						className="gslider-image-link-save-button"
					>
						{ __( 'Save', 'gslider-blocks' ) }
					</Button>
					{ ( item.buttonText || item.buttonLink ) && (
						<Button
							variant="secondary"
							isDestructive
							onClick={ onRemove }
							className="gslider-image-link-remove-button"
						>
							{ __( 'Remove Button', 'gslider-blocks' ) }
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
