/* eslint-disable import/no-unresolved */
/**
 * Product Carousel Block - Inspector
 *
 * The carousel, navigation and pagination panels and the Advanced tab
 * (wrapper spacing, background, border, shadow, ID and class) come from the
 * shared carousel inspector, with every carousel mode, effect, direction
 * and the thumbnail strip; the autoplay progress line is left out. The
 * Products panel picks what the block shows; the card panels are added by
 * the issues that add those settings.
 */

import { __ } from '@wordpress/i18n';
import { useState, useCallback, memo } from '@wordpress/element';
import InspectorControl from '@Components/inspector-controls';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import CarouselSettingsPanel from '@Carousel/inspector/CarouselSettingsPanel';
import NavigationSettingsPanel from '@Carousel/inspector/NavigationSettingsPanel';
import PaginationSettingsPanel from '@Carousel/inspector/PaginationSettingsPanel';
import NavStylePanel from '@Carousel/inspector/NavStylePanel';
import PaginationStylePanel from '@Carousel/inspector/PaginationStylePanel';
import useIconMarkup from '@Carousel/inspector/useIconMarkup';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import ProductsPanel from './inspector/ProductsPanel';
import ShowHidePanel from './inspector/ShowHidePanel';
import PresetPanel from './inspector/PresetPanel';
import EmptyResultPanel from './inspector/EmptyResultPanel';
import SeoPanel from './inspector/SeoPanel';
import AnimationControl from '@Components/animation-control';
import CardStylePanel from './inspector/CardStylePanel';
import { ButtonPanel, ButtonStylePanel } from './inspector/ButtonPanels';
import { RatingPanel, RatingStylePanel } from './inspector/RatingPanels';
import StockStylePanel from './inspector/StockStylePanel';
import { BadgesPanel, BadgesStylePanel } from './inspector/BadgePanels';
import { TermsPanel, TermsStylePanel } from './inspector/TermPanels';
import NamePanel from './inspector/NamePanel';
import SharePanel from './inspector/SharePanel';
import CardSourcePanel from './inspector/CardSourcePanel';
import VisibilityPanel from './inspector/VisibilityPanel';
import CountdownStylePanel from './inspector/CountdownPanels';
import ImagePanel from './inspector/ImagePanel';
import { MetaPanel, MetaStylePanel } from './inspector/MetaPanels';
import ImageStylePanel from './inspector/ImageStylePanel';
import {
	DescriptionPanel,
	DescriptionStylePanel,
	ReadMoreStylePanel,
} from './inspector/DescriptionPanels';
import {
	NameStylePanel,
	PriceStylePanel,
	SaleBadgeStylePanel,
	OutOfStockBadgeStylePanel,
} from './inspector/TextStylePanels';

const ICON_KEYS = [ 'navigationArrowsIconLeft', 'navigationArrowsIconRight' ];

