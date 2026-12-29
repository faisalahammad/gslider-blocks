/* eslint-disable import/no-unresolved */
/**
 * News Ticker Block - Inspector
 * General (query, content, playback), Styles and Advanced tabs.
 */

import { __ } from '@wordpress/i18n';
import { useState, useCallback, memo } from '@wordpress/element';
import InspectorControl from '@Components/inspector-controls';
import QuerySettingsPanel from '@Components/query-settings-panel';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import RelatedPostsNote from '@Carousel/inspector/RelatedPostsNote';
import ContentPanel from './inspector/general/ContentPanel';
import PlaybackPanel from './inspector/general/PlaybackPanel';
import LabelStylePanel from './inspector/styles/LabelStylePanel';
import HeadlineStylePanel from './inspector/styles/HeadlineStylePanel';
import DateStylePanel from './inspector/styles/DateStylePanel';
import ButtonsStylePanel from './inspector/styles/ButtonsStylePanel';
import type { Responsive } from '@Carousel/types';
import type {
	InspectorProps,
	NewsTickerAttributes,
	OpenPanels,
	PanelProps,
	Tab,
} from './types';

/** Query keys the server reads once per request, from the Desktop value. */
const DEVICE_INDEPENDENT_QUERY_KEYS = [ 'postsPerPage', 'offset' ] as const;

const DEFAULT_OPEN_PANELS = {
	general: 'content',
	styles: 'label',
	advanced: 'layout',
};

/**
 * General tab: query, content and playback.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return Tab content.
 */
const GeneralTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const setQueryAttributes = ( updates: Partial< NewsTickerAttributes > ) => {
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
			<ContentPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanel={ openPanel }
				onTogglePanel={ onTogglePanel }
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

			<PlaybackPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				openPanel={ openPanel }
				onTogglePanel={ onTogglePanel }
			/>
		</>
	);
};

/**
 * Styles tab: label, headline, date and buttons.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return Tab content.
 */
const StylesTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<>
		<LabelStylePanel
			attributes={ attributes }
			setAttributes={ setAttributes }
			deviceType={ deviceType }
			openPanel={ openPanel }
			onTogglePanel={ onTogglePanel }
		/>

		<HeadlineStylePanel
			attributes={ attributes }
			setAttributes={ setAttributes }
			deviceType={ deviceType }
			openPanel={ openPanel }
			onTogglePanel={ onTogglePanel }
		/>

		<DateStylePanel
			attributes={ attributes }
			setAttributes={ setAttributes }
			deviceType={ deviceType }
			openPanel={ openPanel }
			onTogglePanel={ onTogglePanel }
		/>

		<ButtonsStylePanel
			attributes={ attributes }
			setAttributes={ setAttributes }
			openPanel={ openPanel }
			onTogglePanel={ onTogglePanel }
		/>
	</>
);

/**
 * News Ticker inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes }: InspectorProps ) => {
	const { deviceType } = attributes;
	const [ openPanels, setOpenPanels ] =
		useState< OpenPanels >( DEFAULT_OPEN_PANELS );
	const togglePanel = useCallback( ( tabName: Tab, panelKey: string ) => {
		setOpenPanels( ( prev ) => ( {
			...prev,
			[ tabName ]: prev[ tabName ] === panelKey ? null : panelKey,
		} ) );
	}, [] );

	return (
		<InspectorControl
			generalControls={
				<GeneralTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.general }
					onTogglePanel={ ( key ) => togglePanel( 'general', key ) }
				/>
			}
			styleControls={
				<StylesTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.styles }
					onTogglePanel={ ( key ) => togglePanel( 'styles', key ) }
				/>
			}
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.advanced }
					onTogglePanel={ ( key ) => togglePanel( 'advanced', key ) }
				/>
			}
		/>
	);
};

export default memo( Inspector );
