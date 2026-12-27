import type { ImageSliderAttributes, Responsive } from '../types';

/**
 * The shape of the box around the pictures of a new slider: on a phone that of
 * a photo. With the height of the stylesheet alone a wide photo has much empty
 * room above and below it there. A wider shape would make an upright photo too
 * small. Nothing is cut off, as the image fit stays.
 */
export const PHONE_SHAPE: Responsive< string > = {
	Desktop: '',
	Tablet: '',
	Mobile: '4/3',
};

/**
 * What a slider gets with its first pictures: the preset Standard, which is how
 * it looks anyway, so that the picker marks it. The defaults of the attributes
 * have to stay as they are: posts leave them out, and an older slider has no
 * preset.
 *
 * @param attributes Block attributes.
 * @return Attributes to set, none if the slider has pictures or a preset. A size
 *         that is set stays.
 */
export const firstPicturesPreset = (
	attributes: Partial< ImageSliderAttributes >
): Partial< ImageSliderAttributes > => {
	const { images, presetStyle, imageAspectRatio, layoutHeight } = attributes;
	if ( images?.length || presetStyle ) {
		return {};
	}
	const isSet = ( value?: Partial< Responsive< string > > ) =>
		Object.values( value ?? {} ).some( Boolean );
	return {
		presetStyle: 'standard',
		...( ! isSet( imageAspectRatio ) &&
			! isSet( layoutHeight ) && { imageAspectRatio: PHONE_SHAPE } ),
	};
};
