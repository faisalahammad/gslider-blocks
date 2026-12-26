import type { SliderImage } from '../types';

export interface SlideButtonValues {
	text: string;
	link: string;
	newTab: boolean;
	nofollow: boolean;
	sponsored: boolean;
}

/**
 * Sets or removes the button of one slide. The slide is found by its place,
 * because a slide can have no ID.
 *
 * @param images The slides.
 * @param index  Place of the slide.
 * @param values What the button gets, or null to remove it.
 * @return The slides with the change. The other slides are the same objects.
 */
const applySlideButton = (
	images: SliderImage[],
	index: number,
	values: SlideButtonValues | null
): SliderImage[] =>
	images.map( ( image, i ) => {
		if ( i !== index ) {
			return image;
		}
		const {
			buttonText,
			buttonLink,
			buttonTargetLink,
			buttonNofollow,
			buttonSponsored,
			...others
		} = image;
		return values
			? {
					...others,
					buttonText: values.text.trim(),
					buttonLink: values.link.trim(),
					buttonTargetLink: values.newTab,
					buttonNofollow: values.nofollow,
					buttonSponsored: values.sponsored,
			  }
			: others;
	} );

export default applySlideButton;
