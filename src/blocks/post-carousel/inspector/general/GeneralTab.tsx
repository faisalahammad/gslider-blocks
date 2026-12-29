/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import AnimationControl from '@Components/animation-control';
import QuerySettingsPanel from '@Components/query-settings-panel';
import LayoutModePanel from './LayoutModePanel';
import ShowHidePanel from './ShowHidePanel';
import LayoutContentPanel from './LayoutContentPanel';
import ContentOrderPanel from './ContentOrderPanel';
import MetaSettingsPanel from './MetaSettingsPanel';
import CarouselSettingsPanel from '@Carousel/inspector/CarouselSettingsPanel';
import RelatedPostsNote from '@Carousel/inspector/RelatedPostsNote';
import ReadMoreSettingsPanel from './ReadMoreSettingsPanel';
import NavigationSettingsPanel from '@Carousel/inspector/NavigationSettingsPanel';
import PaginationSettingsPanel from '@Carousel/inspector/PaginationSettingsPanel';
import PerformanceSeoPanel from './PerformanceSeoPanel';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import slideLayout from '../../slideLayout';
import type { Responsive } from '@Carousel/types';
import type { GeneralTabProps, PostCarouselAttributes } from '../../types';

const DEVICE_INDEPENDENT_QUERY_KEYS = [ 'postsPerPage', 'offset' ] as const;

/**
 * Renders the General inspector tab with all modular configuration panels.
 *
 * @param props                        Component properties.
 * @param props.attributes             Current block attributes.
 * @param props.setAttributes          Block attribute setter callback.
 * @param props.deviceType             Active responsive viewport.
 * @param props.normalizedContentOrder Normalized post element order array.
 * @param props.openPanel              Currently expanded general panel key.
 * @param props.onTogglePanel          Accordion toggle callback for panel key.
 * @return General inspector tab content.
 */
const GeneralTab = ( {
	attributes,
	setAttributes,
	deviceType,
	normalizedContentOrder,
	openPanel,
	onTogglePanel,
}: GeneralTabProps ) => {
	const { showReadMoreButton, showNavigation, showPagination } = attributes;
	const layout = slideLayout( attributes );

	/**
	 * Store the post count and offset on every breakpoint: the server runs
	 * the query once and only reads the Desktop key.
	 *
	 * @param updates Attribute updates emitted by the query panel.
	 */
	const setQueryAttributes = (
		updates: Partial< PostCarouselAttributes >
	) => {
		const next = { ...updates };
		DEVICE_INDEPENDENT_QUERY_KEYS.forEach( ( key ) => {
			if ( next[ key ] && typeof next[ key ] === 'object' ) {
				next[ key ] = syncAllDevices(
					attributes[ key ],
					next[ key ],
					deviceType
				) as Responsive< string | number >;
			}
		} );
		setAttributes( next );
	};

	return (
		<>
			<LayoutModePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				isOpen={ openPanel === 'layout-presets' }
				onToggle={ () => onTogglePanel( 'layout-presets' ) }
			/>

			<QuerySettingsPanel
				attributes={ attributes }
				setAttributes={ setQueryAttributes }
				opened={ openPanel === 'query-settings' }
				onToggle={ () => onTogglePanel( 'query-settings' ) }
				panelTitle={ __( 'Query Settings', 'gslider-blocks' ) }
				deviceType={ deviceType }
				showRelatedPostsQuery={ true }
			/>
			{ openPanel === 'query-settings' &&
				attributes.useRelatedPostsQuery && (
					<RelatedPostsNote
						relatedPostsTaxonomy={ attributes.relatedPostsTaxonomy }
					/>
				) }

			<ShowHidePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				isOpen={ openPanel === 'show-hide-elements' }
				onToggle={ () => onTogglePanel( 'show-hide-elements' ) }
			/>

			<ContentOrderPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				normalizedContentOrder={ normalizedContentOrder }
				isOpen={ openPanel === 'content-order' }
				onToggle={ () => onTogglePanel( 'content-order' ) }
			/>

			<MetaSettingsPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				isOpen={ openPanel === 'meta-settings' }
				onToggle={ () => onTogglePanel( 'meta-settings' ) }
			/>

			<LayoutContentPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				isOpen={ openPanel === 'layout-content-setting' }
				onToggle={ () => onTogglePanel( 'layout-content-setting' ) }
			/>

			{ showReadMoreButton?.[ deviceType ] && (
				<ReadMoreSettingsPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					isOpen={ openPanel === 'read-more-button' }
					onToggle={ () => onTogglePanel( 'read-more-button' ) }
				/>
			) }

			<CarouselSettingsPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				isOpen={ openPanel === 'carousel-settings' }
				onToggle={ () => onTogglePanel( 'carousel-settings' ) }
				layout={ layout }
				allowRows={ ! layout.stage }
			/>

			{ showNavigation?.[ deviceType ] && (
				<NavigationSettingsPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					isOpen={ openPanel === 'navigation' }
					onToggle={ () => onTogglePanel( 'navigation' ) }
					layout={ layout }
				/>
			) }

			{ showPagination?.[ deviceType ] && (
				<PaginationSettingsPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					isOpen={ openPanel === 'pagination' }
					onToggle={ () => onTogglePanel( 'pagination' ) }
				/>
			) }

			<AnimationControl
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				opened={ openPanel === 'animation-settings' }
				onToggle={ () => onTogglePanel( 'animation-settings' ) }
			/>

			<PerformanceSeoPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				isOpen={ openPanel === 'performance-seo' }
				onToggle={ () => onTogglePanel( 'performance-seo' ) }
			/>
		</>
	);
};

export default GeneralTab;
