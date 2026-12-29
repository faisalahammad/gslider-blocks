/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Edit Component
 *
 * Shows a placeholder for each missing image, then the comparison of the page.
 */

import { useBlockProps } from '@wordpress/block-editor';
import { useMergeRefs } from '@wordpress/compose';
import { useEffect, useRef } from '@wordpress/element';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import { useDeviceType } from '@Utils/displayType';
import LoadGoogleFont from '@Utils/loadGoogleFont';
import SwitchToBlockSettings from '@Utils/switchToBlockSettings';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import useIconMarkup from '@Carousel/inspector/useIconMarkup';
import { contentLayout } from './caseLayout';
import { canMove } from './compareTypes';
import { compareTypeOf, hasLabels } from './compareTypes/features';
import Case from './components/Case';
import caseFields from './components/caseFields';
import ImagePlaceholders from './components/ImagePlaceholders';
import ImageToolbar from './components/ImageToolbar';
import { isFocusLost } from './focus';
import { chosenSides, imagesOf, shownItem } from './filterType';
import Inspector from './inspector';
import { completeItem } from './items';
import startPositions from './startPosition';
import generateBeforeAfterStyle from './styling';
import useChangeImage from './useChangeImage';
import useFollowComparison from './useFollowComparison';
import useImageSize from './useImageSize';
import useLibraryImages from './useLibraryImages';
import useTryDivider from './useTryDivider';
import verticalClasses from './verticalClasses';
import wrapperProps from './wrapperProps';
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
	// Here and not in the inspector: the canvas draws the icon once the library is
	// loaded.
	useIconMarkup( attributes, setAttributes, ICON_KEYS );

	const blockProps = useBlockProps( wrapperProps( attributes ) );
	const wrapperRef = useRef< HTMLDivElement >( null );
	SwitchToBlockSettings( wrapperRef );
	const mergedRef = useMergeRefs( [ blockProps.ref, wrapperRef ] );

	const shownItems = preview ? [ sampleItem() ] : items;
	const compareType = compareTypeOf( attributes.compareType );
	const item = shownItem( completeItem( shownItems[ 0 ] ), compareType );
	const media = useLibraryImages(
		item,
		attributes.watermarkType === 'image' ? attributes.watermarkImageId : 0
	);
	const imageSize = useImageSize( attributes.imageSize );
	const images = imagesOf( item, compareType, media, imageSize );
	const sides = chosenSides( compareType );
	const shownSides = sides.filter( ( side ) => images[ side ].src );

	const { chooseImage, chooseAddress, storeText, swapImages, showError } =
		useChangeImage( { attributes, setAttributes } );
	// The placeholder that had the focus is gone after a choice.
	const shownCount = shownSides.length;
	const isComplete = shownCount === sides.length;
	const lastShownCount = useRef( shownCount );
	useEffect( () => {
		const wrapper = wrapperRef.current;
		if (
			shownCount > lastShownCount.current &&
			isSelected &&
			wrapper &&
			isFocusLost( wrapper )
		) {
			wrapper.focus();
		}
		lastShownCount.current = shownCount;
	}, [ shownCount, isSelected ] );

	useTryDivider(
		wrapperRef,
		isSelected && isComplete && canMove( compareType ),
		[
			compareType,
			attributes.switchMode,
			deviceType,
			...Object.values( startPositions( attributes.startPosition ) ),
			...verticalClasses( attributes.orientation ),
			// The picture is drawn anew in its stage, and back.
			contentLayout( attributes ) === 'hero',
		].join()
	);
	useFollowComparison( wrapperRef, isComplete, compareType );

	return (
		<>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			{ ! preview && shownCount > 0 && (
				<ImageToolbar
					item={ item }
					sides={ shownSides }
					onSelect={ chooseImage }
					onSwap={ sides.length > 1 ? swapImages : undefined }
				/>
			) }
			{ attributes.blockStyle && (
				<style>{ attributes.blockStyle }</style>
			) }
			<div { ...blockProps } ref={ mergedRef }>
				{ isComplete ? (
					<Case
						attributes={ {
							...attributes,
							items: shownItems,
							imageSize,
						} }
						media={ media }
						fields={
							isSelected && ! preview
								? caseFields(
										item,
										attributes.caseTitleTag,
										storeText
								  )
								: {}
						}
					/>
				) : (
					<ImagePlaceholders
						sides={ sides }
						images={ images }
						onSelect={ chooseImage }
						onSelectAddress={ chooseAddress }
						onError={ showError }
					/>
				) }
			</div>
		</>
	);
}
