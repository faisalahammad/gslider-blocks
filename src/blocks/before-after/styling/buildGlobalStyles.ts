/**
 * The wrapper: spacing, stacking order, background, border and shadow, as the
 * Advanced tab sets them. The four sides are the ones the author set, also on
 * a right-to-left page.
 */

import type { BeforeAfterAttributes, Device } from '../types';

/** One background of the wrapper: the normal one, or the one on hover. */
interface Background {
	type: string;
	color: string;
	gradient: string;
	customGradientEnabled: boolean;
	customGradient: string;
	imageUrl: BeforeAfterAttributes[ 'globalNormalBackgroundImageUrl' ];
	imagePosition: BeforeAfterAttributes[ 'globalNormalBackgroundImagePosition' ];
	imageAttachment: BeforeAfterAttributes[ 'globalNormalBackgroundImageAttachment' ];
	imageRepeat: BeforeAfterAttributes[ 'globalNormalBackgroundImageRepeat' ];
	imageSize: BeforeAfterAttributes[ 'globalNormalBackgroundImageSize' ];
}

/**
 * A declaration when the value is set.
 *
 * @param property CSS property.
 * @param value    Value, skipped when empty. Zero is a value.
 * @return Declaration or an empty string.
 */
export const declare = (
	property: string,
	value: string | number | null | undefined
) =>
	value !== undefined && value !== null && value !== ''
		? `${ property }: ${ value };`
		: '';

/**
 * A rule when it has a declaration.
 *
 * @param selector     CSS selector.
 * @param declarations Declarations, empty ones are left out.
 * @return Rule or an empty string.
 */
export const rule = ( selector: string, declarations: string[] ) => {
	const body = declarations.filter( Boolean ).join( ' ' );
	return body ? `${ selector } { ${ body } }` : '';
};

/**
 * The declarations of a background on one device.
 *
 * @param background What the author set.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Declarations.
 */
const backgroundStyles = ( background: Background, device: Device ) => {
	const { color } = background;
	if ( background.type === 'gradient' ) {
		return declare(
			'background',
			( background.customGradientEnabled && background.customGradient ) ||
				background.gradient ||
				color
		);
	}

	const url = background.imageUrl?.[ device ];
	if ( ! url ) {
		// A smaller screen without an image of its own shows the one of a
		// larger screen. The `background` shorthand would remove that image.
		const largerUrl =
			( device === 'Mobile' && background.imageUrl?.Tablet ) ||
			( device !== 'Desktop' && background.imageUrl?.Desktop );
		return declare( largerUrl ? 'background-color' : 'background', color );
	}

	const position = background.imagePosition?.[ device ];
	return [
		declare( 'background', color ),
		declare( 'background-image', `url(${ url })` ),
		declare(
			'background-position',
			position
				? `${ position.x * 100 }% ${ position.y * 100 }%`
				: '50% 50%'
		),
		declare(
			'background-attachment',
			background.imageAttachment?.[ device ]
		),
		declare( 'background-repeat', background.imageRepeat?.[ device ] ),
		declare( 'background-size', background.imageSize?.[ device ] ),
	]
		.filter( Boolean )
		.join( ' ' );
};

/**
 * The reset button of the shadow control stores a shadow of no size. Printed, a
 * reset hover shadow would take the normal one away.
 *
 * @param value CSS value of the control.
 * @return The value, or nothing for a shadow of no size.
 */
export const shadow = ( value?: string ) =>
	/^\s*(?:-?0(?:px)?\s*){4}$/.test( value ?? '' ) ? '' : value;

/**
 * Build the rules of the wrapper for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty when nothing is set.
 */
export const buildGlobalStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const wrapper = `.${ attributes.blockId }.gslider-before-after-wrapper`;
	const isDesktop = device === 'Desktop';

	const margin = {
		Desktop: attributes.globalMarginDesktopCssStyle,
		Tablet: attributes.globalMarginTabletCssStyle,
		Mobile: attributes.globalMarginMobileCssStyle,
	}[ device ];
	const padding = {
		Desktop: attributes.globalPaddingDesktopCssStyle,
		Tablet: attributes.globalPaddingTabletCssStyle,
		Mobile: attributes.globalPaddingMobileCssStyle,
	}[ device ];
	const borderWidth = {
		Desktop: attributes.globalBorderDesktopCssStyle,
		Tablet: attributes.globalBorderTabletCssStyle,
		Mobile: attributes.globalBorderMobileCssStyle,
	}[ device ];
	const borderRadius = {
		Desktop: attributes.globalBorderRadiusDesktopCssStyle,
		Tablet: attributes.globalBorderRadiusTabletCssStyle,
		Mobile: attributes.globalBorderRadiusMobileCssStyle,
	}[ device ];

	const normalBackground = backgroundStyles(
		{
			type: attributes.globalNormalBackgroundType,
			color: attributes.globalNormalClassicColor,
			gradient: attributes.globalNormalGradientColor,
			customGradientEnabled:
				attributes.globalNormalCustomGradientSwitcher,
			customGradient: attributes.globalNormalCustomGradientInputValue,
			imageUrl: attributes.globalNormalBackgroundImageUrl,
			imagePosition: attributes.globalNormalBackgroundImagePosition,
			imageAttachment: attributes.globalNormalBackgroundImageAttachment,
			imageRepeat: attributes.globalNormalBackgroundImageRepeat,
			imageSize: attributes.globalNormalBackgroundImageSize,
		},
		device
	);
	const hoverBackground = backgroundStyles(
		{
			type: attributes.globalHoverBackgroundType,
			color: attributes.globalHoverClassicColor,
			gradient: attributes.globalHoverGradientColor,
			customGradientEnabled: attributes.globalHoverCustomGradientSwitcher,
			customGradient: attributes.globalHoverCustomGradientInputValue,
			imageUrl: attributes.globalHoverBackgroundImageUrl,
			imagePosition: attributes.globalHoverBackgroundImagePosition,
			imageAttachment: attributes.globalHoverBackgroundImageAttachment,
			imageRepeat: attributes.globalHoverBackgroundImageRepeat,
			imageSize: attributes.globalHoverBackgroundImageSize,
		},
		device
	);

	// The style, the colors and the shadows are the same on every device.
	return [
		rule( wrapper, [
			normalBackground,
			declare( 'margin', margin ),
			declare( 'padding', padding ),
			isDesktop && attributes.globalBorder !== 'none'
				? declare( 'border-style', attributes.globalBorder )
				: '',
			declare( 'border-width', borderWidth ),
			isDesktop
				? declare( 'border-color', attributes.globalBorderColor )
				: '',
			declare( 'border-radius', borderRadius ),
			isDesktop
				? declare(
						'box-shadow',
						shadow( attributes.globalBoxShadowCssValue )
				  )
				: '',
			declare( 'z-index', attributes.globalZIndex?.[ device ] ),
		] ),
		rule( `${ wrapper }:hover`, [
			hoverBackground,
			isDesktop
				? declare( 'border-color', attributes.globalBorderHoverColor )
				: '',
			isDesktop
				? declare(
						'box-shadow',
						shadow( attributes.globalBoxShadowHoverCssValue )
				  )
				: '',
		] ),
	].join( ' ' );
};
