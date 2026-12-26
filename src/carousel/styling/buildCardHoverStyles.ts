/**
 * Card hover animations of the shared animation control
 * (`@Components/animation-control`) for any carousel card: lift, zoom,
 * lift + zoom, pop, shadow depth and border glow.
 *
 * The same presets as Post Carousel's, with two differences for new blocks:
 * a card also shows its hover state while a link or button inside it has
 * focus (`:focus-within`; StyleGenerator drops `:has()` from block styles),
 * and nothing moves for people who ask for reduced motion.
 * Post Carousel keeps its own builder (`buildCardMediaStyles.js`) for now.
 */

import type { CardHoverAttributes } from '../types';

/** Hover animations the control offers. */
export const CARD_HOVER_ANIMATIONS = [
	'lift',
	'zoom',
	'lift-zoom',
	'pop',
	'shadow-depth',
	'border-glow',
];

const SHADOW =
	'box-shadow: 0 20px 40px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.08);';

/**
 * Declarations of the active card for one preset.
 *
 * @param animation Preset.
 * @param duration  Pop duration in ms.
 * @return Declarations.
 */
const activeDeclarations = ( animation: string, duration: number ) => {
	switch ( animation ) {
		case 'lift':
			return `transform: translateY(var(--card-hover-lift)); ${ SHADOW }`;
		case 'zoom':
			return 'transform: scale(var(--card-hover-scale));';
		case 'lift-zoom':
			return `transform: translateY(var(--card-hover-lift)) scale(var(--card-hover-scale)); ${ SHADOW }`;
		case 'pop':
			return `animation: gsliderPop ${ duration }ms ease-in-out;`;
		case 'shadow-depth':
			return 'transform: translateY(var(--card-hover-lift)); box-shadow: 0 20px 25px -5px var(--card-hover-shadow-color), 0 10px 10px -5px var(--card-hover-shadow-color);';
		case 'border-glow':
			return 'border-color: var(--card-hover-glow-color); box-shadow: 0 0 var(--card-hover-glow-size) var(--card-hover-glow-color);';
	}
	return '';
};

/**
 * Hover animation CSS for a card.
 *
 * @param attributes Block attributes with the animation control's keys.
 * @param card       Card selector, such as `.wrapper .my-card`.
 * @return CSS rules, or an empty string without a hover animation.
 */
export const buildCardHoverStyles = (
	attributes: CardHoverAttributes,
	card: string
) => {
	const animation = attributes.cardHoverAnimation;
	if ( ! CARD_HOVER_ANIMATIONS.includes( animation ) ) {
		return '';
	}
	const duration =
		parseInt(
			attributes.cardHoverAnimationDuration?.Desktop as string,
			10
		) || 300;
	const active = activeDeclarations( animation, duration );

	return `
		${ card } {
			--card-hover-lift: -${
				parseFloat(
					( attributes.cardHoverLift?.Desktop ?? 8 ) as string
				) || 0
			}px;
			--card-hover-scale: ${
				parseFloat(
					( attributes.cardHoverScale?.Desktop ?? 1.03 ) as string
				) || 1
			};
			--card-hover-pop-scale: ${
				parseFloat(
					( attributes.cardHoverPopScale?.Desktop ?? 1.06 ) as string
				) || 1
			};
			--card-hover-shadow-color: ${
				attributes.cardHoverShadowColor || 'rgba(0, 0, 0, 0.25)'
			};
			--card-hover-glow-color: ${
				attributes.cardHoverGlowColor || 'rgba(0, 122, 255, 0.5)'
			};
			--card-hover-glow-size: ${
				parseFloat(
					( attributes.cardHoverGlowSize?.Desktop ?? 15 ) as string
				) || 0
			}px;
		}
		@media (prefers-reduced-motion: no-preference) {
			${ card } {
				transition: transform ${ duration }ms ease-out, box-shadow ${ duration }ms ease-out, border-color ${ duration }ms ease-out;
			}
			${ card }:focus-within { ${ active } }
		}
		@media (prefers-reduced-motion: no-preference) and (hover: hover) {
			${ card }:hover { ${ active } }
		}
	`;
};

export default buildCardHoverStyles;
