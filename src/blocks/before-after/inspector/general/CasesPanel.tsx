/* eslint-disable import/no-unresolved */
import { speak } from '@wordpress/a11y';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import ContentOrderControl from '@Components/content-order-control';
import InputControl from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import savedText from '@Carousel/savedText';
import { isCarousel } from '../../carouselSettings';
import { hasCategoryFilter } from '../../categories';
import { isGrid } from '../../casesGrid';
import { cleanAddress } from '../../imageOf';
import { completeItem, reorderItems } from '../../items';
import { storedText } from '../../typedText';
import useChangeImage from '../../useChangeImage';
import type { ComparisonItem, Device, PanelProps } from '../../types';

/** How several cases stand. */
const LAYOUTS = [
	{ label: __( 'Stack', 'gslider-blocks' ), value: 'stack' },
	{ label: __( 'Grid', 'gslider-blocks' ), value: 'grid' },
	{ label: __( 'Carousel', 'gslider-blocks' ), value: 'carousel' },
];

/**
 * The picture of a case in its row.
 *
 * @param props      Component properties.
 * @param props.item The case, with every key.
 * @return The after image, or the before image without one.
 */
const CaseIcon = ( { item }: { item: ComparisonItem } ) => {
	const url = savedText( cleanAddress( item.afterUrl || item.beforeUrl ) );
	return (
		<span className="gslider-before-after-case-icon">
			{ url && <img src={ url } alt="" /> }
		</span>
	);
};

interface CasesPanelProps extends PanelProps {
	/** Gets the new place of the selected case, from 0, and the changed list. */
	onSelectCase?: ( index: number, changed: ComparisonItem[] ) => void;
}

/**
 * General tab: how the cases stand, their order, the space between them and the
 * filter over a grid. The space in a carousel is in the panel "Carousel".
 *
 * A row is known by its place: the drag library reads the key of a row to a
 * screen reader, and an item that was not made here can have no ID.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.selectedCase  Which case the canvas has selected, from 0.
 * @param props.onSelectCase  Gets its place after a change of the order.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CasesPanel = ( {
	attributes,
	setAttributes,
	selectedCase = 0,
	onSelectCase,
	openPanel,
	onTogglePanel,
}: CasesPanelProps ) => {
	const { items } = attributes;
	const { storeItems } = useChangeImage( { attributes, setAttributes } );
	const places = items.map( ( _item, index ) => String( index + 1 ) );

	const handleChange = ( order: string[] ) => {
		const changed = reorderItems( items, order );
		if ( changed === items ) {
			return;
		}
		storeItems( changed );
		onSelectCase?.( order.indexOf( String( selectedCase + 1 ) ), changed );
		speak( __( 'The order of the cases has changed.', 'gslider-blocks' ) );
	};

	return (
		<PanelBody
			title={ __( 'Cases', 'gslider-blocks' ) }
			opened={ openPanel === 'cases' }
			onToggle={ () => onTogglePanel( 'cases' ) }
		>
			{ items.length > 1 && (
				<SwitcherControl
					label={ __( 'Layout', 'gslider-blocks' ) }
					options={ LAYOUTS }
					// The page shows an unknown layout as a stack.
					value={
						LAYOUTS.find(
							( { value } ) =>
								value === attributes.collectionLayout
						)?.value ?? 'stack'
					}
					onChange={ ( value ) =>
						setAttributes( { collectionLayout: value } )
					}
				/>
			) }
			<ContentOrderControl
				label={ __( 'Case Order', 'gslider-blocks' ) }
				help={ __(
					'Drag a case to change its position. Add, duplicate and remove cases in the toolbar of the block.',
					'gslider-blocks'
				) }
				items={ items.map( ( stored, index ) => {
					const item = completeItem( stored );
					return {
						key: places[ index ],
						label:
							savedText( item.title ).trim() ||
							sprintf(
								/* translators: %d: the place of a comparison, such as 2. */
								__( 'Case %d', 'gslider-blocks' ),
								index + 1
							),
						icon: <CaseIcon item={ item } />,
					};
				} ) }
				order={ places }
				onChange={ handleChange }
			/>
			{ items.length > 1 && isGrid( attributes ) && (
				<ResponsiveRangeControl
					label={ __( 'Columns', 'gslider-blocks' ) }
					min={ 1 }
					max={ 6 }
					step={ 1 }
					rangeValue={ attributes.gridColumns }
					onChangeValue={ ( value ) =>
						setAttributes( { gridColumns: value } )
					}
					deviceType={ attributes.deviceType as Device }
					resetFallbackValue=""
					isRangeUnit={ false }
				/>
			) }
			{ items.length > 1 && isGrid( attributes ) && (
				<ToggleControl
					label={ __(
						'Scroll Sideways on Phones',
						'gslider-blocks'
					) }
					help={ __(
						'Where the block is narrower than 520 px, the cases stand in one row, and the edge of the next one shows.',
						'gslider-blocks'
					) }
					checked={ attributes.gridPhoneRow === true }
					onChange={ ( value ) =>
						setAttributes( { gridPhoneRow: value } )
					}
				/>
			) }
			{ items.length > 1 && ! isCarousel( attributes ) && (
				<ResponsiveRangeControl
					label={ __( 'Gap (px)', 'gslider-blocks' ) }
					min={ 0 }
					max={ 120 }
					step={ 1 }
					rangeValue={ attributes.casesGap }
					onChangeValue={ ( value ) =>
						setAttributes( { casesGap: value } )
					}
					deviceType={ attributes.deviceType as Device }
					resetFallbackValue=""
					isRangeUnit={ false }
				/>
			) }
			{ items.length > 1 && isGrid( attributes ) && (
				<ToggleControl
					label={ __( 'Filter by Category', 'gslider-blocks' ) }
					help={ __(
						'Prints a button for each category over the grid, once the cases have two different ones. Type them in the panel "Case".',
						'gslider-blocks'
					) }
					checked={ attributes.showCategoryFilter === true }
					onChange={ ( value ) =>
						setAttributes( { showCategoryFilter: value } )
					}
				/>
			) }
			{ hasCategoryFilter( attributes ) && (
				<div
					role="group"
					aria-label={ __(
						'Label of the First Button',
						'gslider-blocks'
					) }
				>
					<InputControl
						label={ __(
							'Label of the First Button',
							'gslider-blocks'
						) }
						value={ savedText( attributes.categoryAllLabel ) }
						onChangeValue={ ( text?: string ) =>
							setAttributes( {
								categoryAllLabel: storedText( text ?? '' ),
							} )
						}
						helpText={ __(
							'It shows every case. Without a text it is "All".',
							'gslider-blocks'
						) }
					/>
				</div>
			) }
		</PanelBody>
	);
};

export default CasesPanel;
