/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Edit Component
 *
 * Shows the cases of the block, and what adds, moves and removes them.
 */

import { speak } from '@wordpress/a11y';
import { useBlockProps } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { useMergeRefs } from '@wordpress/compose';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import { useDeviceType } from '@Utils/displayType';
import LoadGoogleFont from '@Utils/loadGoogleFont';
import SwitchToBlockSettings from '@Utils/switchToBlockSettings';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import useIconMarkup from '@Carousel/inspector/useIconMarkup';
import { isCarousel, PAGINATION_CLASS } from './carouselSettings';
import { isGrid } from './casesGrid';
import { hasCategoryFilter } from './categories';
import { compareTypeOf, hasLabels } from './compareTypes/features';
import CaseButtons from './components/CaseButtons';
import type { CaseAction } from './components/CaseButtons';
import CaseCarousel from './components/CaseCarousel';
import CaseList from './components/CaseList';
import CategoryFilter from './components/CategoryFilter';
import RowDots from './components/RowDots';
import EditorCase from './components/EditorCase';
import ImageToolbar from './components/ImageToolbar';
import PresetToolbar from './components/PresetToolbar';
import useEditorSlider from './components/useEditorSlider';
import { chosenSides, imagesOf, shownItem } from './filterType';
import Inspector from './inspector';
import {
	addItem,
	completeItem,
	duplicateItem,
	moveItem,
	removeItem,
} from './items';
import shownComparisons from './shownComparisons';
import generateBeforeAfterStyle from './styling';
import useCaseKeys from './useCaseKeys';
import useChangeImage from './useChangeImage';
import useImageSize from './useImageSize';
import useLibraryImages from './useLibraryImages';
import useTabInside from './useTabInside';
import wrapperProps from './wrapperProps';
import type { PointerEvent } from 'react';
import type { ComparisonItem, Device, EditProps } from './types';

/** Editor-only attributes that must not make useBlockIdGenerator issue a new ID. */
const BLOCK_ID_EXCLUDE_KEYS = [ 'deviceType' ];

/** Attributes that hold an icon. */
const ICON_KEYS: 'handleIcon'[] = [ 'handleIcon' ];

/**
 * The images of the inserter preview.
 *
 * @return A comparison of the two sample pictures.
 */
const sampleItem = (): ComparisonItem => {
	const samples = `${
		window.GSliderBlocksData?.pluginUrl ?? ''
	}assets/images/patterns/before-after-1`;
	return completeItem( {
		id: 'sample',
		beforeUrl: `${ samples }-before.svg`,
		afterUrl: `${ samples }-after.svg`,
	} );
};

/**
 * Edit component.
 *
 * @param props               Block props.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.clientId      Block client ID.
 * @param props.isSelected    Whether the block is selected.
 * @return Editor markup.
 */
