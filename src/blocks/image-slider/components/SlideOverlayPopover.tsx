import { __ } from '@wordpress/i18n';
import { Button, Popover } from '@wordpress/components';
import { useState } from '@wordpress/element';
import ColorControl from '@Components/color-control';
import Field from './Field';
import type { SliderImage } from '../types';

interface SlideOverlayPopoverProps {
	item: SliderImage;
	/** The toolbar button that opened it. */
	anchor: HTMLElement;
	/** Gets an empty string for a slide that follows the block. */
	onSave: ( color: string ) => void;
	/** Escape and Cancel. */
	onClose: () => void;
	/** The focus went somewhere else. */
	onFocusOutside: () => void;
}

/**
 * Chooses the color over the image of one slide. It waits here until it is
 * saved, so moving through the picker does not start the slider again.
 *
 * @param props
 * @param props.item           The slide.
 * @param props.anchor         The toolbar button, which it stands below.
 * @param props.onSave         Gets the color.
 * @param props.onClose        Closes the popover, on Escape or Cancel.
 * @param props.onFocusOutside Closes it when the focus is elsewhere.
 * @return The popover.
 */
export default function SlideOverlayPopover( {
	item,
	anchor,
	onSave,
	onClose,
	onFocusOutside,
}: SlideOverlayPopoverProps ) {
	const [ color, setColor ] = useState( item.overlayColor || '' );

	return (
		<Popover
			anchor={ anchor }
			placement="bottom"
			// Beside a narrow slide on a phone it would leave the window.
			shift
			onClose={ onClose }
			onFocusOutside={ onFocusOutside }
			focusOnMount="firstElement"
			className="gslider-image-link-popover gslider-slide-overlay-popover"
		>
			<div className="gslider-image-link-popover-wrapper">
				<Field
					name={ __(
						'Overlay Color for This Slide',
						'gslider-blocks'
					) }
				>
					<ColorControl
						label={ __(
							'Overlay Color for This Slide',
							'gslider-blocks'
						) }
						color={ color }
						onChangeColor={ ( value ) => setColor( value ?? '' ) }
						defaultColor=""
					/>
				</Field>
				<div className="gslider-image-link-popover-buttons-wrapper">
					<Button
						variant="primary"
						onClick={ () => onSave( color ) }
						className="gslider-image-link-save-button"
					>
						{ __( 'Save', 'gslider-blocks' ) }
					</Button>
					{ item.overlayColor && (
						<Button
							variant="secondary"
							onClick={ () => onSave( '' ) }
							className="gslider-image-link-remove-button"
						>
							{ __( 'Use Block Setting', 'gslider-blocks' ) }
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
