import type { ShadowValues } from '@Components/box-shadow-control';
import type { CarouselAttributes, GlobalAttributes } from '@Carousel/types';
import type { AttributeValue, Device, Responsive } from '@Utils/types';
import type attributes from './attributes';

export type { Device, Responsive };

/** A place in an image, in percent from its left and its top edge. */
export interface Focus {
	x: number;
	y: number;
}

/** One fact of a case, such as Duration and 2 weeks. */
export interface Detail {
	label: string;
	value: string;
}

/** One comparison. */
export interface ComparisonItem {
	id: string;
	/** 0 without an attachment. */
	beforeId: number;
	beforeUrl: string;
	beforeAlt: string;
	beforeFocus: Focus;
	beforeCredit: string;
	/** A video file, which shows once both sides have one. */
	beforeVideoUrl: string;
	/** Only the type `three` shows it. 0 without an attachment. */
	middleId: number;
	middleUrl: string;
	middleAlt: string;
	middleFocus: Focus;
	middleCredit: string;
	/** 0 without an attachment. */
	afterId: number;
	afterUrl: string;
	afterAlt: string;
	afterFocus: Focus;
	afterCredit: string;
	afterVideoUrl: string;
	captionHtml: string;
	eyebrow: string;
	title: string;
	textHtml: string;
	details: Detail[];
	buttonText: string;
	buttonUrl: string;
	buttonNewTab: boolean;
	buttonNofollow: boolean;
	buttonSponsored: boolean;
	/** Names, for the filter over a grid. */
	categories: string[];
}

/** Which of the two images. */
export type Side = 'before' | 'after';

/** Which image of a comparison that can have three. */
export type ImageSide = Side | 'middle';

/** What the default of an attribute does not tell. */
interface SavedValues {
	items: ComparisonItem[];
	/** The control stores a string, the default is a number. */
	startPosition: Responsive< string | number >;
	autoSweepSpeed: Responsive< string | number >;
	sideGap: Responsive< string | number >;
	spotlightSize: Responsive< string | number >;
	filterAmount: Responsive< string | number >;
	splitMediaWidth: Responsive< string | number >;
	splitGap: Responsive< string | number >;
	heroContentWidth: Responsive< string | number >;
	gridColumns: Responsive< string | number >;
	casesGap: Responsive< string | number >;
	frameBoxShadowValues: ShadowValues;
}

export type BeforeAfterAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof SavedValues
		? SavedValues[ Name ]
		: Name extends keyof GlobalAttributes
		? GlobalAttributes[ Name ]
		: Name extends keyof CarouselAttributes
		? CarouselAttributes[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
};

export type SetAttributes = (
	attributes: Partial< BeforeAfterAttributes >
) => void;

export interface EditProps {
	attributes: BeforeAfterAttributes;
	setAttributes: SetAttributes;
	clientId: string;
	isSelected: boolean;
}

export type InspectorProps = Pick< EditProps, 'attributes' | 'setAttributes' >;

/** Props of a panel of the inspector. */
export interface PanelProps extends InspectorProps {
	/** Which case the canvas has selected, from 0. */
	selectedCase?: number;
	openPanel: string | null;
	onTogglePanel: ( panel: string ) => void;
}
