import type { ReactNode } from 'react';
import type { SweepAttributes } from '../../sweepPath';
import type { BeforeAfterAttributes, Side } from '../../types';

/** What the part of a type gets to print. */
export interface StageProps {
	/** Both images. */
	images: ReactNode;
	/** The label of each side, or `null` when the labels are off. */
	labels: Record< Side, string > | null;
	/** The name of each side, also while the labels are off. */
	words: Record< Side, string >;
	/** The mark over both images. It goes after the labels, which its style looks for. */
	watermark: ReactNode;
	/** Start position on the desktop, in percent. The script puts in the one of a smaller screen. */
	start: number;
	/** Value text with `{value}` in it. */
	valueText: string;
	attributes: Partial<
		Pick<
			BeforeAfterAttributes,
			'handleShape' | 'handleIcon' | 'switchMode' | 'showPauseButton'
		>
	> &
		SweepAttributes;
}
