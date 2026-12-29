/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Inspector
 * General tab: the images with their texts, the order of the cases, the case around them, how they are
 * compared, what stands on them and how the divider moves by itself. Style tab:
 * how that looks. Advanced tab: the wrapper, as in every block.
 */

import { useState, memo } from '@wordpress/element';
import InspectorControl from '@Components/inspector-controls';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import CasePanel from './inspector/general/CasePanel';
import CasesPanel from './inspector/general/CasesPanel';
import ComparisonPanel from './inspector/general/ComparisonPanel';
import HandlePanel from './inspector/general/HandlePanel';
import ImageSettingsPanel from './inspector/general/ImageSettingsPanel';
import ImagesPanel from './inspector/general/ImagesPanel';
import LabelsPanel from './inspector/general/LabelsPanel';
import MotionPanel from './inspector/general/MotionPanel';
import WatermarkPanel from './inspector/general/WatermarkPanel';
import CaseCardStylePanel from './inspector/styles/CaseCardStylePanel';
import CaseTextStylePanel from './inspector/styles/CaseTextStylePanel';
import CaseButtonStylePanel from './inspector/styles/CaseButtonStylePanel';
import CaptionStylePanel from './inspector/styles/CaptionStylePanel';
import FrameStylePanel from './inspector/styles/FrameStylePanel';
import HandleStylePanel from './inspector/styles/HandleStylePanel';
import LabelsStylePanel from './inspector/styles/LabelsStylePanel';
import { contentLayout } from './caseLayout';
import CaseContent, { hasCaseButton } from './components/CaseContent';
import { completeItem } from './items';
import { hasLabels, usesFeature } from './compareTypes/features';
import type { ComparisonItem, Device, InspectorProps } from './types';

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
	const cases = attributes.items.map( completeItem );
	// Asked and not drawn: it has the rule for which parts a page shows.
	const hasCase =
		layout !== 'plain' || cases.some( ( item ) => CaseContent( { item } ) );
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
					<CasePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						selectedCase={ selectedCase }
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
							deviceType={ attributes.deviceType as Device }
							openPanel={ openStylePanel }
							onTogglePanel={ toggleStylePanel }
						/>
					) }
					<CaptionStylePanel
						attributes={ attributes }
						setAttributes={ setAttributes }
						openPanel={ openStylePanel }
						onTogglePanel={ toggleStylePanel }
					/>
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
				</>
			}
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ attributes.deviceType as Device }
					openPanel={ openAdvancedPanel }
					onTogglePanel={ toggleAdvancedPanel }
				/>
			}
		/>
	);
};

export default memo( Inspector );
