/* eslint-disable import/no-unresolved */
import linkRel from '@Carousel/linkRel';
import type { ImageSliderAttributes, SliderImage } from './types';

const trimmed = ( value: unknown ) =>
	typeof value === 'string' ? value.trim() : '';

/**
 * The button of a slide. It needs a text and a link. The only place of this
 * rule. What it returns is saved in posts.
 *
 * @param attributes                    Block attributes.
 * @param attributes.enableSlideButtons Whether slides can have one.
 * @param item                          The slide's own item.
 * @return The text and the attributes of the link, or null without a button.
 */
const slideButton = (
	{ enableSlideButtons }: Pick< ImageSliderAttributes, 'enableSlideButtons' >,
	item: SliderImage
) => {
	const text = trimmed( item.buttonText );
	const href = trimmed( item.buttonLink );
	if ( ! enableSlideButtons || ! text || ! href ) {
		return null;
	}
	return {
		text,
		link: {
			href,
			target: item.buttonTargetLink ? '_blank' : undefined,
			rel: linkRel( {
				newTab: item.buttonTargetLink,
				nofollow: item.buttonNofollow,
				sponsored: item.buttonSponsored,
			} ),
		},
	};
};

export default slideButton;
