/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { TEXT_ALIGN, BORDER_STYLES, NORMAL_HOVER } from '@Constants';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import Select2Control from '@Components/select2-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import BackgroundControl from '@Components/background-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';

/** Where the name, price and button sit, relative to the image. */
const CONTENT_POSITIONS = [
	{ value: 'below', label: __( 'Below', 'gslider-blocks' ) },
	{ value: 'above', label: __( 'Above', 'gslider-blocks' ) },
	{ value: 'left', label: __( 'Left', 'gslider-blocks' ) },
	{ value: 'right', label: __( 'Right', 'gslider-blocks' ) },
	{ value: 'over', label: __( 'Over', 'gslider-blocks' ) },
];

/** What the content over the image sits on. */
const CONTENT_OVER_STYLES = [
	{
		value: 'caption',
		label: __( 'Caption in the Card Color', 'gslider-blocks' ),
	},
	{
		value: 'fade',
		label: __( 'Fade in the Card Color', 'gslider-blocks' ),
	},
];

/** How the buttons over the image appear on hover and keyboard focus. */
const ACTIONS_MOTIONS = [
	{ value: 'fade', label: __( 'Fade In', 'gslider-blocks' ) },
	{ value: 'slide', label: __( 'Slide Up', 'gslider-blocks' ) },
];

/** What the buttons over the image sit on. */
const ACTIONS_STYLES = [
	{
		value: 'panel',
		label: __( 'Panel in the Card Color', 'gslider-blocks' ),
	},
	{
		value: 'floating',
		label: __( 'Floating on the Photo', 'gslider-blocks' ),
	},
];

/**
 * Style panel for the product card: equal heights, text alignment, padding,
 * background, border and shadow. Built like Post Carousel's card panel.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Card style panel element.
 */
const CardStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Card', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Equal Height Cards', 'gslider-blocks' ) }
			help={ __(
				'Cards in a row get the height of the tallest one.',
				'gslider-blocks'
			) }
			checked={ attributes.equalHeight !== false }
			onChange={ ( value ) => setAttributes( { equalHeight: value } ) }
		/>

		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Link the Whole Card', 'gslider-blocks' ) }
			help={ __(
				'A click anywhere on the card opens the product. The button and other links keep working, and keyboard and screen reader users still meet one product link.',
				'gslider-blocks'
			) }
			checked={ !! attributes.wholeCardLink }
			onChange={ ( value ) => setAttributes( { wholeCardLink: value } ) }
		/>

		<ResponsiveAlignmentControl
			label={ __( 'Text Alignment', 'gslider-blocks' ) }
			options={ TEXT_ALIGN }
			alignmentValue={ attributes.productTextAlign }
			setAlignmentValue={ ( value ) =>
				setAttributes( { productTextAlign: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
		/>

		<ResponsiveAlignmentControl
			label={ __( 'Content Position', 'gslider-blocks' ) }
			options={ CONTENT_POSITIONS }
			alignmentValue={ attributes.contentPosition || {} }
			setAlignmentValue={ ( value ) =>
				setAttributes( { contentPosition: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
			className="gslider-product-carousel-content-position"
		/>
		{ Object.values( attributes.contentPosition || {} ).includes(
			'over'
		) && (
			<Select2Control
				label={ __( 'Content Background', 'gslider-blocks' ) }
				options={ CONTENT_OVER_STYLES }
				value={ attributes.contentOverStyle || 'caption' }
				onChange={ ( value ) =>
					setAttributes( { contentOverStyle: value } )
				}
			/>
		) }

		<ResponsiveToggleControl
			label={ __( 'Buttons Over the Image', 'gslider-blocks' ) }
			toggleValue={ attributes.actionsOverImage }
			setToggleValue={ ( value ) =>
				setAttributes( { actionsOverImage: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
		/>
		<p className="components-base-control__help">
			{ __(
				'The add to cart and quick view buttons sit over the bottom of the image and show on hover and keyboard focus; touch screens always show them. Works with the content below the image.',
				'gslider-blocks'
			) }
		</p>

		{ Object.values( attributes.actionsOverImage || {} ).includes(
			true
		) && (
			<>
				<Select2Control
					label={ __( 'Button Background', 'gslider-blocks' ) }
					options={ ACTIONS_STYLES }
					value={ attributes.actionsOverImageStyle || 'panel' }
					onChange={ ( value ) =>
						setAttributes( { actionsOverImageStyle: value } )
					}
				/>
				<Select2Control
					label={ __( 'Button Animation', 'gslider-blocks' ) }
					options={ ACTIONS_MOTIONS }
					value={ attributes.actionsOverImageMotion || 'fade' }
					onChange={ ( value ) =>
						setAttributes( { actionsOverImageMotion: value } )
					}
				/>
			</>
		) }

		<ResponsiveToggleControl
			label={ __( 'Full-Width Buttons', 'gslider-blocks' ) }
			toggleValue={ attributes.actionsFullWidth }
			setToggleValue={ ( value ) =>
				setAttributes( { actionsFullWidth: value } )
			}
			deviceType={ deviceType }
			setAttributes={ setAttributes }
		/>
		<p className="components-base-control__help">
			{ __(
				'Each button takes a line across the card, which is easier to tap. Over the image, the buttons fill its bottom edge as one bar.',
				'gslider-blocks'
			) }
		</p>

		<ResponsiveSpacingControl
			label={ __( 'Padding', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.productCardPaddingUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { productCardPaddingUnits: value } )
			}
			desktopSpacing={ attributes.productCardPaddingDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { productCardPaddingDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { productCardPaddingDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.productCardPaddingTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { productCardPaddingTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { productCardPaddingTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.productCardPaddingMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { productCardPaddingMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { productCardPaddingMobileCssStyle: value } )
			}
			isLinked={ attributes.productCardPaddingLink }
			onChangeLink={ ( value ) =>
				setAttributes( { productCardPaddingLink: value } )
			}
		/>

		<BackgroundControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			deviceType={ deviceType }
			setAttributes={ setAttributes }
			normalBackgroundType={ attributes.productCardNormalBackgroundType }
			setNormalBackgroundType={ ( value ) =>
				setAttributes( { productCardNormalBackgroundType: value } )
			}
			normalClassicColor={ attributes.productCardNormalClassicColor }
			setNormalClassicColor={ ( value ) =>
				setAttributes( { productCardNormalClassicColor: value } )
			}
			normalGradientColor={ attributes.productCardNormalGradientColor }
			setNormalGradientColor={ ( value ) =>
				setAttributes( { productCardNormalGradientColor: value } )
			}
			normalCustomGradientSwitcher={
				attributes.productCardNormalCustomGradientSwitcher
			}
			setNormalCustomGradientSwitcher={ ( value ) =>
				setAttributes( {
					productCardNormalCustomGradientSwitcher: value,
				} )
			}
			normalCustomGradientInputValue={
				attributes.productCardNormalCustomGradientInputValue
			}
			setNormalCustomGradientInputValue={ ( value ) =>
				setAttributes( {
					productCardNormalCustomGradientInputValue: value,
				} )
			}
			hoverBackgroundType={ attributes.productCardHoverBackgroundType }
			setHoverBackgroundType={ ( value ) =>
				setAttributes( { productCardHoverBackgroundType: value } )
			}
			hoverClassicColor={ attributes.productCardHoverClassicColor }
			setHoverClassicColor={ ( value ) =>
				setAttributes( { productCardHoverClassicColor: value } )
			}
			hoverGradientColor={ attributes.productCardHoverGradientColor }
			setHoverGradientColor={ ( value ) =>
				setAttributes( { productCardHoverGradientColor: value } )
			}
			hoverCustomGradientSwitcher={
				attributes.productCardHoverCustomGradientSwitcher
			}
			setHoverCustomGradientSwitcher={ ( value ) =>
				setAttributes( {
					productCardHoverCustomGradientSwitcher: value,
				} )
			}
			hoverCustomGradientInputValue={
				attributes.productCardHoverCustomGradientInputValue
			}
			setHoverCustomGradientInputValue={ ( value ) =>
				setAttributes( {
					productCardHoverCustomGradientInputValue: value,
				} )
			}
			isBackgroundImage={ false }
		/>

		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'A Color for Each Card', 'gslider-blocks' ) }
			help={ __(
				'The cards take four colors in turn.',
				'gslider-blocks'
			) }
			checked={ !! attributes.cardColors }
			onChange={ ( value ) => setAttributes( { cardColors: value } ) }
		/>
		{ attributes.cardColors && (
			<>
				<ColorControl
					label={ __( 'First Card', 'gslider-blocks' ) }
					color={ attributes.cardColorOne }
					onChangeColor={ ( value ) =>
						setAttributes( { cardColorOne: value } )
					}
				/>
				<ColorControl
					label={ __( 'Second Card', 'gslider-blocks' ) }
					color={ attributes.cardColorTwo }
					onChangeColor={ ( value ) =>
						setAttributes( { cardColorTwo: value } )
					}
				/>
				<ColorControl
					label={ __( 'Third Card', 'gslider-blocks' ) }
					color={ attributes.cardColorThree }
					onChangeColor={ ( value ) =>
						setAttributes( { cardColorThree: value } )
					}
				/>
				<ColorControl
					label={ __( 'Fourth Card', 'gslider-blocks' ) }
					color={ attributes.cardColorFour }
					onChangeColor={ ( value ) =>
						setAttributes( { cardColorFour: value } )
					}
				/>
			</>
		) }

		<>
			<Select2Control
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ attributes.productCardBorder }
				onChange={ ( value ) =>
					setAttributes( { productCardBorder: value } )
				}
			/>
			<SwitcherControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.productCardBorderColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { productCardBorderColorSwitcher: value } )
				}
			/>
			{ attributes.productCardBorderColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.productCardBorderColor }
					onChangeColor={ ( value ) =>
						setAttributes( { productCardBorderColor: value } )
					}
				/>
			) }
			{ attributes.productCardBorderColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.productCardBorderHoverColor }
					onChangeColor={ ( value ) =>
						setAttributes( { productCardBorderHoverColor: value } )
					}
				/>
			) }
			<ResponsiveSpacingControl
				label={ __( 'Border Width', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.productCardBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { productCardBorderUnits: value } )
				}
				desktopSpacing={ attributes.productCardBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { productCardBorderDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { productCardBorderDesktopCssStyle: value } )
				}
				tabletSpacing={ attributes.productCardBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { productCardBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { productCardBorderTabletCssStyle: value } )
				}
				mobileSpacing={ attributes.productCardBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { productCardBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { productCardBorderMobileCssStyle: value } )
				}
				isLinked={ attributes.productCardBorderLink }
				onChangeLink={ ( value ) =>
					setAttributes( { productCardBorderLink: value } )
				}
			/>
			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.productCardBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { productCardBorderRadiusUnits: value } )
				}
				desktopSpacing={ attributes.productCardBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { productCardBorderRadiusDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						productCardBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.productCardBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { productCardBorderRadiusTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						productCardBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ attributes.productCardBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { productCardBorderRadiusMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						productCardBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ attributes.productCardBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( { productCardBorderRadiusLink: value } )
				}
			/>
		</>

		<>
			<SwitcherControl
				label={ __( 'Box Shadow', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.productCardBoxShadowValuesSwitcher }
				onChange={ ( value ) =>
					setAttributes( {
						productCardBoxShadowValuesSwitcher: value,
					} )
				}
			/>
			{ attributes.productCardBoxShadowValuesSwitcher === 'normal' && (
				<BoxShadowSettingsControl
					label={ __( 'Normal Shadow', 'gslider-blocks' ) }
					onBoxShadowChange={ ( value ) =>
						setAttributes( { productCardBoxShadowValues: value } )
					}
					initialShadowValue={ attributes.productCardBoxShadowValues }
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( { productCardBoxShadowCssValue: value } )
					}
				/>
			) }
			{ attributes.productCardBoxShadowValuesSwitcher === 'hover' && (
				<BoxShadowSettingsControl
					label={ __( 'Hover Shadow', 'gslider-blocks' ) }
					onBoxShadowChange={ ( value ) =>
						setAttributes( {
							productCardBoxShadowHoverValues: value,
						} )
					}
					initialShadowValue={
						attributes.productCardBoxShadowHoverValues
					}
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( {
							productCardBoxShadowHoverCssValue: value,
						} )
					}
				/>
			) }
		</>
	</PanelBody>
);

export default CardStylePanel;
