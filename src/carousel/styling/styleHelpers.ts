/**
 * Shared CSS builder helpers for the Post Carousel block.
 */

import type {
	BackgroundAttributes,
	CarouselAttributes,
	Device,
	Responsive,
	State,
	TypographyAttributes,
} from '../types';

/** CSS properties and their values. */
type Styles = Record< string, string | undefined >;

interface ReadMoreIconAttributes {
	readMoreButtonIconHoverRotation?: Responsive< string >;
	readMoreButtonIconHoverAnimation?: string;
}

interface BadgeAttributes {
	enableTaxonomyBadgeOverlay?: boolean;
	taxonomyBadgeOverlayPosition?: string;
	taxonomyBadgeOverlayTopOffset?: Responsive< string >;
	taxonomyBadgeOverlayTopOffsetUnits?: Responsive< string >;
	taxonomyBadgeOverlayLeftOffset?: Responsive< string >;
	taxonomyBadgeOverlayLeftOffsetUnits?: Responsive< string >;
}

/**
 * Convert an attribute style map into a CSS declaration string.
 *
 * @param styleObj Key-value CSS property map.
 * @return Serialized CSS declaration list.
 */
export const styleObjectToString = ( styleObj: Styles ) =>
	Object.entries( styleObj )
		.map( ( [ key, value ] ) => `${ key }: ${ value };` )
		.join( ' ' );

/**
 * Build background style declarations for classic or gradient modes, optionally with responsive background images.
 *
 * @param attributes        Block attributes.
 * @param prefix            Attribute prefix (e.g. 'global', 'image', 'postCategory', 'postTag').
 * @param state             State suffix ('Normal' or 'Hover').
 * @param options           Optional flags.
 * @param options.device    Responsive breakpoint ('Desktop', 'Tablet', 'Mobile').
 * @param options.withImage Include background-image rules when not gradient.
 * @return CSS declaration string.
 */
export const buildBackgroundStyles = (
	attributes: BackgroundAttributes,
	prefix: string,
	state: State = 'Normal',
	{
		device = 'Desktop',
		withImage = false,
	}: { device?: Device; withImage?: boolean } = {}
) => {
	const bgType = attributes[ `${ prefix }${ state }BackgroundType` as const ];
	const bgColor = attributes[ `${ prefix }${ state }ClassicColor` as const ];
	const bgGradient =
		attributes[ `${ prefix }${ state }GradientColor` as const ];
	const customGradient =
		attributes[ `${ prefix }${ state }CustomGradientInputValue` as const ];
	const customGradientEnabled =
		attributes[ `${ prefix }${ state }CustomGradientSwitcher` as const ];

	if ( bgType === 'gradient' ) {
		if ( customGradientEnabled && customGradient ) {
			return styleObjectToString( { background: customGradient } );
		}
		if ( bgGradient ) {
			return styleObjectToString( { background: bgGradient } );
		}
		if ( bgColor ) {
			return styleObjectToString( { background: bgColor } );
		}
		return '';
	}

	let styles: Styles = bgColor ? { background: bgColor } : {};

	if ( withImage ) {
		const bgImageUrl =
			attributes[ `${ prefix }${ state }BackgroundImageUrl` as const ]?.[
				device
			];
		const bgImagePosition =
			attributes[
				`${ prefix }${ state }BackgroundImagePosition` as const
			]?.[ device ];
		const bgAttachment =
			attributes[
				`${ prefix }${ state }BackgroundImageAttachment` as const
			]?.[ device ];
		const bgRepeat =
			attributes[
				`${ prefix }${ state }BackgroundImageRepeat` as const
			]?.[ device ];
		const bgSize =
			attributes[ `${ prefix }${ state }BackgroundImageSize` as const ]?.[
				device
			];

		if ( bgImageUrl ) {
			styles = {
				...styles,
				'background-image': `url(${ bgImageUrl })`,
				'background-position': bgImagePosition
					? `${ bgImagePosition.x * 100 }% ${
							bgImagePosition.y * 100
					  }%`
					: '50% 50%',
				'background-attachment': bgAttachment || undefined,
				'background-repeat': bgRepeat || undefined,
				'background-size': bgSize || undefined,
			};
		}
	}

	return styleObjectToString( styles );
};

