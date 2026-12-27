import type { ShadowValues } from '@Components/box-shadow-control';
import type { AttributeValue, Device, Responsive } from '@Utils/types';
import type attributes from './attributes';

export type { Device, Responsive };

/** CSS properties and their values. */
export type Styles = Record< string, string | undefined >;

/** One slide. */
export interface SliderImage {
	/**
	 * The attachment, or a made up number for a duplicate. Slides written by
	 * hand or by a script can have none.
	 */
	id?: number;
	url: string;
	alt: string;
	/** Saved with an empty alt, unless the image is a link. */
	altDecorative?: boolean;
	/** Caption or alt were edited in the block. Only the editor reads it. */
	textEdited?: boolean;
	/** Left out of the markup. A slide that is shown has no such key. */
	hidden?: boolean;
	caption?: string;
	link?: string;
	tooltipText?: string;
	/** Its own link, without `#`. A slide without one has no such key. */
	slideHash?: string;
	/**
	 * `youtube`, `vimeo`, `file`, or `html5` for a slide without a video. Slides
	 * of older versions have none.
	 */
	videoSource?: string;
	videoExternalUrl?: string;
	videoExternalId?: string;
	/** The video file. Only a slide with the source `file` has the two. */
	videoFileUrl?: string;
	videoFileId?: number;
	/** `background` for a muted loop. A video a click starts has no such key. */
	videoPlayback?: string;
	/** Its captions, a WebVTT file. Only with the source `file`. */
	videoCaptionsUrl?: string;
	videoCaptionsId?: number;
	/** Language tag, such as `en`. */
	videoCaptionsLang?: string;
	/** Its name in the captions menu of the browser. */
	videoCaptionsLabel?: string;
	/** The button in the caption box. It needs both. See slideButton.ts. */
	buttonText?: string;
	buttonLink?: string;
	/** Opens in a new tab. */
	buttonTargetLink?: boolean;
	buttonNofollow?: boolean;
	buttonSponsored?: boolean;
	/** Over its image, instead of the color of the block. See imageOverlay.ts. */
	overlayColor?: string;
	/** Instead of the image on smaller screens. See deviceImages.tsx. */
	tabletImageUrl?: string;
	tabletImageId?: number;
	mobileImageUrl?: string;
	mobileImageId?: number;
}

/** What the controls save where the default does not tell it. */
interface SavedValues {
	deviceType: Device;
	images: SliderImage[];
	/** Not set in sliders saved before 1.2.5. */
	showPlayPause?: boolean;
	/** Without a default. */
	paginationProgressbarBGActiveColor?: string;
	navigationArrowBoxShadowValues: ShadowValues;
	navigationArrowBoxShadowHoverValues: ShadowValues;
	imageBoxShadowValues: ShadowValues;
	imageBoxShadowHoverValues: ShadowValues;
	globalBoxShadowValues: ShadowValues;
	globalBoxShadowHoverValues: ShadowValues;
	/** `null` once an image is removed. */
	navigationArrowsIconLeftImageUrl: string | null;
	navigationArrowsIconLeftImageAlt: string | null;
	navigationArrowsIconLeftImageID: string | number | null;
	navigationArrowsIconRightImageUrl: string | null;
	navigationArrowsIconRightImageAlt: string | null;
	navigationArrowsIconRightImageID: string | number | null;
	globalNormalBackgroundImageUrl: Responsive< string | null >;
	globalHoverBackgroundImageUrl: Responsive< string | null >;
}

export type ImageSliderAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof SavedValues
		? SavedValues[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
};

/** `null` once an image is removed, which React leaves out of the markup. */
interface PrintedAttributes {
	navigationArrowsIconLeftImageUrl: string;
	navigationArrowsIconRightImageUrl: string;
	navigationArrowsIconLeftImageAlt: string;
	navigationArrowsIconRightImageAlt: string;
}

export interface SaveProps {
	attributes: Omit< ImageSliderAttributes, keyof PrintedAttributes > &
		PrintedAttributes;
}

/** Attributes of the versions before 1.2.2, with one lightbox for all devices. */
export type LegacyAttributes = Omit<
	ImageSliderAttributes,
	'enableLightbox'
> & {
	enableLightbox: boolean;
	/** From the "Additional CSS class(es)" field. */
	className?: string;
};

export interface LegacySaveProps {
	attributes: Omit< LegacyAttributes, keyof PrintedAttributes > &
		PrintedAttributes;
}

export type SetAttributes = (
	attributes: Partial< ImageSliderAttributes >
) => void;

/** A slide the preview goes to after a change. */
export interface ChangedSlide {
	index: number;
	/** Gets the focus back. */
	button?: HTMLElement;
	/** Or the move button for this way, or the other one at an end. */
	moved?: 'earlier' | 'later';
	/** Or this button of the slide that is there now. */
	pressed?: 'delete' | 'duplicate';
}

/** Saves the slides in another order, or one more or less, and shows a slide. */
export type ReorderSlides = (
	images: SliderImage[],
	moved: ChangedSlide
) => void;

type Tab = 'general' | 'styles' | 'advanced';

/** Props of every panel of the inspector. */
export interface PanelProps {
	attributes: ImageSliderAttributes;
	setAttributes: SetAttributes;
	/** The open panel of each tab. */
	openPanels: Record< Tab, string | null >;
	/** Opens a panel, or closes it when it is open. */
	togglePanel: ( tab: Tab, panel: string ) => void;
}
