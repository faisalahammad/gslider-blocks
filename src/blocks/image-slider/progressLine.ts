import type { ImageSliderAttributes } from './types';

/**
 * Whether the slider has the autoplay progress line. The only place of this
 * rule.
 *
 * @param attributes                      Block attributes.
 * @param attributes.autoplay             Whether the slider moves on its own.
 * @param attributes.showAutoplayProgress Whether the line is on.
 * @return True when it has one.
 */
const showsProgressLine = ( {
	autoplay,
	showAutoplayProgress,
}: Partial<
	Pick< ImageSliderAttributes, 'autoplay' | 'showAutoplayProgress' >
> ): boolean => autoplay === true && showAutoplayProgress === true;

export default showsProgressLine;
