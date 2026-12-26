import type { ReactElement } from 'react';
import type { Device, Responsive } from '@Utils/types';

interface FocalPoint {
	x: number;
	y: number;
}

interface NormalBackground {
	normalBackgroundType?: string;
	setNormalBackgroundType: ( type: string ) => void;
	normalClassicColor?: string;
	/** Gets no value when the selected swatch is clicked again. */
	setNormalClassicColor: ( color: string | undefined ) => void;
	normalClassicDefaultColor?: string;
	normalClassicColorLabel?: string;
	normalGradientColor?: string | null;
	/** Gets no value when the gradient is cleared. */
	setNormalGradientColor: ( gradient: string | undefined ) => void;
	normalCustomGradientSwitcher?: boolean;
	setNormalCustomGradientSwitcher: ( isCustom: boolean ) => void;
	normalCustomGradientInputValue?: string;
	setNormalCustomGradientInputValue: ( gradient: string ) => void;
}

interface NormalImage {
	/** `null` for a device whose image was removed. */
	normalBackgroundImageUrl: Responsive< string | null >;
	setNormalBackgroundImageUrl: ( url: Responsive< string | null > ) => void;
	normalBackgroundImageAlt?: string | null;
	setNormalBackgroundImageAlt: ( alt: string | null ) => void;
	normalBackgroundImageID?: string | number | null;
	setNormalBackgroundImageID: ( id: number | null ) => void;
	normalBackgroundImagePosition?: Responsive< FocalPoint >;
	setNormalBackgroundImagePosition: (
		position: Responsive< FocalPoint >
	) => void;
	normalBackgroundImageAttachment?: Responsive< string >;
	setNormalBackgroundImageAttachment: (
		attachment: Responsive< string >
	) => void;
	normalBackgroundImageRepeat?: Responsive< string >;
	setNormalBackgroundImageRepeat: ( repeat: Responsive< string > ) => void;
	normalBackgroundImageSize?: Responsive< string >;
	setNormalBackgroundImageSize: ( size: Responsive< string > ) => void;
}

interface HoverBackground {
	hoverBackgroundType?: string;
	setHoverBackgroundType: ( type: string ) => void;
	hoverClassicColor?: string;
	/** Gets no value when the selected swatch is clicked again. */
	setHoverClassicColor: ( color: string | undefined ) => void;
	hoverClassicDefaultColor?: string;
	hoverClassicColorLabel?: string;
	hoverGradientColor?: string | null;
	/** Gets no value when the gradient is cleared. */
	setHoverGradientColor: ( gradient: string | undefined ) => void;
	hoverCustomGradientSwitcher?: boolean;
	setHoverCustomGradientSwitcher: ( isCustom: boolean ) => void;
	hoverCustomGradientInputValue?: string;
	setHoverCustomGradientInputValue: ( gradient: string ) => void;
}

interface HoverImage {
	/** `null` for a device whose image was removed. */
	hoverBackgroundImageUrl: Responsive< string | null >;
	setHoverBackgroundImageUrl: ( url: Responsive< string | null > ) => void;
	hoverBackgroundImageAlt?: string | null;
	setHoverBackgroundImageAlt: ( alt: string | null ) => void;
	hoverBackgroundImageID?: string | number | null;
	setHoverBackgroundImageID: ( id: number | null ) => void;
	hoverBackgroundImagePosition?: Responsive< FocalPoint >;
	setHoverBackgroundImagePosition: (
		position: Responsive< FocalPoint >
	) => void;
	hoverBackgroundImageAttachment?: Responsive< string >;
	setHoverBackgroundImageAttachment: (
		attachment: Responsive< string >
	) => void;
	hoverBackgroundImageRepeat?: Responsive< string >;
	setHoverBackgroundImageRepeat: ( repeat: Responsive< string > ) => void;
	hoverBackgroundImageSize?: Responsive< string >;
	setHoverBackgroundImageSize: ( size: Responsive< string > ) => void;
}

interface ImageCommon {
	isBackgroundImage?: true;
	deviceType: Device;
	/**
	 * Called with names of the control itself, such as
	 * `globalBackgroundImageUrl`, which are no attributes of a block.
	 */
	setAttributes( attributes: object ): void;
}

interface WithoutImage {
	isBackgroundImage: false;
	deviceType?: Device;
	setAttributes?( attributes: object ): void;
}

interface WithoutHover {
	isHover: false;
}

type WithHover = { isHover?: true } & HoverBackground;

type BackgroundControlProps = {
	label?: string;
	backgroundTypeLabel?: string;
} & NormalBackground &
	(
		| ( WithoutImage & ( WithoutHover | WithHover ) )
		| ( ImageCommon &
				NormalImage &
				( WithoutHover | ( WithHover & HoverImage ) ) )
	);

export default function BackgroundControl(
	props: BackgroundControlProps
): ReactElement;
