import type { ShadowValues } from '@Components/box-shadow-control';
import type { CarouselAttributes, GlobalAttributes } from '@Carousel/types';
import type { AttributeValue, Device } from '@Utils/types';
import type { ReactNode } from 'react';
import type attributes from './attributes';

export type { Device };

/** What the controls save where the default does not tell it. */
interface SavedValues {
	deviceType: Device;
	postCardBoxShadowValues: ShadowValues;
	postCardBoxShadowHoverValues: ShadowValues;
	imageBoxShadowValues: ShadowValues;
	imageBoxShadowHoverValues: ShadowValues;
	postCategoryBoxShadowValues: ShadowValues;
	postCategoryBoxShadowHoverValues: ShadowValues;
	postTagBoxShadowValues: ShadowValues;
	postTagBoxShadowHoverValues: ShadowValues;
	readMoreButtonBoxShadowValues: ShadowValues;
	readMoreButtonBoxShadowHoverValues: ShadowValues;
	readMoreButtonIconBoxShadowValues: ShadowValues;
	readMoreButtonIconBoxShadowHoverValues: ShadowValues;
	/** `null` once the image is removed. */
	readMoreButtonIconImageUrl: string | null;
	readMoreButtonIconImageAlt: string | null;
	readMoreButtonIconImageID: string | number | null;
}

export type PostCarouselAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof SavedValues
		? SavedValues[ Name ]
		: Name extends keyof GlobalAttributes
		? GlobalAttributes[ Name ]
		: Name extends keyof CarouselAttributes
		? CarouselAttributes[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
};

export interface GridSwiperWrapperProps {
	/** Whether the block uses the Overlay Grid layout. */
	isGridLayout: boolean;
	/** Posts on one Overlay Grid page. */
	pageSize: number;
	/** One rendered card per post. */
	children: ReactNode;
}

/** The values a preset sets. */
export type PresetStyles = Partial< PostCarouselAttributes >;

/** A preset as the picker and the toolbar menu show it. */
export interface Preset {
	value: string;
	label: string;
	description: string;
	isDefault?: boolean;
	/** The thumbnail. */
	preview: ReactNode;
	styles: PresetStyles;
	/** The same values as a list. `label` is the name of an attribute. */
	attributes: { label: string; value: unknown }[];
}

/** What decides the place of the category and tag labels, without the prefix. */
export type LabelAttribute =
	| `${ Device }MarginCssStyle`
	| `Item${ Device }PaddingCssStyle`
	| 'NormalBackgroundType'
	| 'NormalClassicColor'
	| 'Border'
	| 'BoxShadowCssValue';
