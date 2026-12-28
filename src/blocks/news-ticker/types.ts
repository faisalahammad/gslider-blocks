import type { GlobalAttributes } from '@Carousel/types';
import type { PostRecord } from '@Utils/postHelpers';
import type {
	AttributeValue,
	Device,
	Responsive,
	Taxonomy,
} from '@Utils/types';
import type { AutoplayMethods, SwiperOptions } from 'swiper/types';
import type attributes from './attributes';

export type { Device };

/** CSS properties and their values. */
export type Styles = Record< string, string | undefined >;

export type NewsTickerAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof GlobalAttributes
		? GlobalAttributes[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
} & {
	/** The query panel sets these two. The block does not define them, so they are not saved. */
	useRelatedPostsQuery?: boolean;
	relatedPostsTaxonomy?: string;
};

export type SetAttributes = (
	attributes: Partial< NewsTickerAttributes >
) => void;

export interface EditProps {
	attributes: NewsTickerAttributes;
	setAttributes: SetAttributes;
	clientId: string;
	isSelected: boolean;
}

export type InspectorProps = Pick< EditProps, 'attributes' | 'setAttributes' >;

export type Tab = 'general' | 'styles' | 'advanced';

/** The open panel of each tab, if any. */
export type OpenPanels = Record< Tab, string | null >;

/** Props of a tab of the inspector. */
export interface PanelProps extends InspectorProps {
	/** Previewed device. */
	deviceType: Device;
	openPanel: string | null;
	onTogglePanel: ( panel: string ) => void;
}

export interface EmptyPostsStateProps {
	hasActiveFilters?: boolean;
	onResetFilters?: () => void;
}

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

/** A headline: a post of the REST API, or a sample in the inserter preview. */
export type TickerPost = Omit< PostRecord, 'title' > & {
	/** A string in the preview. */
	title?: PostRecord[ 'title' ] | string;
	link?: string;
};

/** What the marquee reads. */
export interface MarqueeSettings {
	/** Pixels per second. */
	marqueeSpeed?: Partial< Responsive< number > >;
	pauseOnHover?: boolean;
}

/** What the typewriter reads. */
export interface TypewriterSettings {
	/** Milliseconds for one letter. */
	typeSpeed?: Partial< Responsive< number > >;
	/** Milliseconds a whole headline stays. */
	delay?: Partial< Responsive< number > >;
	pauseOnHover?: boolean;
}

/** The settings of any style. The styles `step` and `vertical` are a Swiper. */
export type TickerSettings = SwiperOptions &
	MarqueeSettings &
	TypewriterSettings;

/** One headline of the typewriter. */
export interface Headline {
	item: Element;
	text: string;
	/** Where the letters go. */
	typed: Element;
}

/** The autoplay of an older Swiper, with the step that ends its own pause. */
export type OlderAutoplay = AutoplayMethods & { run?: () => void };
