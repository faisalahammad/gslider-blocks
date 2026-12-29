/**
 * The frame of the images: its ratio. The layout of a frame with a ratio is in
 * the stylesheet, under the classes of `wrapperProps()`.
 */

/* eslint-disable import/no-unresolved */
import {
	frameDeclarations,
	resolveByDevice,
} from '@Carousel/styling/mediaFrame';
import { compareTypeOf } from '../compareTypes/features';
import type { BeforeAfterAttributes, Device } from '../types';

/** The device whose rules a smaller one has too. */
const LARGER: Record< Device, Device | null > = {
	Desktop: null,
	Tablet: 'Desktop',
	Mobile: 'Tablet',
};

/**
 * The rules for the frame on one device.
 *
 * @param attributes             Block attributes.
 * @param attributes.blockId
 * @param attributes.aspectRatio
 * @param attributes.compareType
 * @param device                 `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty for the ratio of a larger device.
 */
export const buildImageStyles = (
	{ blockId, aspectRatio, compareType }: BeforeAfterAttributes,
	device: Device
) => {
	// There each image has the ratio, not the frame around both.
	if ( compareTypeOf( compareType ) === 'sideBySide' ) {
		return '';
	}
	const ratios = resolveByDevice( aspectRatio );
	const larger = LARGER[ device ];
	const ratio = frameDeclarations( ratios[ device ] );
	return ratio && ( ! larger || ratios[ device ] !== ratios[ larger ] )
		? `.${ blockId }.gslider-before-after-wrapper .gslider-before-after-frame { ${ ratio } }`
		: '';
};
