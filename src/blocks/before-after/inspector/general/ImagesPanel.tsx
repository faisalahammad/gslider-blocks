/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';
import ImageControl from '@Components/image-control';
import InputControl from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { toAllDevices } from '@Carousel/inspector/deviceIndependent';
import savedText from '@Carousel/savedText';
import AddressField from '../../components/AddressField';
import { usesFeature } from '../../compareTypes/features';
import { chosenSides } from '../../filterType';
import { isFocusLost } from '../../focus';
import SelectedCase from '../../components/SelectedCase';
import useChangeImage from '../../useChangeImage';
import { completeItem } from '../../items';
import { typedHtml } from '../../typedText';
import type { Device, PanelProps, ImageSide } from '../../types';
import VideoPickers from './VideoPickers';

/**
 * General tab: the images of the comparison, each with its address,
 * alt text, credit and focus point, and the caption of the comparison.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.selectedCase  Which case the fields are for, from 0.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ImagesPanel = ( {
	attributes,
	setAttributes,
	selectedCase = 0,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const { items } = attributes;
	const item = items[ selectedCase ];
	const sides = chosenSides( attributes.compareType );
	const {
		chooseImage,
		chooseAddress,
		storeImage,
		storeAlt,
		storeFocus,
		storeText,
		storeVideo,
	} = useChangeImage( { attributes, setAttributes }, selectedCase );
	const beforeUrl = savedText( item?.beforeUrl ?? '' );
	const middleUrl = savedText( item?.middleUrl ?? '' );
	const afterUrl = savedText( item?.afterUrl ?? '' );
	// The control has a value for each device, and a focus is one for all.
	const deviceType = attributes.deviceType as Device;
	const { beforeFocus, middleFocus, afterFocus } = completeItem( item );
	const altHelp = __(
		'Describes the image to people who cannot see it. Empty uses the text of the media library.',
		'gslider-blocks'
	);
	const creditHelp = __(
		'Who made the image, or where it is from. Shows under the picture.',
		'gslider-blocks'
	);
	const captionHelp = __(
		'Shows under the picture. Can hold HTML for links, bold and italic text.',
		'gslider-blocks'
	);
	// The control tells the address first and the ID last, one by one. The item
	// is written once, with the ID: a second write would undo the first.
	const chosenUrl = useRef< string | null >( null );
	const keepUrl = ( url: string | null ) => {
		chosenUrl.current = url;
	};
	const panelRef = useRef< HTMLDivElement >( null );
	const changedSide = useRef< ImageSide | null >( null );

	const change = ( side: ImageSide, id?: number | null ) => {
		const url = chosenUrl.current;
		if ( ! url ) {
			storeImage( side, null, null );
			changedSide.current = side;
			return;
		}
		// Not in the library: it has nothing but its address.
		if ( ! id ) {
			changedSide.current = chooseAddress( side, url ) ? side : null;
			return;
		}
		// The control does not tell the type of the file, the library does.
		const file = window.wp.media?.attachment( id );
		const isChanged = chooseImage( side, {
			id,
			url,
			type: file?.get( 'type' ),
			mime: file?.get( 'mime' ),
		} );
		changedSide.current = isChanged ? side : null;
	};

	// The control shows other buttons after a change. The one that had the
	// focus can be gone.
	useEffect( () => {
		const panel = panelRef.current;
		const side = changedSide.current;
		changedSide.current = null;
		if ( side && panel && isFocusLost( panel ) ) {
			panel
				.querySelectorAll( '.gslider-image-control-wrapper' )
				[ sides.indexOf( side ) ]?.querySelector< HTMLElement >(
					'button:not(.gslider-image-delete)'
				)
				?.focus();
		}
		// Another type has other pickers, but no image was changed then.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ items ] );

	return (
		<PanelBody
			ref={ panelRef }
			title={ __( 'Images', 'gslider-blocks' ) }
			opened={ openPanel === 'images' }
			onToggle={ () => onTogglePanel( 'images' ) }
		>
			<SelectedCase index={ selectedCase } count={ items.length } />
			{ sides.includes( 'before' ) ? (
				<>
					<ImageControl
						label={ __( 'Before image', 'gslider-blocks' ) }
						imageUrl={ beforeUrl }
						setImageUrl={ keepUrl }
						// The page reads the text of the media library itself.
						setImageAlt={ () => {} }
						imageID={ item?.beforeId }
						setImageID={ ( id ) => change( 'before', id ) }
						isImageSize={ false }
					/>
					<AddressField
						label={ __( 'Before Image URL', 'gslider-blocks' ) }
						value={ beforeUrl }
						onCommit={ ( address ) =>
							chooseAddress( 'before', address )
						}
					/>
					{ /* The control prints its label as plain text, so the group has the name. */ }
					{ ( beforeUrl || !! item?.beforeId ) && (
						<>
							<div
								role="group"
								aria-label={ __(
									'Before Alt Text',
									'gslider-blocks'
								) }
							>
								<InputControl
									label={ __(
										'Before Alt Text',
										'gslider-blocks'
									) }
									value={ savedText( item?.beforeAlt ?? '' ) }
									onChangeValue={ ( alt?: string ) =>
										storeAlt( 'before', alt ?? '' )
									}
									helpText={ altHelp }
								/>
							</div>
							<div
								role="group"
								aria-label={ __(
									'Before Credit',
									'gslider-blocks'
								) }
							>
								<InputControl
									label={ __(
										'Before Credit',
										'gslider-blocks'
									) }
									value={ savedText(
										item?.beforeCredit ?? ''
									) }
									onChangeValue={ ( text?: string ) =>
										storeText( 'beforeCredit', text ?? '' )
									}
									helpText={ creditHelp }
								/>
							</div>
							<ResponsiveRangeControl
								label={ __(
									'Before Focus X',
									'gslider-blocks'
								) }
								min={ 0 }
								max={ 100 }
								step={ 1 }
								rangeValue={ toAllDevices( beforeFocus.x ) }
								onChangeValue={ ( value ) =>
									storeFocus(
										'before',
										{
											...beforeFocus,
											x: Number( value[ deviceType ] ),
										},
										'X'
									)
								}
								deviceType={ deviceType }
								resetFallbackValue="50"
								isRangeUnit={ false }
							/>
							<ResponsiveRangeControl
								label={ __(
									'Before Focus Y',
									'gslider-blocks'
								) }
								min={ 0 }
								max={ 100 }
								step={ 1 }
								rangeValue={ toAllDevices( beforeFocus.y ) }
								onChangeValue={ ( value ) =>
									storeFocus(
										'before',
										{
											...beforeFocus,
											y: Number( value[ deviceType ] ),
										},
										'Y'
									)
								}
								deviceType={ deviceType }
								resetFallbackValue="50"
								isRangeUnit={ false }
							/>
						</>
					) }
				</>
			) : (
				<p className="components-base-control__help">
					{ __(
						'The before side is made from the after image.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ sides.includes( 'middle' ) && (
				<>
					<ImageControl
						label={ __( 'Middle image', 'gslider-blocks' ) }
						imageUrl={ middleUrl }
						setImageUrl={ keepUrl }
						setImageAlt={ () => {} }
						imageID={ item?.middleId }
						setImageID={ ( id ) => change( 'middle', id ) }
						isImageSize={ false }
					/>
					<AddressField
						label={ __( 'Middle Image URL', 'gslider-blocks' ) }
						value={ middleUrl }
						onCommit={ ( address ) =>
							chooseAddress( 'middle', address )
						}
					/>
					{ ( middleUrl || !! item?.middleId ) && (
						<>
							<div
								role="group"
								aria-label={ __(
									'Middle Alt Text',
									'gslider-blocks'
								) }
							>
								<InputControl
									label={ __(
										'Middle Alt Text',
										'gslider-blocks'
									) }
									value={ savedText( item?.middleAlt ?? '' ) }
									onChangeValue={ ( alt?: string ) =>
										storeAlt( 'middle', alt ?? '' )
									}
									helpText={ altHelp }
								/>
							</div>
							<div
								role="group"
								aria-label={ __(
									'Middle Credit',
									'gslider-blocks'
								) }
							>
								<InputControl
									label={ __(
										'Middle Credit',
										'gslider-blocks'
									) }
									value={ savedText(
										item?.middleCredit ?? ''
									) }
									onChangeValue={ ( text?: string ) =>
										storeText( 'middleCredit', text ?? '' )
									}
									helpText={ creditHelp }
								/>
							</div>
							<ResponsiveRangeControl
								label={ __(
									'Middle Focus X',
									'gslider-blocks'
								) }
								min={ 0 }
								max={ 100 }
								step={ 1 }
								rangeValue={ toAllDevices( middleFocus.x ) }
								onChangeValue={ ( value ) =>
									storeFocus(
										'middle',
										{
											...middleFocus,
											x: Number( value[ deviceType ] ),
										},
										'X'
									)
								}
								deviceType={ deviceType }
								resetFallbackValue="50"
								isRangeUnit={ false }
							/>
							<ResponsiveRangeControl
								label={ __(
									'Middle Focus Y',
									'gslider-blocks'
								) }
								min={ 0 }
								max={ 100 }
								step={ 1 }
								rangeValue={ toAllDevices( middleFocus.y ) }
								onChangeValue={ ( value ) =>
									storeFocus(
										'middle',
										{
											...middleFocus,
											y: Number( value[ deviceType ] ),
										},
										'Y'
									)
								}
								deviceType={ deviceType }
								resetFallbackValue="50"
								isRangeUnit={ false }
							/>
						</>
					) }
				</>
			) }
			<ImageControl
				label={ __( 'After image', 'gslider-blocks' ) }
				imageUrl={ afterUrl }
				setImageUrl={ keepUrl }
				setImageAlt={ () => {} }
				imageID={ item?.afterId }
				setImageID={ ( id ) => change( 'after', id ) }
				isImageSize={ false }
			/>
			<AddressField
				label={ __( 'After Image URL', 'gslider-blocks' ) }
				value={ afterUrl }
				onCommit={ ( address ) => chooseAddress( 'after', address ) }
			/>
			{ ( afterUrl || !! item?.afterId ) && (
				<>
					<div
						role="group"
						aria-label={ __( 'After Alt Text', 'gslider-blocks' ) }
					>
						<InputControl
							label={ __( 'After Alt Text', 'gslider-blocks' ) }
							value={ savedText( item?.afterAlt ?? '' ) }
							onChangeValue={ ( alt?: string ) =>
								storeAlt( 'after', alt ?? '' )
							}
							helpText={ altHelp }
						/>
					</div>
					<div
						role="group"
						aria-label={ __( 'After Credit', 'gslider-blocks' ) }
					>
						<InputControl
							label={ __( 'After Credit', 'gslider-blocks' ) }
							value={ savedText( item?.afterCredit ?? '' ) }
							onChangeValue={ ( text?: string ) =>
								storeText( 'afterCredit', text ?? '' )
							}
							helpText={ creditHelp }
						/>
					</div>
					<ResponsiveRangeControl
						label={ __( 'After Focus X', 'gslider-blocks' ) }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						rangeValue={ toAllDevices( afterFocus.x ) }
						onChangeValue={ ( value ) =>
							storeFocus(
								'after',
								{
									...afterFocus,
									x: Number( value[ deviceType ] ),
								},
								'X'
							)
						}
						deviceType={ deviceType }
						resetFallbackValue="50"
						isRangeUnit={ false }
					/>
					<ResponsiveRangeControl
						label={ __( 'After Focus Y', 'gslider-blocks' ) }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						rangeValue={ toAllDevices( afterFocus.y ) }
						onChangeValue={ ( value ) =>
							storeFocus(
								'after',
								{
									...afterFocus,
									y: Number( value[ deviceType ] ),
								},
								'Y'
							)
						}
						deviceType={ deviceType }
						resetFallbackValue="50"
						isRangeUnit={ false }
					/>
				</>
			) }
			{ usesFeature( attributes.compareType, 'video' ) && (
				<VideoPickers
					item={ item }
					onChange={ storeVideo }
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ item && (
				<div
					role="group"
					aria-label={ __( 'Caption', 'gslider-blocks' ) }
				>
					<InputControl
						label={ __( 'Caption', 'gslider-blocks' ) }
						value={ typedHtml( item.captionHtml ?? '' ) }
						onChangeValue={ ( text?: string ) =>
							storeText( 'captionHtml', text ?? '' )
						}
						helpText={ captionHelp }
					/>
				</div>
			) }
		</PanelBody>
	);
};

export default ImagesPanel;