/**
 * Product Carousel inspector.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes } ) => {
	const { deviceType, showNavigation, showPagination } = attributes;
	useIconMarkup( attributes, setAttributes, ICON_KEYS );
	const [ openPanel, setOpenPanel ] = useState( 'products' );
	const togglePanel = useCallback(
		( key ) => setOpenPanel( ( prev ) => ( prev === key ? null : key ) ),
		[]
	);

	// The theme's card has its own look: the card presets and styles step aside.
	const themeCard = attributes.cardSource === 'theme';

	return (
		<InspectorControl
			generalControls={
				<>
					{ ! themeCard && (
						<PresetPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							isOpen={ openPanel === 'presets' }
							onToggle={ () => togglePanel( 'presets' ) }
						/>
					) }
					<ProductsPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						isOpen={ openPanel === 'products' }
						onToggle={ () => togglePanel( 'products' ) }
					/>
					<ShowHidePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						themeCard={ themeCard }
						isOpen={ openPanel === 'show-hide' }
						onToggle={ () => togglePanel( 'show-hide' ) }
					/>
					<CarouselSettingsPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						isOpen={ openPanel === 'carousel-settings' }
						onToggle={ () => togglePanel( 'carousel-settings' ) }
						progressLine={ false }
					>
						<ResponsiveToggleControl
							label={ __(
								'Show Part of the Next Product',
								'gslider-blocks'
							) }
							toggleValue={ attributes.peekNextProduct }
							setToggleValue={ ( value ) =>
								setAttributes( { peekNextProduct: value } )
							}
							deviceType={ deviceType }
							setAttributes={ setAttributes }
						/>
					</CarouselSettingsPanel>
					{ showNavigation?.[ deviceType ] && (
						<NavigationSettingsPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanel === 'navigation' }
							onToggle={ () => togglePanel( 'navigation' ) }
						/>
					) }
					{ showPagination?.[ deviceType ] && (
						<PaginationSettingsPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							isOpen={ openPanel === 'pagination' }
							onToggle={ () => togglePanel( 'pagination' ) }
						/>
					) }
					{ ! themeCard && (
						<>
							<ImagePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanel === 'image' }
								onToggle={ () => togglePanel( 'image' ) }
							/>
							<NamePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'name' }
								onToggle={ () => togglePanel( 'name' ) }
							/>
							<TermsPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'terms' }
								onToggle={ () => togglePanel( 'terms' ) }
							/>
							<DescriptionPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'description' }
								onToggle={ () => togglePanel( 'description' ) }
							/>
							<MetaPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanel === 'meta' }
								onToggle={ () => togglePanel( 'meta' ) }
							/>
							<RatingPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanel === 'rating' }
								onToggle={ () => togglePanel( 'rating' ) }
							/>
							<BadgesPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'badges' }
								onToggle={ () => togglePanel( 'badges' ) }
							/>
							<ButtonPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanel === 'button' }
								onToggle={ () => togglePanel( 'button' ) }
							/>
							<SharePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanel === 'share' }
								onToggle={ () => togglePanel( 'share' ) }
							/>
						</>
					) }
					{ /* Few stores change the card, so it sits below the card's own panels. */ }
					<CardSourcePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanel === 'card-source' }
						onToggle={ () => togglePanel( 'card-source' ) }
					/>
					<EmptyResultPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanel === 'empty-result' }
						onToggle={ () => togglePanel( 'empty-result' ) }
					/>
					<AnimationControl
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						opened={ openPanel === 'animation-settings' }
						onToggle={ () => togglePanel( 'animation-settings' ) }
					/>
					<SeoPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanel === 'seo' }
						onToggle={ () => togglePanel( 'seo' ) }
					/>
				</>
			}
			styleControls={
				<>
					{ ! themeCard && (
						<>
							<CardStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'card-style' }
								onToggle={ () => togglePanel( 'card-style' ) }
							/>
							<ImageStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'image-style' }
								onToggle={ () => togglePanel( 'image-style' ) }
							/>
							<TermsStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'terms-style' }
								onToggle={ () => togglePanel( 'terms-style' ) }
							/>
							<NameStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'name-style' }
								onToggle={ () => togglePanel( 'name-style' ) }
							/>
							<DescriptionStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'description-style' }
								onToggle={ () =>
									togglePanel( 'description-style' )
								}
							/>
							{ attributes.showReadMore && (
								<ReadMoreStylePanel
									attributes={ attributes }
									setAttributes={ setAttributes }
									deviceType={ deviceType }
									isOpen={ openPanel === 'read-more-style' }
									onToggle={ () =>
										togglePanel( 'read-more-style' )
									}
								/>
							) }
							<PriceStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'price-style' }
								onToggle={ () => togglePanel( 'price-style' ) }
							/>
							<CountdownStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'countdown-style' }
								onToggle={ () =>
									togglePanel( 'countdown-style' )
								}
							/>
							<RatingStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'rating-style' }
								onToggle={ () => togglePanel( 'rating-style' ) }
							/>
							<MetaStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'meta-style' }
								onToggle={ () => togglePanel( 'meta-style' ) }
							/>
							<StockStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'stock-style' }
								onToggle={ () => togglePanel( 'stock-style' ) }
							/>
							<SaleBadgeStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'badge-style' }
								onToggle={ () => togglePanel( 'badge-style' ) }
							/>
							<OutOfStockBadgeStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'out-of-stock-style' }
								onToggle={ () =>
									togglePanel( 'out-of-stock-style' )
								}
							/>
							<BadgesStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanel === 'badges-style' }
								onToggle={ () => togglePanel( 'badges-style' ) }
							/>
							<ButtonStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanel === 'button-style' }
								onToggle={ () => togglePanel( 'button-style' ) }
							/>
						</>
					) }
					{ showNavigation?.[ deviceType ] && (
						<NavStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanel === 'navigation-style' }
							onToggle={ () => togglePanel( 'navigation-style' ) }
						/>
					) }
					{ showPagination?.[ deviceType ] && (
						<PaginationStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanel === 'pagination-style' }
							onToggle={ () => togglePanel( 'pagination-style' ) }
						/>
					) }
				</>
			}
			advancedControls={
				<>
					<VisibilityPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanel === 'visibility' }
						onToggle={ () => togglePanel( 'visibility' ) }
					/>
					<AdvancedTab
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
				</>
			}
		/>
	);
};

export default memo( Inspector );
