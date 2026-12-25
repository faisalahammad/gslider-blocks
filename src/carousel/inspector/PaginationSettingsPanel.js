/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { PAGINATION_POSITION_TYPE } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import Select2Control from '@Components/select2-control';

/**
 * Swiper's types, then the styles drawn on top of them (paginationStyles.js).
 * Listed in full: the MCP schema reads the allowed values from this list.
 */
const CAROUSEL_PAGINATION_TYPE = [
	{ label: __( 'Bullets', 'gslider-blocks' ), value: 'bullets' },
	{ label: __( 'Fraction', 'gslider-blocks' ), value: 'fraction' },
	{ label: __( 'Progress Bar', 'gslider-blocks' ), value: 'progressbar' },
	{ label: __( 'Numbers', 'gslider-blocks' ), value: 'numbers' },
	{ label: __( 'Lines', 'gslider-blocks' ), value: 'lines' },
	{ label: __( 'Scrollbar', 'gslider-blocks' ), value: 'scrollbar' },
];

/**
 * General inspector panel for pagination placement, type, and dynamic bullets.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Pagination settings panel element.
 */
const PaginationSettingsPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => {
	const { paginationPositionType, paginationType, dynamicBullets } =
		attributes;

	return (
		<PanelBody
			title={ __( 'Pagination', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<SwitcherControl
				label={ __( 'Position', 'gslider-blocks' ) }
				options={ PAGINATION_POSITION_TYPE }
				value={ paginationPositionType }
				onChange={ ( value ) =>
					setAttributes( { paginationPositionType: value } )
				}
			/>

			<Select2Control
				label={ __( 'Type', 'gslider-blocks' ) }
				options={ CAROUSEL_PAGINATION_TYPE }
				value={ paginationType }
				onChange={ ( value ) =>
					setAttributes( { paginationType: value } )
				}
			/>

			{ paginationType === 'bullets' && (
				<ToggleControl
					label={ __( 'Dynamic Bullets', 'gslider-blocks' ) }
					checked={ dynamicBullets }
					onChange={ ( value ) =>
						setAttributes( { dynamicBullets: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default PaginationSettingsPanel;
