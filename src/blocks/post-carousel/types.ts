import type { ShadowValues } from '@Components/box-shadow-control';
import type { Sides } from '@Components/responsive-spacing-control';
import type { CarouselAttributes, GlobalAttributes } from '@Carousel/types';
import type {
	AttributeValue,
	Device,
	Responsive,
	Taxonomy,
} from '@Utils/types';
import type { PostRecord } from '@Utils/postHelpers';
import type { ReactNode, RefObject } from 'react';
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

export type SetAttributes = (
	attributes: Partial< PostCarouselAttributes >
) => void;

export interface InspectorProps {
	attributes: PostCarouselAttributes;
	setAttributes: SetAttributes;
}

export interface EditProps extends InspectorProps {
	clientId: string;
	isSelected: boolean;
}

/** What the play/pause button of the preview chose; `null` follows the selection. */
export type PreviewChoice = 'play' | 'pause' | null;

/** Selectors of the store `core/editor`, which the site editor may not have. */
export interface EditorSelectors {
	getCurrentPostId?: () => string | number | null;
	getEditedPostAttribute?: (
		name: 'categories' | 'tags'
	) => number[] | undefined;
	getCurrentPostType?: () => string | null;
}

/** Selectors of the store `core`. */
export interface CoreSelectors {
	getTaxonomies?: () => Taxonomy[] | null;
}

export type Tab = 'general' | 'styles' | 'advanced';

/** The open panel of each tab, if any. */
export type OpenPanels = Record< Tab, string | null >;

/** Props of a panel of the inspector. */
export interface PanelProps extends InspectorProps {
	/** Previewed device. */
	deviceType: Device;
	isOpen: boolean;
	onToggle: () => void;
}

export interface ContentOrderPanelProps extends PanelProps {
	/** Card parts in the stored order. */
	normalizedContentOrder: string[];
}

export interface TaxonomyStylePanelProps extends PanelProps {
	title: string;
	/** What the names of its attributes start with. */
	prefix: 'postCategory' | 'postTag';
}

/** Props of a tab of the inspector. */
export interface TabProps extends InspectorProps {
	/** Previewed device. */
	deviceType: Device;
	/** The open panel, if any. */
	openPanel: string | null;
	onTogglePanel: ( panel: string ) => void;
}

export interface GeneralTabProps extends TabProps {
	/** Card parts in the stored order. */
	normalizedContentOrder: string[];
}

/** The attributes the spacing controls save, by name: four sides, or units. */
export type SpacingValues = Record<
	string,
	( Partial< Sides > & Partial< Responsive< string > > ) | undefined
>;

export type HeroHeight =
	| 'heroHeightDesktop'
	| 'heroHeightTablet'
	| 'heroHeightMobile';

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

export interface EmptyPostsStateProps {
	hasActiveFilters?: boolean;
	onResetFilters?: () => void;
}

export interface SkeletonLoaderProps {
	postLayoutMode?: string;
	columns?: number;
	gap?: string | number;
	heroHeight?: number;
	newsroomWidth?: number;
}

export interface NewsroomQueueProps {
	posts: PostRecord[] | null;
	/** The element of the queue's own Swiper. */
	queueRef: RefObject< HTMLDivElement >;
	onSelectIndex: ( index: number ) => void;
	/** -1 where Swiper marks the active slide itself. */
	activeIndex?: number;
	showReadingTime?: boolean;
	/** `newsroom` or `thumbs`. */
	variant?: string;
}

export interface PostCardProps {
	post: PostRecord;
	attributes: PostCarouselAttributes;
	activeLayoutMode: string;
	isGridLayout: boolean;
	isEqualHeight: boolean;
	isCardClickable: boolean;
	/** An empty string where no animation is saved. */
	hasEntranceAnimation: string | boolean;
	/** Card parts in the stored order. */
	normalizedContentOrder: string[];
}

/** What the canvas hands to the Swiper of the preview. */
export interface EditorSliderProps {
	attributes: PostCarouselAttributes;
	posts: PostRecord[] | null;
	/** Whether the carousel holds still. */
	isHeld: boolean;
	/** Gets the top offset of centered arrows. */
	setArrowOffset: ( offset: string ) => void;
	activeLayoutMode: string;
	activeCarouselMode: string;
	activeCarouselEffect: string;
	/** `horizontal` or `vertical`. */
	activeCarouselDirection: string;
	isGridLayout: boolean;
	isSpotlightActive: boolean;
	/** Whether the Desktop preview shows the grid of the mobile-only mode. */
	isMobileOnlyDesktop: boolean;
	isEqualHeight: boolean;
	hasThumbStrip: boolean;
	/** An empty string where no animation is saved. */
	hasEntranceAnimation: string | boolean;
	canShowNavigation: boolean;
	canShowPagination: boolean;
	canShowAutoplayProgress: boolean;
	/** `numbers`, `lines`, `scrollbar` or empty. */
	paginationStyle: string;
}

/** A setting of the card tilt: one number, or one for each device. */
export type TiltValue =
	| number
	| Partial< Responsive< string | number > >
	| undefined;
