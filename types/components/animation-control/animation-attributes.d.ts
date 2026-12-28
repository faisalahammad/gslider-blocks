import type { Responsive } from '@Utils/types';

interface Definition< Default > {
	type: string;
	default: Default;
}

export const animationAttributes: {
	cardEntranceAnimation: Definition< string >;
	cardEntranceAnimationDuration: Definition< Responsive< string > >;
	cardEntranceAnimationDelay: Definition< Responsive< string > >;
	cardEntranceAnimationOffset: Definition< Responsive< string > >;
	cardEntranceAnimationEasing: Definition< string >;
	enableStaggerAnimation: Definition< boolean >;
	cardStaggerDelay: Definition< Responsive< string > >;
	cardHoverAnimation: Definition< string >;
	cardHoverAnimationDuration: Definition< Responsive< string > >;
	cardHoverLift: Definition< Responsive< string > >;
	cardHoverScale: Definition< Responsive< string > >;
	cardHoverPopScale: Definition< Responsive< string > >;
	cardHoverShadowColor: Definition< string >;
	cardHoverGlowColor: Definition< string >;
	cardHoverGlowSize: Definition< Responsive< string > >;
	enableCardTilt: Definition< boolean >;
	cardTiltMaxAngle: Definition< Responsive< string > >;
	cardTiltPerspective: Definition< Responsive< string > >;
	cardTiltHoverScale: Definition< Responsive< string > >;
	cardTiltTransitionSpeed: Definition< Responsive< string > >;
};
