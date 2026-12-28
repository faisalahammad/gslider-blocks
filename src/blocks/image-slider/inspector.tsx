import { useState, useCallback, memo } from '@wordpress/element';

/**
 * Internal Dependencies
 */
import './editor.scss';
import InspectorControl from '@Components/inspector-controls';
import useInspectorEffects from './inspector/useInspectorEffects';
import PresetPanel from './inspector/general/PresetPanel';
import ShowHidePanel from './inspector/general/ShowHidePanel';
import SlidesPanel from './inspector/general/SlidesPanel';
import LayoutContentPanel from './inspector/general/LayoutContentPanel';
import CarouselSettingsPanel from './inspector/general/CarouselSettingsPanel';
import HoverEffectPanel from './inspector/general/HoverEffectPanel';
import CarouselEffectPanel from './inspector/general/CarouselEffectPanel';
import PerformancePanel from './inspector/general/PerformancePanel';
import NavigationPanel from './inspector/general/NavigationPanel';
import PaginationPanel from './inspector/general/PaginationPanel';
import ThumbnailsPanel from './inspector/general/ThumbnailsPanel';
import LinkSettingsPanel from './inspector/general/LinkSettingsPanel';
import LightboxPanel from './inspector/general/LightboxPanel';
import LayoutPanel from './inspector/advanced/LayoutPanel';
import BackgroundPanel from './inspector/advanced/BackgroundPanel';
import BorderShadowPanel from './inspector/advanced/BorderShadowPanel';
import ImageStylePanel from './inspector/styles/ImageStylePanel';
import CaptionStylePanel from './inspector/styles/CaptionStylePanel';
import ButtonStylePanel from './inspector/styles/ButtonStylePanel';
import TooltipStylePanel from './inspector/styles/TooltipStylePanel';
import NavigationStylePanel from './inspector/styles/NavigationStylePanel';
import PaginationStylePanel from './inspector/styles/PaginationStylePanel';
import ThumbnailsStylePanel from './inspector/styles/ThumbnailsStylePanel';
import { isMarquee, withMarquee } from './marquee';
import { withRows } from './rows';
import { isUnfold, withUnfold } from './unfold';
import type { PanelProps, ReorderSlides } from './types';

interface InspectorProps
	extends Pick< PanelProps, 'attributes' | 'setAttributes' > {
	onReorder: ReorderSlides;
	/** Told about each change of the author, and whether it is a preset. */
	onChange: ( isPreset: boolean ) => void;
}

const Inspector = ( {
	attributes,
	setAttributes,
	onReorder,
	onChange,
}: InspectorProps ) => {
	const {
		deviceType,
		showCaption,
		showNavigation,
		showPagination,
		showThumbnails,
		enableimageLinks,
		enableLightbox,
		enableSlideButtons,
		showTooltip,
	} = withRows( withMarquee( withUnfold( attributes ) ) );
	// The styles of a marquee hide both.
	const hasArrowsAndPagination = ! isMarquee( attributes );

	// What the panels and this hook write by themselves is no change of the
	// author, so it goes to `setAttributes` as it is.
	useInspectorEffects( attributes, setAttributes );

	const applyPreset: PanelProps[ 'setAttributes' ] = useCallback(
		( updates ) => {
			if ( updates.presetStyle ) {
				onChange( true );
			}
			setAttributes( updates );
		},
		[ onChange, setAttributes ]
	);
	const changeSetting: PanelProps[ 'setAttributes' ] = useCallback(
		( updates ) => {
			onChange( false );
			setAttributes( updates );
		},
		[ onChange, setAttributes ]
	);
	const reorder: ReorderSlides = ( ...move ) => {
		onChange( false );
		onReorder( ...move );
	};

	const defaultOpenPanels = {
		general: 'presets',
		styles: 'content',
		advanced: 'layout',
	};

	const [ openPanels, setOpenPanels ] =
		useState< PanelProps[ 'openPanels' ] >( defaultOpenPanels );

	const togglePanel: PanelProps[ 'togglePanel' ] = useCallback(
		( tabName, panelKey ) => {
			setOpenPanels( ( prev ) => ( {
				...prev,
				[ tabName ]: prev[ tabName ] === panelKey ? null : panelKey,
			} ) );
		},
		[]
	);

	/**
	 * Inspector General Controls
	 */
	const generalControls = (
		<>
			<PresetPanel
				attributes={ attributes }
				setAttributes={ applyPreset }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<ShowHidePanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
			{ attributes.images.length > 1 && (
				<SlidesPanel
					images={ attributes.images }
					onReorder={ reorder }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }
			<LayoutContentPanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<CarouselSettingsPanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<HoverEffectPanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
			{ ! isMarquee( attributes ) && ! isUnfold( attributes ) && (
				<CarouselEffectPanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ hasArrowsAndPagination && showNavigation?.[ deviceType ] && (
				<NavigationPanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ hasArrowsAndPagination && showPagination?.[ deviceType ] && (
				<PaginationPanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showThumbnails?.[ deviceType ] === true && (
				<ThumbnailsPanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ enableimageLinks && (
				<LinkSettingsPanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ enableLightbox?.[ deviceType ] === true && (
				<LightboxPanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			<PerformancePanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
		</>
	);

	/**
	 * Inspector Style Controls
	 */
	const styleControls = (
		<>
			<ImageStylePanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			{ showCaption?.[ deviceType ] && (
				<CaptionStylePanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ enableSlideButtons && (
				<ButtonStylePanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showTooltip && (
				<TooltipStylePanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ hasArrowsAndPagination && showNavigation?.[ deviceType ] && (
				<NavigationStylePanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ hasArrowsAndPagination && showPagination?.[ deviceType ] && (
				<PaginationStylePanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showThumbnails?.[ deviceType ] === true && (
				<ThumbnailsStylePanel
					attributes={ attributes }
					setAttributes={ changeSetting }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }
		</>
	);

	/**
	 * Inspector Advanced Controls
	 */
	const advancedControls = (
		<>
			<LayoutPanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<BackgroundPanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<BorderShadowPanel
				attributes={ attributes }
				setAttributes={ changeSetting }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
		</>
	);

	return (
		<>
			<InspectorControl
				generalControls={ generalControls }
				styleControls={ styleControls }
				advancedControls={ advancedControls }
			/>
		</>
	);
};
export default memo( Inspector );
