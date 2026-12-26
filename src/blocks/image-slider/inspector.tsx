import { useState, useCallback, memo } from '@wordpress/element';

/**
 * Internal Dependencies
 */
import './editor.scss';
import InspectorControl from '@Components/inspector-controls';
import useInspectorEffects from './inspector/useInspectorEffects';
import ShowHidePanel from './inspector/general/ShowHidePanel';
import LayoutContentPanel from './inspector/general/LayoutContentPanel';
import CarouselSettingsPanel from './inspector/general/CarouselSettingsPanel';
import HoverEffectPanel from './inspector/general/HoverEffectPanel';
import CarouselEffectPanel from './inspector/general/CarouselEffectPanel';
import PerformancePanel from './inspector/general/PerformancePanel';
import NavigationPanel from './inspector/general/NavigationPanel';
import PaginationPanel from './inspector/general/PaginationPanel';
import ThumbnailsPanel from './inspector/general/ThumbnailsPanel';
import LinkSettingsPanel from './inspector/general/LinkSettingsPanel';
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
import CursorFollowerPanel from '@Carousel/inspector/CursorFollowerPanel';
import { isMarquee, withMarquee } from './marquee';
import { withRows } from './rows';
import ShapeDividerPanel from '@Carousel/inspector/ShapeDividerPanel';
import type { PanelProps } from './types';

type InspectorProps = Pick< PanelProps, 'attributes' | 'setAttributes' >;

const Inspector = ( { attributes, setAttributes }: InspectorProps ) => {
	const {
		deviceType,
		showCaption,
		showNavigation,
		showPagination,
		showThumbnails,
		enableimageLinks,
		enableSlideButtons,
		showTooltip,
		enableCursorFollower,
	} = withRows( withMarquee( attributes ) );

	useInspectorEffects( attributes, setAttributes );

	const defaultOpenPanels = {
		general: 'show-hide-elements',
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
			<ShowHidePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
			<LayoutContentPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<CarouselSettingsPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<HoverEffectPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>
			{ ! isMarquee( attributes ) && (
				<CarouselEffectPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showNavigation?.[ deviceType ] && (
				<NavigationPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showPagination?.[ deviceType ] && (
				<PaginationPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showThumbnails?.[ deviceType ] === true && (
				<ThumbnailsPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ enableimageLinks && (
				<LinkSettingsPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			<PerformancePanel
				attributes={ attributes }
				setAttributes={ setAttributes }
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
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			{ showCaption?.[ deviceType ] && (
				<CaptionStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ enableSlideButtons && (
				<ButtonStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showTooltip && (
				<TooltipStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showNavigation?.[ deviceType ] && (
				<NavigationStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showPagination?.[ deviceType ] && (
				<PaginationStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ showThumbnails?.[ deviceType ] === true && (
				<ThumbnailsStylePanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					openPanels={ openPanels }
					togglePanel={ togglePanel }
				/>
			) }

			{ Object.values( enableCursorFollower || {} ).some( Boolean ) && (
				<CursorFollowerPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					isOpen={ openPanels.styles === 'cursor-follower' }
					onToggle={ () =>
						togglePanel( 'styles', 'cursor-follower' )
					}
				/>
			) }
			<ShapeDividerPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				deviceType={ deviceType }
				isOpen={ openPanels.styles === 'shape-dividers' }
				onToggle={ () => togglePanel( 'styles', 'shape-dividers' ) }
			/>
		</>
	);

	/**
	 * Inspector Advanced Controls
	 */
	const advancedControls = (
		<>
			<LayoutPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<BackgroundPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
				openPanels={ openPanels }
				togglePanel={ togglePanel }
			/>

			<BorderShadowPanel
				attributes={ attributes }
				setAttributes={ setAttributes }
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