export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
}: EditProps ) {
	const { blockId, preview, items } = attributes;

	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-before-after',
		isSelected,
		attributes,
		setAttributes,
		excludeKeys: BLOCK_ID_EXCLUDE_KEYS,
	} );

	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	const deviceType = useDeviceType() as Device;
	useEffect( () => {
		setDerivedAttributes( { deviceType } );
	}, [ deviceType, setDerivedAttributes ] );
	useEffect( () => {
		if ( blockId ) {
			setDerivedAttributes( {
				blockStyle: generateBeforeAfterStyle( attributes ),
			} );
		}
	}, [ attributes, blockId, setDerivedAttributes ] );

	LoadGoogleFont(
		attributes.showLabels === false || ! hasLabels( attributes.compareType )
			? ''
			: attributes.labelFontFamily
	);
	LoadGoogleFont( attributes.captionFontFamily );
	LoadGoogleFont( attributes.caseTitleFontFamily );
	LoadGoogleFont( attributes.caseTextFontFamily );
	LoadGoogleFont( attributes.caseDetailsFontFamily );
	LoadGoogleFont( attributes.caseButtonFontFamily );
	LoadGoogleFont(
		hasCategoryFilter( attributes ) ? attributes.filterButtonFontFamily : ''
	);
	// Here and not in the inspector: the canvas draws the icon once the library is
	// loaded.
	useIconMarkup( attributes, setAttributes, ICON_KEYS );

	const shownItems = preview ? [ sampleItem() ] : items;
	const count = Math.max( 1, shownItems.length );
	const isListed = count > 1;
	const blockProps = useBlockProps( wrapperProps( attributes, count ) );
	const wrapperRef = useRef< HTMLDivElement >( null );
	SwitchToBlockSettings( wrapperRef );
	const mergedRef = useMergeRefs( [ blockProps.ref, wrapperRef ] );

	// Which case the inspector and the toolbar are for. Undo can move cases, and
	// take the chosen one away: then its place counts.
	const { keys, keysOf } = useCaseKeys( shownItems );
	const [ chosenCase, setChosenCase ] = useState( { key: '', place: 0 } );
	const chosenPlace = keys.indexOf( chosenCase.key );
	const selectedCase =
		chosenPlace < 0 ? Math.min( chosenCase.place, count - 1 ) : chosenPlace;
	const selectCase = ( place: number, changed = shownItems ) =>
		setChosenCase( { key: keysOf( changed )[ place ] ?? '', place } );

	const isInCarousel = isListed && isCarousel( attributes );
	const swiperRef = useRef< HTMLDivElement >( null );
	useEditorSlider( {
		swiperRef,
		attributes,
		deviceType,
		keys,
		selectedCase,
		onShowCase: selectCase,
	} );

	const imageSize = useImageSize( attributes.imageSize );
	const shownAttributes = { ...attributes, items: shownItems, imageSize };
	const compareType = compareTypeOf( attributes.compareType );
	const media = useLibraryImages(
		shownItems.map( completeItem ),
		attributes.watermarkType === 'image' ? attributes.watermarkImageId : 0
	);
	const comparisons = shownComparisons( shownAttributes, media );
	const printed = comparisons.map( ( { stored } ) => stored );
	const item = shownItem(
		completeItem( shownItems[ selectedCase ] ),
		compareType
	);
	const images = imagesOf( item, compareType, media, imageSize );
	const sides = chosenSides( compareType );
	const shownSides = sides.filter( ( side ) => images[ side ].src );

	const { chooseImage, swapImages, changesFor, showError, storeItems } =
		useChangeImage( { attributes, setAttributes }, selectedCase );

	// What a pressed button leaves to do once its change is drawn: the button is
	// gone, or belongs to another case.
	const afterChange = useRef< {
		index: number;
		target: string;
		message: string;
	} | null >( null );
	useEffect( () => {
		const wrapper = wrapperRef.current;
		if ( ! wrapper || ! afterChange.current ) {
			return;
		}
		const { index, target, message } = afterChange.current;
		afterChange.current = null;
		// The only case is not in a list.
		const row = wrapper.querySelectorAll( '.gslider-before-after-item' )[
			index
		];
		( row ?? wrapper ).querySelector< HTMLElement >( target )?.focus();
		// Not before: a new placeholder has a message too, and the last one counts.
		speak( message );
	}, [ items ] );

	/**
	 * Stores a changed list and tells what has changed.
	 *
	 * @param changed The comparisons.
	 * @param index   Which one is selected now, from 0.
	 * @param target  Selector of the button in it that gets the focus.
	 * @param message What a screen reader says.
	 */
	const changeCases = (
		changed: ComparisonItem[],
		index: number,
		target: string,
		message: string
	) => {
		afterChange.current = { index, target, message };
		storeItems( changed );
		selectCase( index, changed );
	};

	const onCaseButton = ( index: number, action: CaseAction ) => {
		const target = `.is-${ action }`;
		const place = index + 1;
		if ( action === 'duplicate' ) {
			changeCases(
				duplicateItem( items, index ),
				place,
				target,
				sprintf(
					/* translators: 1: the place of a comparison. 2: the place of its copy. */
					__(
						'Case %1$d duplicated. The copy is case %2$d.',
						'gslider-blocks'
					),
					place,
					place + 1
				)
			);
			return;
		}
		if ( action === 'remove' ) {
			changeCases(
				removeItem( items, index ),
				Math.min( index, items.length - 2 ),
				target,
				/* translators: %d: the place that a comparison had. */
				sprintf( __( 'Case %d removed.', 'gslider-blocks' ), place )
			);
			return;
		}
		const to = action === 'up' ? index - 1 : index + 1;
		changeCases(
			moveItem( items, index, to ),
			to,
			target,
			sprintf(
				/* translators: 1: the place that a comparison had. 2: its new place. 3: how many there are. */
				__(
					'Case %1$d moved to place %2$d of %3$d.',
					'gslider-blocks'
				),
				place,
				to + 1,
				items.length
			)
		);
	};

	const onAddCase = () => {
		const changed = addItem( items );
		changeCases(
			changed,
			changed.length - 1,
			'.gslider-before-after-sides button',
			/* translators: %d: the place of a new comparison. */
			sprintf( __( 'Case %d added.', 'gslider-blocks' ), changed.length )
		);
	};

	// A press that selects the block shows its fields only when it is over. Shown
	// before, they move the dot or the arrow away from under the pointer.
	const [ isOnControl, setIsOnControl ] = useState( false );
	const onPointerDownCapture = ( {
		target,
	}: PointerEvent< HTMLElement > ) => {
		const control = ( target as Element ).closest(
			`.${ PAGINATION_CLASS }, .swiper-button-prev, .swiper-button-next, .gslider-post-thumbs`
		);
		if ( isSelected || ! control ) {
			return;
		}
		setIsOnControl( true );
		// The click comes right after.
		const release = () => setTimeout( () => setIsOnControl( false ) );
		[ 'pointerup', 'pointercancel' ].forEach( ( name ) =>
			control.ownerDocument.addEventListener( name, release, {
				once: true,
			} )
		);
	};

	const isActive = isSelected && ! preview && ! isOnControl;
	// A new block starts with its two placeholders and nothing else.
	const hasButtons = isActive && items.length > 0;
	useTabInside( wrapperRef, hasButtons );
	// In a carousel they keep their room: the press that selects the block must
	// not move a dot away under the pointer.
	const hasButtonRow = isInCarousel ? ! preview : hasButtons;
	const addButton = (
		<Button
			variant="secondary"
			className="gslider-before-after-add-case"
			onClick={ onAddCase }
		>
			{ __( 'Add case', 'gslider-blocks' ) }
		</Button>
	);
	const renderCase = ( index: number ) => (
		<>
			<EditorCase
				attributes={ shownAttributes }
				stored={ shownItems[ index ] }
				index={ index }
				caseKey={ keys[ index ] }
				count={ count }
				media={ media }
				deviceType={ deviceType }
				isShown={ printed.includes( shownItems[ index ] ) }
				isActive={ isActive }
				changes={ changesFor( index ) }
				onError={ showError }
				wrapperRef={ wrapperRef }
			/>
			{ hasButtonRow && (
				<CaseButtons
					isHidden={ ! hasButtons }
					place={ index + 1 }
					count={ count }
					isSideways={
						isListed && ( isInCarousel || isGrid( attributes ) )
					}
					onPress={ ( action ) => onCaseButton( index, action ) }
				>
					{ isInCarousel && index === selectedCase && addButton }
				</CaseButtons>
			) }
		</>
	);

	const itemClass = `gslider-before-after-item${
		isInCarousel ? ' swiper-slide' : ''
	}`;
	const shownCases = keys.map( ( key, index ) => (
		// The buttons in it take the keys, it only listens.
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
		<div
			// React moves a case with its element, so that its images are not
			// loaded again.
			key={ key }
			// Swiper gives a slide its role.
			role={ isInCarousel ? undefined : 'presentation' }
			className={
				isActive && index === selectedCase
					? `${ itemClass } is-selected-case`
					: itemClass
			}
			// Not on the press: a field of the sidebar stores its text for the
			// old case as it loses the focus.
			onFocusCapture={ () => selectCase( index ) }
			onClickCapture={ () => selectCase( index ) }
		>
			{ renderCase( index ) }
		</div>
	) );

	return (
		<>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
				selectedCase={ selectedCase }
				onSelectCase={ selectCase }
			/>
			{ ! preview && shownSides.length > 0 && (
				<ImageToolbar
					item={ item }
					sides={ shownSides }
					onSelect={ chooseImage }
					onSwap={ sides.length > 1 ? swapImages : undefined }
				/>
			) }
			{ ! preview && (
				<PresetToolbar
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ attributes.blockStyle && (
				<style>{ attributes.blockStyle }</style>
			) }
			<div
				{ ...blockProps }
				ref={ mergedRef }
				onPointerDownCapture={ onPointerDownCapture }
			>
				{ isInCarousel && (
					<CaseCarousel
						attributes={ attributes }
						swiperRef={ swiperRef }
						items={ shownItems.map( completeItem ) }
						media={ media }
						onSelectCase={ selectCase }
					>
						{ shownCases }
					</CaseCarousel>
				) }
				<CategoryFilter
					attributes={ shownAttributes }
					items={ comparisons.map( ( shown ) => shown.item ) }
				/>
				{ isListed && ! isInCarousel && (
					<CaseList>{ shownCases }</CaseList>
				) }
				<RowDots
					attributes={ attributes }
					count={ comparisons.length }
				/>
				{ ! isListed && renderCase( 0 ) }
				{ /* A carousel has it in the slide: under the slider are the dots. */ }
				{ hasButtons && ! isInCarousel && addButton }
			</div>
		</>
	);
}
