/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import SwitcherControl from '@Components/switcher-control';
import type { PanelProps } from '../../types';

/** Which card the carousel prints. */
const SOURCES = [
	{ label: __( 'GSlider Card', 'gslider-blocks' ), value: 'gslider' },
	{ label: __( 'Theme Card', 'gslider-blocks' ), value: 'theme' },
];

/**
 * General panel that chooses the card: the block's own card, or the theme's
 * shop card (WooCommerce's loop template, with what other plugins add).
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const CardSourcePanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Card Source', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<SwitcherControl
			label={ __( 'Card', 'gslider-blocks' ) }
			options={ SOURCES }
			value={ attributes.cardSource === 'theme' ? 'theme' : 'gslider' }
			onChange={ ( value ) => setAttributes( { cardSource: value } ) }
			help={
				attributes.cardSource === 'theme'
					? __(
							'The page prints your shop’s own product card for each product, with what other plugins add to it. The card presets and card styles are not used; the editor shows the GSlider card as a stand-in.',
							'gslider-blocks'
					  )
					: __(
							'The block’s own card, with its presets and styles.',
							'gslider-blocks'
					  )
			}
		/>
	</PanelBody>
);

export default CardSourcePanel;