/**
 * Build important background CSS for Post Card (no classic fallback inside gradient branch).
 *
 * @param attributes Block attributes.
 * @param state      State suffix ('Normal' or 'Hover').
 * @return CSS declaration string.
 */
export const buildPostCardBackgroundStyles = (
	attributes: BackgroundAttributes,
	state: State = 'Normal'
) => {
	const bgType = attributes[ `postCard${ state }BackgroundType` as const ];
	const bgColor = attributes[ `postCard${ state }ClassicColor` as const ];
	const bgGradient = attributes[ `postCard${ state }GradientColor` as const ];
	const customGradient =
		attributes[ `postCard${ state }CustomGradientInputValue` as const ];
	const customGradientEnabled =
		attributes[ `postCard${ state }CustomGradientSwitcher` as const ];

	if ( bgType === 'gradient' ) {
		if ( customGradientEnabled && customGradient ) {
			return `background: ${ customGradient } !important;`;
		}
		if ( bgGradient ) {
			return `background: ${ bgGradient } !important;`;
		}
		return '';
	}

	return bgColor ? `background: ${ bgColor } !important;` : '';
};

/**
 * Build inline classic/gradient background declaration used by buttons and navigation arrows.
 *
 * @param attributes Block attributes.
 * @param prefix     Attribute prefix.
 * @param state      State suffix ('Normal' or 'Hover').
 * @return CSS declaration string.
 */
export const buildGradientOrClassicBackground = (
	attributes: BackgroundAttributes,
	prefix: string,
	state: State = 'Normal'
) => {
	const bgType = attributes[ `${ prefix }${ state }BackgroundType` as const ];
	const bgColor = attributes[ `${ prefix }${ state }ClassicColor` as const ];
	const bgGradient =
		attributes[ `${ prefix }${ state }GradientColor` as const ];
	const customGradient =
		attributes[ `${ prefix }${ state }CustomGradientInputValue` as const ];
	const customGradientEnabled =
		attributes[ `${ prefix }${ state }CustomGradientSwitcher` as const ];

	if ( bgType === 'gradient' ) {
		let resolved = bgColor;
		if ( customGradientEnabled && customGradient ) {
			resolved = customGradient;
		} else if ( bgGradient ) {
			resolved = bgGradient;
		}
		return `background: ${ resolved };`;
	}

	return bgColor ? `background: ${ bgColor };` : '';
};

/**
 * Build gradient-text or solid-color CSS declarations for the Post Title.
 *
 * @param attributes Block attributes.
 * @param state      State suffix ('Normal' or 'Hover').
 * @return CSS declaration string.
 */
export const buildTitleColorStyles = (
	attributes: BackgroundAttributes,
	state: State = 'Normal'
) => {
	const bgType = attributes[ `postTitle${ state }BackgroundType` as const ];
	const bgColor = attributes[ `postTitle${ state }ClassicColor` as const ];
	const bgGradient =
		attributes[ `postTitle${ state }GradientColor` as const ];
	const customGradient =
		attributes[ `postTitle${ state }CustomGradientInputValue` as const ];
	const customGradientEnabled =
		attributes[ `postTitle${ state }CustomGradientSwitcher` as const ];

	if ( bgType === 'gradient' ) {
		const grad = customGradientEnabled ? customGradient : bgGradient;
		return grad
			? `
                background: ${ grad } !important;
                -webkit-background-clip: text !important;
                -webkit-text-fill-color: transparent !important;
                background-clip: text !important;
                display: inline-block;
            `
			: '';
	}

	return bgColor
		? `
            color: ${ bgColor } !important;
            background: none !important;
            -webkit-text-fill-color: initial !important;
        `
		: '';
};

/**
 * Resolve responsive typography CSS declarations for a given attribute prefix.
 *
 * @param attributes                      Block attributes.
 * @param prefix                          Typography attribute prefix.
 * @param [device='Desktop']              Target device breakpoint.
 * @param [textDecorationImportant=false] Append !important to text-decoration.
 * @return CSS declaration string.
 */
