/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { HTML_TAGS, TEXT_ALIGN, NORMAL_HOVER } from '@Constants';
import HtmlTagControl from '@Components/html-tag-control';
import Select2Control from '@Components/select2-control';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import InputControls from '@Components/input-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import ColorControl from '@Components/color-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import type { Responsive } from '@Carousel/types';
import type { PanelProps } from '../../types';

const EXCERPT_SOURCE_OPTIONS = [
	{ label: __( 'Auto Fallback', 'gslider-blocks' ), value: 'auto' },
	{
		label: __( 'Manual Excerpt Only', 'gslider-blocks' ),
		value: 'excerpt',
	},
	{ label: __( 'Post Content Only', 'gslider-blocks' ), value: 'content' },
];

const LIMIT_TYPE_OPTIONS = [
	{ label: __( 'Words', 'gslider-blocks' ), value: 'words' },
	{ label: __( 'Characters', 'gslider-blocks' ), value: 'characters' },
];

/**
 * Style inspector panel for post excerpt tag, source, length limit, clamp, typography, and spacing.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Excerpt style panel element.
 */
const ExcerptStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: PanelProps ) => {
	const {
		postExcerptHtmlTag,
		postExcerptSource,
		enablePostExcerptLimit,
		postExcerptLimitType,
		postExcerptLimit,
		postExcerptLimitSuffix,
		postExcerptLineClamp,
		postExcerptAlign,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Excerpt', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<HtmlTagControl
				label={ __( 'HTML Tag', 'gslider-blocks' ) }
				options={ HTML_TAGS }
				value={ postExcerptHtmlTag }
				onChange={ ( value ) =>
					setAttributes( { postExcerptHtmlTag: value } )
				}
			/>

			<Select2Control
				label={ __( 'Excerpt Source', 'gslider-blocks' ) }
				options={ EXCERPT_SOURCE_OPTIONS }
				value={ postExcerptSource }
				onChange={ ( value ) =>
					setAttributes( { postExcerptSource: value } )
				}
			/>

			<ToggleControl
				label={ __( 'Limit Excerpt Length', 'gslider-blocks' ) }
				checked={ enablePostExcerptLimit }
				onChange={ ( value ) =>
					setAttributes( { enablePostExcerptLimit: value } )
				}
			/>

			{ enablePostExcerptLimit && (
				<>
					<SwitcherControl
						label={ __( 'Limit Type', 'gslider-blocks' ) }
						options={ LIMIT_TYPE_OPTIONS }
						value={ postExcerptLimitType }
						onChange={ ( value ) =>
							setAttributes( { postExcerptLimitType: value } )
						}
					/>
					<ResponsiveRangeControl
						min={ 1 }
						max={ postExcerptLimitType === 'words' ? 200 : 1000 }
						label={
							postExcerptLimitType === 'words'
								? __( 'Word Limit', 'gslider-blocks' )
								: __( 'Character Limit', 'gslider-blocks' )
						}
						rangeValue={ postExcerptLimit }
						onChangeValue={ ( value ) =>
							setAttributes( {
								postExcerptLimit: syncAllDevices(
									postExcerptLimit,
									value,
									deviceType
								) as Responsive< string >,
							} )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={
							postExcerptLimitType === 'words' ? '20' : '100'
						}
						isRangeUnit={ false }
					/>
					<InputControls
						label={ __( 'Trim Suffix', 'gslider-blocks' ) }
						value={ postExcerptLimitSuffix }
						onChangeValue={ ( value ) =>
							setAttributes( { postExcerptLimitSuffix: value } )
						}
					/>
				</>
			) }

			<ResponsiveRangeControl
				min={ 1 }
				max={ 10 }
				label={ __( 'Line Clamp (CSS Lines Limit)', 'gslider-blocks' ) }
				rangeValue={ postExcerptLineClamp }
				onChangeValue={ ( value ) =>
					setAttributes( { postExcerptLineClamp: value } )
				}
				deviceType={ deviceType }
				step={ 1 }
				resetFallbackValue=""
				isRangeUnit={ false }
			/>

			<ResponsiveTypographyControl
				fontFamily={ attributes.postExcerptFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { postExcerptFontFamily: value } )
				}
				fontSize={ attributes.postExcerptFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { postExcerptFontSize: value } )
				}
				fontSizeUnits={ attributes.postExcerptFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( { postExcerptFontSizeUnits: value } )
				}
				fontWeight={ attributes.postExcerptFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { postExcerptFontWeight: value } )
				}
				fontStyle={ attributes.postExcerptFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { postExcerptFontStyle: value } )
				}
				textTransform={ attributes.postExcerptTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( { postExcerptTextTransform: value } )
				}
				textDecoration={ attributes.postExcerptTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( { postExcerptTextDecoration: value } )
				}
				lineHeight={ attributes.postExcerptLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { postExcerptLineHeight: value } )
				}
				lineHeightUnits={ attributes.postExcerptLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( { postExcerptLineHeightUnits: value } )
				}
				letterSpacing={ attributes.postExcerptLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( { postExcerptLetterSpacing: value } )
				}
				letterSpacingUnits={ attributes.postExcerptLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( { postExcerptLetterSpacingUnits: value } )
				}
				wordSpacing={ attributes.postExcerptWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { postExcerptWordSpacing: value } )
				}
				wordSpacingUnits={ attributes.postExcerptWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( { postExcerptWordSpacingUnits: value } )
				}
				deviceType={ deviceType }
			/>

			<ResponsiveAlignmentControl
				label={ __( 'Alignment', 'gslider-blocks' ) }
				options={ TEXT_ALIGN }
				alignmentValue={ postExcerptAlign }
				setAlignmentValue={ ( value ) =>
					setAttributes( { postExcerptAlign: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>

			<>
				<SwitcherControl
					label={ __( 'Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes.postExcerptColorSwitcher }
					onChange={ ( value ) =>
						setAttributes( { postExcerptColorSwitcher: value } )
					}
				/>
				{ attributes.postExcerptColorSwitcher === 'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ attributes.postExcerptColor }
						onChangeColor={ ( value ) =>
							setAttributes( { postExcerptColor: value } )
						}
						defaultColor=""
					/>
				) }
				{ attributes.postExcerptColorSwitcher === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ attributes.postExcerptColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( { postExcerptColorHover: value } )
						}
						defaultColor=""
					/>
				) }
			</>

			<ResponsiveSpacingControl
				label={ __( 'Margin', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.postExcerptMarginUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { postExcerptMarginUnits: value } )
				}
				desktopSpacing={ attributes.postExcerptDesktopMargin }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { postExcerptDesktopMargin: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { postExcerptDesktopMarginCssStyle: value } )
				}
				tabletSpacing={ attributes.postExcerptTabletMargin }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { postExcerptTabletMargin: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { postExcerptTabletMarginCssStyle: value } )
				}
				mobileSpacing={ attributes.postExcerptMobileMargin }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { postExcerptMobileMargin: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { postExcerptMobileMarginCssStyle: value } )
				}
				isLinked={ attributes.postExcerptMarginLink }
				onChangeLink={ ( value ) =>
					setAttributes( { postExcerptMarginLink: value } )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.postExcerptPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { postExcerptPaddingUnits: value } )
				}
				desktopSpacing={ attributes.postExcerptDesktopPadding }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { postExcerptDesktopPadding: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						postExcerptDesktopPaddingCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.postExcerptTabletPadding }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { postExcerptTabletPadding: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { postExcerptTabletPaddingCssStyle: value } )
				}
				mobileSpacing={ attributes.postExcerptMobilePadding }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { postExcerptMobilePadding: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { postExcerptMobilePaddingCssStyle: value } )
				}
				isLinked={ attributes.postExcerptPaddingLink }
				onChangeLink={ ( value ) =>
					setAttributes( { postExcerptPaddingLink: value } )
				}
			/>
		</PanelBody>
	);
};

export default ExcerptStylePanel;
