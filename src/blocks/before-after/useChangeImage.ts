/* eslint-disable import/no-unresolved */
import { store as blockEditorStore } from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { useDispatch, useRegistry } from '@wordpress/data';
import { useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import isImageFile from '@Carousel/isImageFile';
import savedText from '@Carousel/savedText';
import { cleanAddress } from './imageOf';
import {
	changeDetails,
	setAlt,
	setCategories,
	setFocus,
	setImage,
	setSwitch,
	setText,
	setVideo,
	swapItem,
} from './items';
import { storedText } from './typedText';
import type { SwitchKey, TextKey } from './items';
import type {
	ComparisonItem,
	Detail,
	Focus,
	ImageSide,
	InspectorProps,
	Side,
} from './types';

interface NoticeActions {
	createErrorNotice: ( text: string, options: { type: string } ) => void;
}

/**
 * The one way a control changes an image or a text, in the canvas and in the inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param selected            Which comparison the controls are for, from 0.
 * @return `storeImage()` sets an address with its attachment, or removes the
 *         image without one. `chooseImage()` takes a file of the editor and
 *         `chooseAddress()` a typed address; both tell whether the block changed.
 *         `storeAlt()` describes an image, `storeFocus()` keeps a part of it in
 *         view, `storeText()` sets a text, `swapImages()` exchanges the two and
 *         `showError()` shows a notice. `storeSwitch()` is for the link of the
 *         button; `storeDetail()`, `addDetail()` and `removeDetail()` are for
 *         the rows of the details, and `storeVideo()` for the
 *         video file of a side. `changesFor()` gives all of these for
 *         another comparison, and `storeItems()` stores a changed list.
 */
const useChangeImage = (
	{ attributes, setAttributes }: InspectorProps,
	selected = 0
) => {
	const { createErrorNotice } = useDispatch(
		'core/notices'
	) as unknown as NoticeActions;
	const registry = useRegistry();
	const {
		__unstableMarkLastChangeAsPersistent,
		__unstableMarkNextChangeAsNotPersistent,
	} = useDispatch( blockEditorStore );
	// An upload can end long after another image was chosen.
	const items = useRef( attributes.items );
	items.current = attributes.items;

	const showError = ( error: string | Error ) =>
		createErrorNotice( typeof error === 'string' ? error : error.message, {
			type: 'snackbar',
		} );

	/** The field that changed last: its letters, or the way of its handle, are one undo step. */
	const lastField = useRef< string | null >( null );
	// The canvas and the panel both use this hook. A change by the other one ends
	// the typing.
	const written = useRef< ComparisonItem[] | null >( null );

	const write = (
		changed: ComparisonItem[],
		field: string | null = null
	) => {
		if ( changed === items.current ) {
			return;
		}
		const isTyping =
			field !== null &&
			field === lastField.current &&
			items.current === written.current;
		lastField.current = field;
		written.current = changed;
		// A second image can come before the block is drawn again.
		items.current = changed;
		registry.batch( () => {
			if ( isTyping ) {
				__unstableMarkNextChangeAsNotPersistent();
				setAttributes( { items: changed } );
				return;
			}
			setAttributes( { items: changed } );
			// The editor would put one choice right after another into one undo step.
			__unstableMarkLastChangeAsPersistent();
		} );
	};

	/**
	 * What the controls of one comparison do.
	 *
	 * @param index Its place when the control was drawn, from 0.
	 */
	const changesFor = ( index: number ) => {
		const caseId = items.current[ index ]?.id;
		/** An upload can end after the comparison moved. -1 when it is gone. */
		const placeNow = () =>
			! caseId || items.current[ index ]?.id === caseId
				? index
				: items.current.findIndex( ( item ) => item?.id === caseId );
		const change = (
			next: ( all: ComparisonItem[], at: number ) => ComparisonItem[],
			field: string | null = null
		) => {
			const at = placeNow();
			if ( at in items.current || ( ! at && ! items.current.length ) ) {
				write(
					next( items.current, at ),
					field && `${ at }${ field }`
				);
			}
		};

		const storeImage = (
			side: ImageSide,
			url: string | null,
			id: number | null
		) => change( ( all, at ) => setImage( all, side, url, id, at ) );

		return {
			storeImage,
			storeAlt: ( side: ImageSide, alt: string ) =>
				change(
					( all, at ) => setAlt( all, side, alt, at ),
					`${ side }Alt`
				),
			storeFocus: ( side: ImageSide, focus: Focus, field: 'X' | 'Y' ) =>
				change(
					( all, at ) => setFocus( all, side, focus, at ),
					`${ side }Focus${ field }`
				),
			storeText: ( key: TextKey, text: string ) =>
				change( ( all, at ) => setText( all, key, text, at ), key ),
			storeCategories: ( names: string[] ) =>
				change(
					( all, at ) => setCategories( all, names, at ),
					'categories'
				),
			storeSwitch: ( key: SwitchKey, isOn: boolean ) =>
				change( ( all, at ) => setSwitch( all, key, isOn, at ) ),
			storeDetail: ( row: number, key: keyof Detail, text: string ) =>
				change(
					( all, at ) =>
						changeDetails(
							all,
							( details ) =>
								details.map( ( detail, place ) =>
									place === row
										? {
												...detail,
												[ key ]: storedText( text ),
										  }
										: detail
								),
							at
						),
					`detail${ row }${ key }`
				),
			addDetail: () =>
				change( ( all, at ) =>
					changeDetails(
						all,
						( details ) => [ ...details, { label: '', value: '' } ],
						at
					)
				),
			removeDetail: ( row: number ) =>
				change( ( all, at ) =>
					changeDetails(
						all,
						( details ) =>
							details.filter(
								( detail, place ) => place !== row
							),
						at
					)
				),
			storeVideo: ( side: Side, url: string ) =>
				change( ( all, at ) => setVideo( all, side, url, at ) ),
			swapImages: () =>
				change( ( all, at ) =>
					all.map( ( item, place ) =>
						place === at ? swapItem( item ) : item
					)
				),
			chooseAddress: ( side: ImageSide, typed: string ) => {
				// A copied address often has a space at its end.
				const wanted = typed.trim();
				const address = cleanAddress( wanted );
				if ( wanted && ! address ) {
					showError(
						__(
							'This address cannot be used for an image. Use one that starts with https://.',
							'gslider-blocks'
						)
					);
					return false;
				}
				const stored =
					items.current[ placeNow() ]?.[ `${ side }Url` ] ?? '';
				const asShown = ( url: string ) =>
					savedText( cleanAddress( url ) );
				// The same address keeps the image of the library.
				if (
					wanted ? asShown( wanted ) === asShown( stored ) : ! stored
				) {
					return false;
				}
				storeImage( side, address, null );
				return true;
			},
			chooseImage: ( side: ImageSide, media?: Media ) => {
				// While a file is on its way, the editor hands it over without an ID.
				if ( ! media?.id ) {
					return false;
				}
				if ( ! isImageFile( media ) ) {
					showError(
						__(
							'This file is not an image. Choose an image file.',
							'gslider-blocks'
						)
					);
					return false;
				}
				storeImage( side, media.url, media.id );
				return true;
			},
		};
	};

	return {
		...changesFor( selected ),
		changesFor,
		showError,
		storeItems: ( changed: ComparisonItem[] ) => write( changed ),
	};
};

export default useChangeImage;
