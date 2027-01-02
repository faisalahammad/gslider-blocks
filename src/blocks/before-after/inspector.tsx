/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Inspector
 * General tab: the presets, the images with their texts, the order of the cases
 * and their carousel, the case around them, how they are compared, what stands on
 * them and how the divider moves by itself. Style tab: how that looks. Advanced
 * tab: the wrapper, as in every block.
 */

import { useState, memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import InspectorControl from '@Components/inspector-controls';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import NavigationSettingsPanel from '@Carousel/inspector/NavigationSettingsPanel';
import NavStylePanel from '@Carousel/inspector/NavStylePanel';
import PaginationSettingsPanel from '@Carousel/inspector/PaginationSettingsPanel';
import PaginationStylePanel from '@Carousel/inspector/PaginationStylePanel';
import { carouselControls, isCarousel } from './carouselSettings';
import CarouselPanel from './inspector/general/CarouselPanel';
import CasePanel from './inspector/general/CasePanel';
import CasesPanel from './inspector/general/CasesPanel';
import ComparisonPanel from './inspector/general/ComparisonPanel';
import HandlePanel from './inspector/general/HandlePanel';
import ImageSettingsPanel from './inspector/general/ImageSettingsPanel';
import ImagesPanel from './inspector/general/ImagesPanel';
import LabelsPanel from './inspector/general/LabelsPanel';
import MotionPanel from './inspector/general/MotionPanel';
import PresetPanel from './inspector/general/PresetPanel';
import TextsPanel from './inspector/general/TextsPanel';
import WatermarkPanel from './inspector/general/WatermarkPanel';
import CaseCardStylePanel from './inspector/styles/CaseCardStylePanel';
import CaseTextStylePanel from './inspector/styles/CaseTextStylePanel';
import CaseButtonStylePanel from './inspector/styles/CaseButtonStylePanel';
import CategoryFilterStylePanel from './inspector/styles/CategoryFilterStylePanel';
import CaptionStylePanel from './inspector/styles/CaptionStylePanel';
import FrameStylePanel from './inspector/styles/FrameStylePanel';
import HandleStylePanel from './inspector/styles/HandleStylePanel';
import LabelsStylePanel from './inspector/styles/LabelsStylePanel';
import { hasCategoryFilter } from './categories';
import { contentLayout } from './caseLayout';
import CaseContent, { hasCaseButton } from './components/CaseContent';
import { completeItem } from './items';
import { hasLabels, usesFeature } from './compareTypes/features';
import type { ComparisonItem, Device, InspectorProps } from './types';
import withoutHidden, { canShowContent } from './withoutHidden';

interface BeforeAfterInspectorProps extends InspectorProps {
	selectedCase?: number;
	onSelectCase?: ( index: number, changed?: ComparisonItem[] ) => void;
}

/**
 * Before/After inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.selectedCase  Which case the canvas has selected, from 0.
 * @param props.onSelectCase  Selects another one.
 * @return Inspector tabs.
 */
const Inspector = ( {
	attributes,
	setAttributes,
	selectedCase = 0,
	onSelectCase,
}: BeforeAfterInspectorProps ) => {
	const hasHandle = usesFeature( attributes.compareType, 'handle' );
	const layout = contentLayout( attributes );
	// The look is the one of every case, so one case with a part is enough.
	const cases = attributes.items.map( ( item ) =>
		withoutHidden( completeItem( item ), attributes )
	);
	// Asked and not drawn: it has the rule for which parts a page shows.
	const hasCase =
		layout === 'plain'
			? cases.some( ( item ) => CaseContent( { item } ) )
			: canShowContent( attributes, layout === 'hero' );
	const deviceType = attributes.deviceType as Device;
	const isInCarousel =
		attributes.items.length > 1 && isCarousel( attributes );
	// What the previewed device has, also where the pagination stays on.
	const controls = carouselControls( attributes, attributes.items.length );
	const hasArrows = isInCarousel && controls.arrows[ deviceType ];
	const hasPagination = isInCarousel && controls.pagination[ deviceType ];
	// The shared panels ask for both. The cases of a carousel have one height, and
	// there is no other mode.
	const carouselAttributes = {
		...attributes,
		equalHeight: true,
		carouselMode: 'carousel',
	};
	const isLabeled = hasLabels( attributes.compareType );
	const [ openPanel, setOpenPanel ] = useState< string | null >( 'images' );
	const togglePanel = ( panel: string ) =>
		setOpenPanel( ( open ) => ( open === panel ? null : panel ) );
	const [ openStylePanel, setOpenStylePanel ] = useState< string | null >(
		'frame'
	);
	const toggleStylePanel = ( panel: string ) =>
		setOpenStylePanel( ( open ) => ( open === panel ? null : panel ) );
	const [ openAdvancedPanel, setOpenAdvancedPanel ] = useState<
		string | null
	>( 'layout' );
	const toggleAdvancedPanel = ( panel: string ) =>
		setOpenAdvancedPanel( ( open ) => ( open === panel ? null : panel ) );

	return (
		<InspectorControl
			generalControls={
				<>
					<PresetPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					<ImagesPanel
						// A half typed address belongs to the case it was typed for.
						key={ `images-${ selectedCase }` }
						attributes={ attributes }
						setAttributes={ setAttributes }
						selectedCase={ selectedCase }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					{ attributes.items.length > 0 && (
						<CasesPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							selectedCase={ selectedCase }
							onSelectCase={ onSelectCase }
							openPanel={ openPanel }
							onTogglePanel={ togglePanel }
						/>
					) }
					{ isInCarousel && (
						<CarouselPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openPanel }
							onTogglePanel={ togglePanel }
						/>
					) }
					{ hasArrows && (
						<NavigationSettingsPanel
							attributes={ carouselAttributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openPanel === 'navigation' }
							onToggle={ () => togglePanel( 'navigation' ) }
							thumbStripHelp={ __(
								'A row of after images under the slider; click one to show its case.',
								'gslider-blocks'
							) }
							smallThumbsHelp={ __(
								'Small thumbnails side by side; many cases fit in one row.',
								'gslider-blocks'
							) }
						/>
					) }
					{ hasPagination && (
						<PaginationSettingsPanel
							attributes={ carouselAttributes }
							setAttributes={ setAttributes }
							isOpen={ openPanel === 'pagination' }
							onToggle={ () => togglePanel( 'pagination' ) }
						/>
					) }
					<CasePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						selectedCase={ selectedCase }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					<TextsPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					<ImageSettingsPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					<ComparisonPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
					{ hasHandle && (
						<HandlePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openPanel }
							onTogglePanel={ togglePanel }
						/>
					) }
					{ isLabeled && (
						<LabelsPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openPanel }
							onTogglePanel={ togglePanel }
						/>
					) }
					{ usesFeature( attributes.compareType, 'movement' ) && (
						<MotionPanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openPanel }
							onTogglePanel={ togglePanel }
						/>
					) }
					<WatermarkPanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openPanel }
						onTogglePanel={ togglePanel }
					/>
				</>
			}
			styleControls={
				<>
					<FrameStylePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openStylePanel }
						onTogglePanel={ toggleStylePanel }
					/>
					{ hasHandle && (
						<HandleStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ isLabeled && (
						<LabelsStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ ( attributes.showCaption !== false ||
						attributes.showCredits !== false ) && (
						<CaptionStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ layout === 'card' && (
						<CaseCardStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ hasCase && (
						<CaseTextStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ cases.some( hasCaseButton ) && (
						<CaseButtonStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ hasCategoryFilter( attributes ) && (
						<CategoryFilterStylePanel
							attributes={ attributes }
							setAttributes={ setAttributes }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					{ hasArrows && (
						<NavStylePanel
							attributes={ carouselAttributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openStylePanel === 'navigation' }
							onToggle={ () => toggleStylePanel( 'navigation' ) }
						/>
					) }
					{ hasPagination && (
						<PaginationStylePanel
							attributes={ carouselAttributes }
							setAttributes={ setAttributes }
							deviceType={ deviceType }
							isOpen={ openStylePanel === 'pagination' }
							onToggle={ () => toggleStylePanel( 'pagination' ) }
						/>
					) }
				</>
			}
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openAdvancedPanel }
					onTogglePanel={ toggleAdvancedPanel }
				/>
			}
		/>
	);
};

export default memo( Inspector );
