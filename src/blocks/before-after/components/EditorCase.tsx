import { useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { RefObject } from 'react';
import { contentLayout } from '../caseLayout';
import { isCarousel } from '../carouselSettings';
import { caseName } from '../caseName';
import { canMove } from '../compareTypes';
import { compareTypeOf } from '../compareTypes/features';
import { chosenSides, imagesOf, shownItem } from '../filterType';
import { isFocusLost } from '../focus';
import type { LibraryImages } from '../imageOf';
import { completeItem } from '../items';
import startPositions from '../startPosition';
import type useChangeImage from '../useChangeImage';
import useFollowComparison from '../useFollowComparison';
import useTryDivider from '../useTryDivider';
import verticalClasses from '../verticalClasses';
import type { BeforeAfterAttributes, ComparisonItem, Device } from '../types';
import { canShowContent } from '../withoutHidden';
import Case from './Case';
import caseFields from './caseFields';
import ImagePlaceholders from './ImagePlaceholders';

type Changes = ReturnType< typeof useChangeImage >;

interface EditorCaseProps {
	attributes: BeforeAfterAttributes;
	/** The stored comparison. A new block has none. */
	stored?: ComparisonItem;
	index: number;
	/** What the editor knows it by, wherever it is. */
	caseKey: string;
	count: number;
	media: LibraryImages;
	deviceType: Device;
	/** Whether the page prints it. */
	isShown: boolean;
	/** Whether the block is selected, and not a preview. */
	isActive: boolean;
	/** Whether a title and a text that are empty have their fields. */
	hasEmptyFields: boolean;
	changes: Pick<
		ReturnType< Changes[ 'changesFor' ] >,
		'chooseImage' | 'chooseAddress' | 'storeText'
	>;
	onError: Changes[ 'showError' ];
	wrapperRef: RefObject< HTMLElement >;
}

/**
 * One case on the canvas: a placeholder for each missing image, then the
 * comparison of the page.
 *
 * @param props                Component properties.
 * @param props.attributes     Block attributes, with an image size that exists.
 * @param props.stored         The stored comparison.
 * @param props.index          Its place, from 0.
 * @param props.caseKey        What the editor knows it by.
 * @param props.count          How many cases there are.
 * @param props.media          What the media library knows about the images.
 * @param props.deviceType     The previewed device.
 * @param props.isShown        Whether the page prints it.
 * @param props.isActive       Whether the author can use it.
 * @param props.hasEmptyFields Whether an empty title and text have fields.
 * @param props.changes        How its images and texts change.
 * @param props.onError        Gets the message of a failed upload.
 * @param props.wrapperRef     Wrapper of the block.
 * @return The case.
 */
const EditorCase = ( {
	attributes,
	stored,
	index,
	caseKey,
	count,
	media,
	deviceType,
	isShown,
	isActive,
	hasEmptyFields,
	changes,
	onError,
	wrapperRef,
}: EditorCaseProps ) => {
	const caseRef = useRef< HTMLDivElement >( null );
	const isListed = count > 1;
	// The scripts keep their state on the same element as on the page.
	const comparisonRef = isListed ? caseRef : wrapperRef;

	const compareType = compareTypeOf( attributes.compareType );
	const item = shownItem( completeItem( stored ), compareType );
	const name = isListed ? caseName( item, index + 1, count ) : undefined;
	const images = imagesOf( item, compareType, media, attributes.imageSize );
	const sides = chosenSides( compareType );
	const shownCount = sides.filter( ( side ) => images[ side ].src ).length;
	const isComplete = shownCount === sides.length;

	// The placeholder that had the focus is gone after a choice. One of several
	// cases keeps the focus: from the block, the Delete key would take them all.
	const lastShownCount = useRef( shownCount );
	useEffect( () => {
		const wrapper = wrapperRef.current;
		if (
			shownCount > lastShownCount.current &&
			isActive &&
			wrapper &&
			isFocusLost( wrapper )
		) {
			const row = caseRef.current?.closest(
				'.gslider-before-after-item'
			);
			const next =
				row?.querySelector< HTMLElement >(
					'.gslider-before-after-sides button'
				) ??
				row?.querySelector< HTMLElement >(
					'input, button, [contenteditable="true"]'
				);
			( next ?? wrapper ).focus();
		}
		lastShownCount.current = shownCount;
	}, [ shownCount, isActive, wrapperRef ] );

	useTryDivider(
		comparisonRef,
		isActive && isComplete && canMove( compareType ),
		[
			compareType,
			attributes.switchMode,
			deviceType,
			...Object.values( startPositions( attributes.startPosition ) ),
			...verticalClasses( attributes.orientation ),
			// The picture is drawn anew in its stage, and back.
			contentLayout( attributes ) === 'hero' &&
				canShowContent( attributes, true ),
		].join()
	);
	useFollowComparison( comparisonRef, isComplete, compareType );

	if ( isComplete ) {
		const { title, text } = caseFields(
			item,
			attributes.caseTitleTag,
			changes.storeText,
			caseKey,
			name
		);
		return (
			<Case
				attributes={ {
					...attributes,
					items: stored ? [ stored ] : [],
				} }
				media={ media }
				fields={
					isActive
						? {
								title:
									attributes.showTitle !== false &&
									( hasEmptyFields || item.title )
										? title
										: undefined,
								text:
									attributes.showText !== false &&
									( hasEmptyFields || item.textHtml )
										? text
										: undefined,
						  }
						: {}
				}
				caseName={ name }
				place={ isListed ? [ index + 1, count ] : undefined }
				caseRef={ caseRef }
			/>
		);
	}

	const placeholders = (
		<ImagePlaceholders
			sides={ sides }
			images={ images }
			onSelect={ changes.chooseImage }
			onSelectAddress={ changes.chooseAddress }
			onError={ onError }
		/>
	);
	return isListed ? (
		<div
			ref={ caseRef }
			className="gslider-before-after-case"
			role={ isCarousel( attributes ) ? undefined : 'listitem' }
		>
			{ ! isShown && (
				<p className="gslider-before-after-not-shown">
					{ __(
						'This case does not show on the page until it has all its images.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ placeholders }
		</div>
	) : (
		placeholders
	);
};

export default EditorCase;
