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
import { useState, memo } from '@wordpress/element';
import { ToggleControl } from '@wordpress/components';
import InspectorControl from '@Components/inspector-controls';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import CarouselSettingsPanel from '@Carousel/inspector/CarouselSettingsPanel';
import NavigationSettingsPanel from '@Carousel/inspector/NavigationSettingsPanel';
import PaginationSettingsPanel from '@Carousel/inspector/PaginationSettingsPanel';
import NavStylePanel from '@Carousel/inspector/NavStylePanel';
import PaginationStylePanel from '@Carousel/inspector/PaginationStylePanel';
import useIconMarkup from '@Carousel/inspector/useIconMarkup';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import ProductsPanel from './inspector/general/ProductsPanel';
import ShowHidePanel from './inspector/general/ShowHidePanel';
import PresetPanel from './inspector/general/PresetPanel';
import EmptyResultPanel from './inspector/general/EmptyResultPanel';
import SeoPanel from './inspector/general/SeoPanel';
import AnimationControl from '@Components/animation-control';
import CardStylePanel from './inspector/styles/CardStylePanel';
import ButtonPanel from './inspector/general/ButtonPanel';
import ButtonStylePanel from './inspector/styles/ButtonStylePanel';
import RatingPanel from './inspector/general/RatingPanel';
import RatingStylePanel from './inspector/styles/RatingStylePanel';
import StockStylePanel from './inspector/styles/StockStylePanel';
import BadgesPanel from './inspector/general/BadgesPanel';
import BadgesStylePanel from './inspector/styles/BadgesStylePanel';
import TermsPanel from './inspector/general/TermsPanel';
import TermsStylePanel from './inspector/styles/TermsStylePanel';
import NamePanel from './inspector/general/NamePanel';
import SharePanel from './inspector/general/SharePanel';
import CardSourcePanel from './inspector/general/CardSourcePanel';
import VisibilityPanel from './inspector/advanced/VisibilityPanel';
import CountdownStylePanel from './inspector/styles/CountdownStylePanel';
import ImagePanel from './inspector/general/ImagePanel';
import MetaPanel from './inspector/general/MetaPanel';
import MetaStylePanel from './inspector/styles/MetaStylePanel';
import ImageStylePanel from './inspector/styles/ImageStylePanel';
import DescriptionPanel from './inspector/general/DescriptionPanel';
import DescriptionStylePanel from './inspector/styles/DescriptionStylePanel';
import ReadMoreStylePanel from './inspector/styles/ReadMoreStylePanel';
import NameStylePanel from './inspector/styles/NameStylePanel';
import PriceStylePanel from './inspector/styles/PriceStylePanel';
import SaleBadgeStylePanel from './inspector/styles/SaleBadgeStylePanel';
import OutOfStockBadgeStylePanel from './inspector/styles/OutOfStockBadgeStylePanel';
import type {
	ControlsProps,
	OpenPanels,
	ProductCarouselAttributes,
} from './types';

const ICON_KEYS: ( keyof ProductCarouselAttributes )[] = [
	'navigationArrowsIconLeft',
	'navigationArrowsIconRight',
];