export const buildTypographyCss = (
	attributes: TypographyAttributes,
	prefix: string,
	device: Device = 'Desktop',
	textDecorationImportant = false
) => {
	const fontFamily = attributes[ `${ prefix }FontFamily` as const ];
	const fontSize = attributes[ `${ prefix }FontSize` as const ]?.[ device ];
	const fontSizeUnit =
		attributes[ `${ prefix }FontSizeUnits` as const ]?.[ device ];
	const fontWeight = attributes[ `${ prefix }FontWeight` as const ];
	const fontStyle = attributes[ `${ prefix }FontStyle` as const ];
	const textTransform = attributes[ `${ prefix }TextTransform` as const ];
	const textDecoration = attributes[ `${ prefix }TextDecoration` as const ];
	const lineHeight =
		attributes[ `${ prefix }LineHeight` as const ]?.[ device ];
	const lineHeightUnit =
		attributes[ `${ prefix }LineHeightUnits` as const ]?.[ device ];
	const letterSpacing =
		attributes[ `${ prefix }LetterSpacing` as const ]?.[ device ];
	const letterSpacingUnit =
		attributes[ `${ prefix }LetterSpacingUnits` as const ]?.[ device ];
	const wordSpacing =
		attributes[ `${ prefix }WordSpacing` as const ]?.[ device ];
	const wordSpacingUnit =
		attributes[ `${ prefix }WordSpacingUnits` as const ]?.[ device ];

	if ( device !== 'Desktop' ) {
		return `
			${
				fontSize && fontSizeUnit
					? `font-size: ${ fontSize }${ fontSizeUnit };`
					: ''
			}
			${
				lineHeight && lineHeightUnit
					? `line-height: ${ lineHeight }${ lineHeightUnit };`
					: ''
			}
			${
				letterSpacing && letterSpacingUnit
					? `letter-spacing: ${ letterSpacing }${ letterSpacingUnit };`
					: ''
			}
			${
				wordSpacing && wordSpacingUnit
					? `word-spacing: ${ wordSpacing }${ wordSpacingUnit };`
					: ''
			}
		`;
	}

	const textDecorationSuffix = textDecorationImportant ? ' !important' : '';

	return `
		${ fontFamily ? `font-family: ${ fontFamily };` : '' }
		${
			fontSize && fontSizeUnit
				? `font-size: ${ fontSize }${ fontSizeUnit };`
				: ''
		}
		${ fontWeight ? `font-weight: ${ fontWeight };` : '' }
		${ fontStyle ? `font-style: ${ fontStyle };` : '' }
		${ textTransform ? `text-transform: ${ textTransform };` : '' }
		${
			textDecoration
				? `text-decoration: ${ textDecoration }${ textDecorationSuffix };`
				: ''
		}
		${
			lineHeight && lineHeightUnit
				? `line-height: ${ lineHeight }${ lineHeightUnit };`
				: ''
		}
		${
			letterSpacing && letterSpacingUnit
				? `letter-spacing: ${ letterSpacing }${ letterSpacingUnit };`
				: ''
		}
		${
			wordSpacing && wordSpacingUnit
				? `word-spacing: ${ wordSpacing }${ wordSpacingUnit };`
				: ''
		}
	`;
};

/**
 * Compute hover CSS transform string for the Read More button icon wrapper.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return Trimmed CSS transform value or empty string.
 */
export const buildReadMoreIconHoverTransform = (
	attributes: ReadMoreIconAttributes,
	device: Device
) => {
	const {
		readMoreButtonIconHoverRotation,
		readMoreButtonIconHoverAnimation,
	} = attributes;
	let transform = '';

	if ( readMoreButtonIconHoverRotation?.[ device ] ) {
		transform += `rotate(${ readMoreButtonIconHoverRotation[ device ] }deg) `;
	}

	switch ( readMoreButtonIconHoverAnimation ) {
		case 'slide-right':
			transform += 'translateX(5px) ';
			break;
		case 'slide-left':
			transform += 'translateX(-5px) ';
			break;
		case 'zoom-in':
			transform += 'scale(1.2) ';
			break;
		case 'zoom-out':
			transform += 'scale(0.8) ';
			break;
		default:
			break;
	}

	return transform.trim();
};

