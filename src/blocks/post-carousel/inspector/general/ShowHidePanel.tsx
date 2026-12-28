/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import type { PanelProps } from '../../types';

const TOGGLE_ITEMS = [
	{ key: 'showNavigation', label: __( 'Show Navigation', 'gslider-blocks' ) },
	{ key: 'showPagination', label: __( 'Show Pagination', 'gslider-blocks' ) },
	{
		key: 'showFeaturedImage',
		label: __( 'Show Featured Image', 'gslider-blocks' ),
	},
	{ key: 'showPostTitle', label: __( 'Show Post Title', 'gslider-blocks' ) },
	{ key: 'showExcerpt', label: __( 'Show Excerpt', 'gslider-blocks' ) },
	{ key: 'showMeta', label: __( 'Show Post Meta', 'gslider-blocks' ) },
	{ key: 'showTaxonomy', label: __( 'Show Taxonomy', 'gslider-blocks' ) },
	{
		key: 'showReadMoreButton',
		label: __( 'Show Read More Button', 'gslider-blocks' ),
	},
] as const;

/**
 * Inspector panel for toggling post card and slider element visibility per device.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Show/Hide panel element.
 */
const ShowHidePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Show / Hide Elements', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		{ TOGGLE_ITEMS.map( ( { key, label } ) => (
			<ResponsiveToggleControl
				key={ key }
				label={ label }
				toggleValue={ attributes[ key ] }
				setToggleValue={ ( value ) =>
					setAttributes( { [ key ]: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
		) ) }
	</PanelBody>
);

export default ShowHidePanel;
