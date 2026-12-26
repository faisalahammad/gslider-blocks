import { preInitDeclarations } from './styling/helpers';
import type { Device, ImageSliderAttributes } from './types';

/**
 * The height of a vertical slider in the preview, and what it is made of. The
 * canvas can be narrower than the previewed device, where the media queries
 * would take the height of another device.
 *
 * @param attributes Block attributes of a vertical slider.
 * @param device     The previewed device.
 * @return CSS custom properties. Without a height of this device, the stylesheet
 *         decides.
 */
const previewSize = (
	attributes: ImageSliderAttributes,
	device: Device
): Record< string, string > => ( {
	'--gslider-vertical-height': 'initial',
	...Object.fromEntries(
		preInitDeclarations( attributes, device )
			.split( ';' )
			.filter( ( declaration ) => declaration.trim() )
			.map( ( declaration ) =>
				declaration.split( ':' ).map( ( part ) => part.trim() )
			)
	),
} );

export default previewSize;