/**
 * Convert a left/center/right alignment keyword into a text-align value.
 * Left and right mean the start and the end of the line, so a right-to-left
 * page mirrors them, the way flex-start and flex-end already do.
 *
 * @param align Alignment keyword.
 * @return text-align value.
 */
export const toTextAlign = ( align: string ) =>
	( ( { left: 'start', right: 'end' } ) as Record< string, string > )[
		align
	] || align;

/**
 * Convert left/center/right alignment keyword into flexbox justify-content value.
 *
 * @param align Alignment keyword.
 * @return Flexbox justify-content declaration or empty string.
 */
export const buildFlexJustify = ( align: string | undefined ) => {
	if ( ! align ) {
		return '';
	}
	if ( align === 'left' ) {
		return 'justify-content: flex-start;';
	}
	if ( align === 'right' ) {
		return 'justify-content: flex-end;';
	}
	return 'justify-content: center;';
};

/**
 * Build positioning rules for the taxonomy badge overlay across breakpoints.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS position declarations.
 */
export const buildBadgeOverlayPositionStyles = (
	attributes: BadgeAttributes,
	device: Device
) => {
	const {
		enableTaxonomyBadgeOverlay,
		taxonomyBadgeOverlayPosition,
		taxonomyBadgeOverlayTopOffset,
		taxonomyBadgeOverlayTopOffsetUnits,
		taxonomyBadgeOverlayLeftOffset,
		taxonomyBadgeOverlayLeftOffsetUnits,
	} = attributes;

	if ( ! enableTaxonomyBadgeOverlay ) {
		return '';
	}

	const fallbackOffset = device === 'Mobile' ? 12 : 15;
	const topOffset =
		taxonomyBadgeOverlayTopOffset?.[ device ] ?? fallbackOffset;
	const topUnit = taxonomyBadgeOverlayTopOffsetUnits?.[ device ] ?? 'px';
	const topVal = `${ topOffset }${ topUnit }`;

	const leftOffset =
		taxonomyBadgeOverlayLeftOffset?.[ device ] ?? fallbackOffset;
	const leftUnit = taxonomyBadgeOverlayLeftOffsetUnits?.[ device ] ?? 'px';
	const leftVal = `${ leftOffset }${ leftUnit }`;

	switch ( taxonomyBadgeOverlayPosition ) {
		case 'top-right':
			return `top: ${ topVal }; inset-inline-end: ${ leftVal }; bottom: auto; inset-inline-start: auto;`;
		case 'bottom-left':
			return `bottom: ${ topVal }; inset-inline-start: ${ leftVal }; top: auto; inset-inline-end: auto;`;
		case 'bottom-right':
			return `bottom: ${ topVal }; inset-inline-end: ${ leftVal }; top: auto; inset-inline-start: auto;`;
		case 'top-left':
		default:
			return `top: ${ topVal }; inset-inline-start: ${ leftVal }; bottom: auto; inset-inline-end: auto;`;
	}
};

/**
 * Build border-radius CSS declaration for navigation arrow buttons.
 *
 * @param attributes Block attributes.
 * @param device     Target device breakpoint.
 * @return CSS border-radius declaration.
 */
export const buildNavArrowBorderRadius = (
	attributes: CarouselAttributes,
	device: Device
) => {
	const cssStyle =
		attributes[ `navigationArrow${ device }BorderRadiusCssStyle` as const ];
	if ( cssStyle ) {
		return `border-radius: ${ cssStyle };`;
	}

	const obj = attributes[ `navigationArrow${ device }BorderRadius` as const ];
	if ( obj ) {
		return `border-radius: ${ obj.top }px ${ obj.right }px ${ obj.bottom }px ${ obj.left }px;`;
	}

	return 'border-radius: 50px 50px 50px 50px;';
};
