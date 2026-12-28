import type { GlobalAttributes } from '@Carousel/types';
import type { AttributeValue, Responsive } from '@Utils/types';
import type { AutoplayMethods, SwiperOptions } from 'swiper/types';
import type attributes from './attributes';

/** CSS properties and their values. */
export type Styles = Record< string, string | undefined >;

export type NewsTickerAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof GlobalAttributes
		? GlobalAttributes[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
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
