import type { ReactNode } from 'react';
import type { SweepAttributes } from '../../sweepPath';
import type { BeforeAfterAttributes, ImageSide, Side } from '../../types';

/** What the part of a type gets to print. */
export interface StageProps {
	/** The images of the type, and the button that opens them large. */
	images: ReactNode;
	/** That button alone, or `false` without it. */
	expandButton: ReactNode;
	/** The image of one side alone. */
	image: ( side: Side ) => ReactNode;
	/** Width and height of the after image, as `aspect-ratio` takes them. Empty when they are not known. */
	ratio: string;
	/** The label of each side, or `null` when the labels are off. */
	labels: Record< ImageSide, string > | null;
	/** The name of each side, also while the labels are off. */
	words: Record< ImageSide, string >;
	/** The labels the author typed, empty for the translated words. */
	typedLabels: Record< Side, string >;
	/** The mark over the images. It goes after the labels, which its style looks for. */
	watermark: ReactNode;
	/** What the script of two videos reads from the frame. */
	frameData: Record< string, string | undefined >;
	/** What `caseName()` gives, for the names of the controls. Only with several cases. */
	caseName?: string;
	/** Start position on the desktop, in percent. The script puts in the one of a smaller screen. */
	start: number;
	/** Value text with `{value}` in it. */
	valueText: string;
	attributes: Partial<
		Pick<
			BeforeAfterAttributes,
			| 'handleShape'
			| 'handleIcon'
			| 'switchMode'
			| 'showPauseButton'
			| 'swapSides'
		>
	> &
		SweepAttributes;
}