/**
 * Product Carousel inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes }: ControlsProps ) => {
	const { deviceType, showNavigation, showPagination } = attributes;
	useIconMarkup( attributes, setAttributes, ICON_KEYS );

	// The theme's card has its own look: the card presets and styles step aside.
	const themeCard = attributes.cardSource === 'theme';

	// The first panel of each tab is open until another one is chosen, as in
	// Post Carousel.
	let firstStylePanel = 'card-style';
	if ( themeCard ) {
		firstStylePanel = showNavigation?.[ deviceType ]
			? 'navigation-style'
			: 'pagination-style';
	}
	const [ chosenPanels, setChosenPanels ] = useState< Partial< OpenPanels > >(
		{}
	);
	const openPanels = {
		general: themeCard ? 'products' : 'presets',
		styles: firstStylePanel,
		advanced: 'visibility',
		...chosenPanels,
	};
	const togglePanel = ( tabName: keyof OpenPanels, panelKey: string ) =>
		setChosenPanels( {
			...chosenPanels,
			[ tabName ]: openPanels[ tabName ] === panelKey ? null : panelKey,
		} );

	return (
		<InspectorControl
			generalControls={
				<>
					{ ! themeCard && (
						<PresetPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							isOpen={ openPanels.general === 'presets' }
							onToggle={ () =>
								togglePanel( 'general', 'presets' )
							}
						/>
					) }
					<ProductsPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						isOpen={ openPanels.general === 'products' }
						onToggle={ () => togglePanel( 'general', 'products' ) }
					/>
					<ShowHidePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						themeCard={ themeCard }
						isOpen={ openPanels.general === 'show-hide' }
						onToggle={ () => togglePanel( 'general', 'show-hide' ) }
					/>
					{ ! themeCard && (
						<>
							<ImagePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanels.general === 'image' }
								onToggle={ () =>
									togglePanel( 'general', 'image' )
								}
							/>
							<NamePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.general === 'name' }
								onToggle={ () =>
									togglePanel( 'general', 'name' )
								}
							/>
							<TermsPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.general === 'terms' }
								onToggle={ () =>
									togglePanel( 'general', 'terms' )
								}
							/>
							<DescriptionPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.general === 'description' }
								onToggle={ () =>
									togglePanel( 'general', 'description' )
								}
							/>
							<MetaPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanels.general === 'meta' }
								onToggle={ () =>
									togglePanel( 'general', 'meta' )
								}
							/>
							<RatingPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanels.general === 'rating' }
								onToggle={ () =>
									togglePanel( 'general', 'rating' )
								}
							/>
							<BadgesPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.general === 'badges' }
								onToggle={ () =>
									togglePanel( 'general', 'badges' )
								}
							/>
							<ButtonPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanels.general === 'button' }
								onToggle={ () =>
									togglePanel( 'general', 'button' )
								}
							/>
							<SharePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanels.general === 'share' }
								onToggle={ () =>
									togglePanel( 'general', 'share' )
								}
							/>
						</>
					) }
					{ /* Few stores change the card, so it sits below the card's own panels. */ }
					<CardSourcePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanels.general === 'card-source' }
						onToggle={ () =>
							togglePanel( 'general', 'card-source' )
						}
					/>
					<CarouselSettingsPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						isOpen={ openPanels.general === 'carousel-settings' }
						onToggle={ () =>
							togglePanel( 'general', 'carousel-settings' )
						}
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
						{ /* The card layouts of the other presets have no large form. */ }
						{ attributes.presetStyle === 'mosaic' &&
							attributes.carouselMode === 'mobile-only' && (
								<ToggleControl
									__nextHasNoMarginBottom
									label={ __(
										'Large First Product',
										'gslider-blocks'
									) }
									help={ __(
										'In the desktop grid, the first product takes the place of four.',
										'gslider-blocks'
									) }
									checked={ !! attributes.largeFirstProduct }
									onChange={ ( value ) =>
										setAttributes( {
											largeFirstProduct: value,
										} )
									}
								/>
							) }
					</CarouselSettingsPanel>
					{ showNavigation?.[ deviceType ] && (
						<NavigationSettingsPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanels.general === 'navigation' }
							onToggle={ () =>
								togglePanel( 'general', 'navigation' )
							}
						/>
					) }
					{ showPagination?.[ deviceType ] && (
						<PaginationSettingsPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							isOpen={ openPanels.general === 'pagination' }
							onToggle={ () =>
								togglePanel( 'general', 'pagination' )
							}
						/>
					) }
					<EmptyResultPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanels.general === 'empty-result' }
						onToggle={ () =>
							togglePanel( 'general', 'empty-result' )
						}
					/>
					<AnimationControl
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						opened={ openPanels.general === 'animation-settings' }
						onToggle={ () =>
							togglePanel( 'general', 'animation-settings' )
						}
					/>
					<SeoPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanels.general === 'seo' }
						onToggle={ () => togglePanel( 'general', 'seo' ) }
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
								isOpen={ openPanels.styles === 'card-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'card-style' )
								}
							/>
							<ImageStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'image-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'image-style' )
								}
							/>
							<TermsStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'terms-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'terms-style' )
								}
							/>
							<NameStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'name-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'name-style' )
								}
							/>
							<DescriptionStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={
									openPanels.styles === 'description-style'
								}
								onToggle={ () =>
									togglePanel( 'styles', 'description-style' )
								}
							/>
							{ attributes.showReadMore && (
								<ReadMoreStylePanel
									attributes={ attributes }
									setAttributes={ setAttributes }
									deviceType={ deviceType }
									isOpen={
										openPanels.styles === 'read-more-style'
									}
									onToggle={ () =>
										togglePanel(
											'styles',
											'read-more-style'
										)
									}
								/>
							) }
							<PriceStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'price-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'price-style' )
								}
							/>
							<CountdownStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={
									openPanels.styles === 'countdown-style'
								}
								onToggle={ () =>
									togglePanel( 'styles', 'countdown-style' )
								}
							/>
							<RatingStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'rating-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'rating-style' )
								}
							/>
							<MetaStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'meta-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'meta-style' )
								}
							/>
							<StockStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'stock-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'stock-style' )
								}
							/>
							<SaleBadgeStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'badge-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'badge-style' )
								}
							/>
							<OutOfStockBadgeStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={
									openPanels.styles === 'out-of-stock-style'
								}
								onToggle={ () =>
									togglePanel(
										'styles',
										'out-of-stock-style'
									)
								}
							/>
							<BadgesStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								isOpen={ openPanels.styles === 'badges-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'badges-style' )
								}
							/>
							<ButtonStylePanel
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
								isOpen={ openPanels.styles === 'button-style' }
								onToggle={ () =>
									togglePanel( 'styles', 'button-style' )
								}
							/>
						</>
					) }
					{ showNavigation?.[ deviceType ] && (
						<NavStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanels.styles === 'navigation-style' }
							onToggle={ () =>
								togglePanel( 'styles', 'navigation-style' )
							}
						/>
					) }
					{ showPagination?.[ deviceType ] && (
						<PaginationStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanels.styles === 'pagination-style' }
							onToggle={ () =>
								togglePanel( 'styles', 'pagination-style' )
							}
						/>
					) }
				</>
			}
			advancedControls={
				<>
					<VisibilityPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						isOpen={ openPanels.advanced === 'visibility' }
						onToggle={ () =>
							togglePanel( 'advanced', 'visibility' )
						}
					/>
					<AdvancedTab
						attributes={ attributes }
						setAttributes={ setAttributes }
						deviceType={ deviceType }
						openPanel={ openPanels.advanced }
						onTogglePanel={ ( key ) =>
							togglePanel( 'advanced', key )
						}
					/>
				</>
			}
		/>
	);
};

export default memo( Inspector );
