import type { ShadowValues } from '@Components/box-shadow-control';
import type { Swiper } from 'swiper/types';
import type { AttributeValue, Device, Responsive } from '@Utils/types';
import type carouselAttributes from './attributes/carouselAttributes';
import type globalAttributes from './attributes/globalAttributes';

/** What the controls save where the default does not tell it. */
interface SavedValues {
	navigationArrowBoxShadowValues: ShadowValues;
	navigationArrowBoxShadowHoverValues: ShadowValues;
	/** `null` once an image is removed. */
	navigationArrowsIconLeftImageUrl: string | null;
	navigationArrowsIconLeftImageAlt: string | null;
	navigationArrowsIconLeftImageID: string | number | null;
	navigationArrowsIconRightImageUrl: string | null;
	navigationArrowsIconRightImageAlt: string | null;
	navigationArrowsIconRightImageID: string | number | null;
}

type SharedAttributes = {
	[ Name in keyof typeof carouselAttributes ]: Name extends keyof SavedValues
		? SavedValues[ Name ]
		: AttributeValue< ( typeof carouselAttributes )[ Name ] >;
};

/** The attributes the shared code reads. A block has more of its own. */
export type CarouselAttributes = SharedAttributes & {
	blockId: string;
	deviceType: Device;
	equalHeight: boolean;
	showNavigation: Responsive< boolean >;
	showPagination: Responsive< boolean >;
	paginationPositionType: string;
	/** Only a block that can highlight the middle card has it. */
	enableSpotlight?: boolean;
};

interface GlobalSavedValues {
	globalBoxShadowValues: ShadowValues;
	globalBoxShadowHoverValues: ShadowValues;
	/** `null` for a device whose image was removed. */
	globalNormalBackgroundImageUrl: Responsive< string | null >;
	globalHoverBackgroundImageUrl: Responsive< string | null >;
}

/**
 * The attributes of the Advanced tab, which every block has. The switch for the
 * schema markup is not in the tab, and not every block has it.
 */
export type GlobalAttributes = {
	[ Name in Exclude<
		keyof typeof globalAttributes,
		'enableSchemaMarkup'
	> ]: Name extends keyof GlobalSavedValues
		? GlobalSavedValues[ Name ]
		: AttributeValue< ( typeof globalAttributes )[ Name ] >;
} & { deviceType: Device };

/** Props of every panel of the shared inspector. */
export interface PanelProps {
	attributes: CarouselAttributes;
	setAttributes: ( attributes: Partial< CarouselAttributes > ) => void;
	/** Active responsive viewport. */
	deviceType: Device;
	isOpen: boolean;
	onToggle: () => void;
}

/** What the block's own layout fixes about a slide (see carouselEffect.ts). */
export interface SlideLayout {
	paged?: boolean;
	stage?: boolean;
}

/** A number for each device; a control may save it as a string. */
export type PerDevice = Partial< Responsive< string | number > >;

/** What the direction, the mode and the layout of a carousel come to. */
export interface ResolvedCarousel {
	direction?: string;
	mode?: string;
	/** Whether the slides are centred or a spotlight. */
	centered?: boolean;
	/** Post Carousel layout, if any. */
	layoutMode?: string;
}

/** The `.swiper` element. Swiper puts its instance on it. */
export type SwiperElement = HTMLElement & { swiper?: Swiper };

export type State = 'Normal' | 'Hover';

/** Attributes of the background control, with any prefix. */
export interface BackgroundAttributes {
	[ type: `${ string }BackgroundType` ]: string | undefined;
	[ color: `${ string }ClassicColor` ]: string | undefined;
	[ gradient: `${ string }GradientColor` ]: string | undefined;
	[ gradient: `${ string }CustomGradientInputValue` ]: string | undefined;
	[ isCustom: `${ string }CustomGradientSwitcher` ]: boolean | undefined;
	/** `null` for a device whose image was removed. */
	[ url: `${ string }BackgroundImageUrl` ]:
		| Responsive< string | null >
		| undefined;
	[ position: `${ string }BackgroundImagePosition` ]:
		| Responsive< { x: number; y: number } >
		| undefined;
	[ attachment: `${ string }BackgroundImageAttachment` ]:
		| Responsive< string >
		| undefined;
	[ repeat: `${ string }BackgroundImageRepeat` ]:
		| Responsive< string >
		| undefined;
	[ size: `${ string }BackgroundImageSize` ]:
		| Responsive< string >
		| undefined;
}

/** Attributes of the typography control, with any prefix. */
export interface TypographyAttributes {
	[ family: `${ string }FontFamily` ]: string | undefined;
	[ weight: `${ string }FontWeight` ]: string | undefined;
	[ style: `${ string }FontStyle` ]: string | undefined;
	[ transform: `${ string }TextTransform` ]: string | undefined;
	[ decoration: `${ string }TextDecoration` ]: string | undefined;
	[ size: `${ string }FontSize` ]: Responsive< string > | undefined;
	[ units: `${ string }FontSizeUnits` ]: Responsive< string > | undefined;
	[ height: `${ string }LineHeight` ]: Responsive< string > | undefined;
	[ units: `${ string }LineHeightUnits` ]: Responsive< string > | undefined;
	[ spacing: `${ string }LetterSpacing` ]: Responsive< string > | undefined;
	[ units: `${ string }LetterSpacingUnits` ]:
		| Responsive< string >
		| undefined;
	[ spacing: `${ string }WordSpacing` ]: Responsive< string > | undefined;
	[ units: `${ string }WordSpacingUnits` ]: Responsive< string > | undefined;
}

/** Attributes of the hover animation of a card. */
export interface CardHoverAttributes {
	cardHoverAnimation: string;
	cardHoverAnimationDuration?: Responsive< string >;
	cardHoverLift?: Responsive< string >;
	cardHoverScale?: Responsive< string >;
	cardHoverPopScale?: Responsive< string >;
	cardHoverShadowColor?: string;
	cardHoverGlowColor?: string;
	cardHoverGlowSize?: Responsive< string >;
}

export type { Device, Responsive };
