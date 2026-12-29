/* eslint-disable import/no-unresolved */
import { Button, PanelBody, ToggleControl } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import HtmlTagControl from '@Components/html-tag-control';
import InputControl from '@Components/input-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import UrlControl from '@Components/url-control';
import { HTML_TAGS } from '@Constants';
import savedText from '@Carousel/savedText';
import { typedCategories } from '../../categories';
import {
	contentLayout,
	heroOverlay,
	heroPosition,
	titleTag,
} from '../../caseLayout';
import { usesFeature } from '../../compareTypes/features';
import { completeItem } from '../../items';
import SelectedCase from '../../components/SelectedCase';
import useChangeImage from '../../useChangeImage';
import type { Device, PanelProps } from '../../types';

/**
 * General tab: the content of the comparison. Its title and its text are typed
 * on the canvas.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.selectedCase  Which case the fields are for, from 0.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CasePanel = ( {
	attributes,
	setAttributes,
	selectedCase = 0,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const { items, caseTitleTag, splitVerticalAlign } = attributes;
	const layout = contentLayout( attributes );
	const hasHero = usesFeature( attributes.compareType, 'hero' );
	const deviceType = attributes.deviceType as Device;
	const item = completeItem( items[ selectedCase ] );
	const {
		storeText,
		storeSwitch,
		storeCategories,
		storeDetail,
		addDetail,
		removeDetail,
	} = useChangeImage( { attributes, setAttributes }, selectedCase );

	// A new row gets the focus. The button that removes a row goes with it.
	const rowsRef = useRef< HTMLDivElement >( null );
	const nextFocus = useRef< 'row' | 'add' | null >( null );
	const rows = item.details.length;
	useEffect( () => {
		const wanted = nextFocus.current;
		nextFocus.current = null;
		if ( wanted === 'row' ) {
			[
				...( rowsRef.current?.querySelectorAll< HTMLElement >(
					'.gslider-before-after-detail'
				) ?? [] ),
			]
				.pop()
				?.querySelector( 'input' )
				?.focus();
		} else if ( wanted === 'add' ) {
			rowsRef.current
				?.querySelector< HTMLElement >(
					'.gslider-before-after-add-detail'
				)
				?.focus();
		}
	}, [ rows ] );

	/* The controls print their label as plain text, so a group has the name. */
	return (
		<PanelBody
			title={ __( 'Case', 'gslider-blocks' ) }
			opened={ openPanel === 'case' }
			onToggle={ () => onTogglePanel( 'case' ) }
		>
			<SwitcherControl
				label={ __( 'Layout', 'gslider-blocks' ) }
				options={ [
					{
						label: __( 'Plain', 'gslider-blocks' ),
						value: 'plain',
					},
					{ label: __( 'Card', 'gslider-blocks' ), value: 'card' },
					{ label: __( 'Split', 'gslider-blocks' ), value: 'split' },
					...( hasHero
						? [
								{
									label: __( 'Hero', 'gslider-blocks' ),
									value: 'hero',
								},
						  ]
						: [] ),
				] }
				value={ layout }
				onChange={ ( value: string ) =>
					setAttributes( { contentLayout: value } )
				}
				help={
					hasHero
						? __(
								'Card puts a background around the comparison and its content. Split puts them beside each other where there is room. Hero puts the title, the text and the button over the picture, below 600 px over its whole width; the details do not show.',
								'gslider-blocks'
						  )
						: __(
								'Card puts a background around the comparison and its content. Split puts them beside each other where there is room.',
								'gslider-blocks'
						  )
				}
			/>
			{ layout === 'hero' && (
				<>
					<SelectControls
						label={ __( 'Content Position', 'gslider-blocks' ) }
						value={ heroPosition( attributes.heroContentPosition ) }
						options={ [
							{
								label: __( 'Bottom Start', 'gslider-blocks' ),
								value: 'bottom-start',
							},
							{
								label: __( 'Bottom End', 'gslider-blocks' ),
								value: 'bottom-end',
							},
							{
								label: __( 'Top Start', 'gslider-blocks' ),
								value: 'top-start',
							},
							{
								label: __( 'Top End', 'gslider-blocks' ),
								value: 'top-end',
							},
						] }
						onChange={ ( value: string ) =>
							setAttributes( { heroContentPosition: value } )
						}
					/>
					<ResponsiveRangeControl
						label={ __( 'Content Width (%)', 'gslider-blocks' ) }
						min={ 20 }
						max={ 100 }
						step={ 1 }
						rangeValue={ attributes.heroContentWidth }
						onChangeValue={ ( value ) =>
							setAttributes( { heroContentWidth: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue=""
						isRangeUnit={ false }
					/>
					<SwitcherControl
						label={ __( 'Overlay', 'gslider-blocks' ) }
						options={ [
							{
								label: __( 'Gradient', 'gslider-blocks' ),
								value: 'gradient',
							},
							{
								label: __( 'Panel', 'gslider-blocks' ),
								value: 'panel',
							},
							{
								label: __( 'None', 'gslider-blocks' ),
								value: 'none',
							},
						] }
						value={ heroOverlay( attributes.heroOverlay ) }
						onChange={ ( value: string ) =>
							setAttributes( { heroOverlay: value } )
						}
						help={
							heroOverlay( attributes.heroOverlay ) === 'none'
								? __(
										'The text is white. Check that it can be read on both images.',
										'gslider-blocks'
								  )
								: undefined
						}
					/>
					{ heroOverlay( attributes.heroOverlay ) !== 'none' && (
						<ColorControl
							label={ __( 'Overlay Color', 'gslider-blocks' ) }
							color={ attributes.heroOverlayColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									heroOverlayColor: value ?? '',
								} )
							}
							defaultColor=""
						/>
					) }
					<ResponsiveSpacingControl
						label={ __( 'Content Padding', 'gslider-blocks' ) }
						deviceType={ deviceType }
						units={ attributes.heroContentPaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { heroContentPaddingUnits: value } )
						}
						desktopSpacing={ attributes.heroContentPaddingDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								heroContentPaddingDesktop: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								heroContentPaddingDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.heroContentPaddingTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { heroContentPaddingTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								heroContentPaddingTabletCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.heroContentPaddingMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { heroContentPaddingMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								heroContentPaddingMobileCssStyle: value,
							} )
						}
						isLinked={ attributes.heroContentPaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { heroContentPaddingLink: value } )
						}
					/>
				</>
			) }
			{ layout === 'split' && (
				<>
					<ToggleControl
						label={ __( 'Content First', 'gslider-blocks' ) }
						checked={ attributes.splitReverse === true }
						onChange={ ( value ) =>
							setAttributes( { splitReverse: value } )
						}
					/>
					<ResponsiveRangeControl
						label={ __( 'Comparison Width (%)', 'gslider-blocks' ) }
						min={ 30 }
						max={ 70 }
						step={ 1 }
						rangeValue={ attributes.splitMediaWidth }
						onChangeValue={ ( value ) =>
							setAttributes( { splitMediaWidth: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue=""
						isRangeUnit={ false }
					/>
					<ResponsiveRangeControl
						label={ __( 'Gap (px)', 'gslider-blocks' ) }
						min={ 0 }
						max={ 120 }
						step={ 1 }
						rangeValue={ attributes.splitGap }
						onChangeValue={ ( value ) =>
							setAttributes( { splitGap: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue=""
						isRangeUnit={ false }
					/>
					<SwitcherControl
						label={ __( 'Vertical Alignment', 'gslider-blocks' ) }
						options={ [
							{
								label: __( 'Top', 'gslider-blocks' ),
								value: 'top',
							},
							{
								label: __( 'Center', 'gslider-blocks' ),
								value: 'center',
							},
							{
								label: __( 'Bottom', 'gslider-blocks' ),
								value: 'bottom',
							},
						] }
						value={
							[ 'top', 'bottom' ].includes( splitVerticalAlign )
								? splitVerticalAlign
								: 'center'
						}
						onChange={ ( value: string ) =>
							setAttributes( { splitVerticalAlign: value } )
						}
					/>
				</>
			) }
			{ items[ selectedCase ] && (
				<>
					<SelectedCase
						index={ selectedCase }
						count={ items.length }
					/>
					<p>
						{ __(
							'Type the title and the text in the block itself.',
							'gslider-blocks'
						) }
					</p>
					<HtmlTagControl
						label={ __( 'Title Tag', 'gslider-blocks' ) }
						options={ HTML_TAGS }
						value={ titleTag( caseTitleTag ) }
						onChange={ ( value: string ) =>
							setAttributes( { caseTitleTag: value } )
						}
					/>
					<div
						role="group"
						aria-label={ __( 'Eyebrow', 'gslider-blocks' ) }
					>
						<InputControl
							label={ __( 'Eyebrow', 'gslider-blocks' ) }
							value={ savedText( item.eyebrow ) }
							onChangeValue={ ( text?: string ) =>
								storeText( 'eyebrow', text ?? '' )
							}
							helpText={ __(
								'A short line above the title.',
								'gslider-blocks'
							) }
						/>
					</div>
					<div
						role="group"
						aria-label={ __( 'Categories', 'gslider-blocks' ) }
					>
						<InputControl
							label={ __( 'Categories', 'gslider-blocks' ) }
							// The field keeps its commas while someone types.
							value={ item.categories
								.map( savedText )
								.join( ', ' ) }
							onChangeValue={ ( text?: string ) =>
								storeCategories( typedCategories( text ?? '' ) )
							}
							helpText={ __(
								'Names with commas between them. The buttons over a grid use them, see "Filter by Category" in the panel "Cases".',
								'gslider-blocks'
							) }
						/>
					</div>
					<div
						ref={ rowsRef }
						role="group"
						aria-label={ __( 'Details', 'gslider-blocks' ) }
					>
						{ item.details.map( ( { label, value }, row ) => {
							const names = {
								label: sprintf(
									/* translators: %d: the number of a detail, such as 2. */
									__( 'Detail %d Label', 'gslider-blocks' ),
									row + 1
								),
								value: sprintf(
									/* translators: %d: the number of a detail, such as 2. */
									__( 'Detail %d Value', 'gslider-blocks' ),
									row + 1
								),
							};
							return (
								<div
									key={ row }
									className="gslider-before-after-detail"
								>
									<div
										role="group"
										aria-label={ names.label }
									>
										<InputControl
											label={ names.label }
											value={ savedText( label ) }
											onChangeValue={ ( text?: string ) =>
												storeDetail(
													row,
													'label',
													text ?? ''
												)
											}
										/>
									</div>
									<div
										role="group"
										aria-label={ names.value }
									>
										<InputControl
											label={ names.value }
											value={ savedText( value ) }
											onChangeValue={ ( text?: string ) =>
												storeDetail(
													row,
													'value',
													text ?? ''
												)
											}
										/>
									</div>
									<p>
										<Button
											variant="link"
											isDestructive
											onClick={ () => {
												nextFocus.current = 'add';
												removeDetail( row );
											} }
										>
											{ sprintf(
												/* translators: %d: the number of a detail, such as 2. */
												__(
													'Remove Detail %d',
													'gslider-blocks'
												),
												row + 1
											) }
										</Button>
									</p>
								</div>
							);
						} ) }
						<Button
							variant="secondary"
							className="gslider-before-after-add-detail"
							onClick={ () => {
								nextFocus.current = 'row';
								addDetail();
							} }
						>
							{ __( 'Add Detail', 'gslider-blocks' ) }
						</Button>
						<p>
							{ __(
								'A fact with a label, such as "Duration", and a value, such as "2 weeks". It shows once both are filled in.',
								'gslider-blocks'
							) }
						</p>
					</div>
					<div
						role="group"
						aria-label={ __( 'Button Text', 'gslider-blocks' ) }
					>
						<InputControl
							label={ __( 'Button Text', 'gslider-blocks' ) }
							value={ savedText( item.buttonText ) }
							onChangeValue={ ( text?: string ) =>
								storeText( 'buttonText', text ?? '' )
							}
							helpText={ __(
								'The button shows once it has a text and a link.',
								'gslider-blocks'
							) }
						/>
					</div>
					<div
						role="group"
						aria-label={ __( 'Button Link', 'gslider-blocks' ) }
					>
						<UrlControl
							label={ __( 'Button Link', 'gslider-blocks' ) }
							url={ savedText( item.buttonUrl ) }
							// A copied address often has a space at its end.
							onChangeUrl={ ( url: string ) =>
								storeText( 'buttonUrl', url.trim() )
							}
							openInNewTab={ item.buttonNewTab }
							onChangeOpenInNewTab={ ( isOn: boolean ) =>
								storeSwitch( 'buttonNewTab', isOn )
							}
							nofollow={ item.buttonNofollow }
							onChangeNofollow={ ( isOn: boolean ) =>
								storeSwitch( 'buttonNofollow', isOn )
							}
							sponsored={ item.buttonSponsored }
							onChangeSponsored={ ( isOn: boolean ) =>
								storeSwitch( 'buttonSponsored', isOn )
							}
						/>
						<p>
							{ __(
								'A web address, "tel:" with a phone number, "mailto:" with an email address, or "#" with the anchor of a block on this page.',
								'gslider-blocks'
							) }
						</p>
					</div>
				</>
			) }
		</PanelBody>
	);
};

export default CasePanel;
