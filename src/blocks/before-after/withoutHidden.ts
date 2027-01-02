import type textSwitchAttributes from './attributes/textSwitchAttributes';
import type { ComparisonItem } from './types';

/** The switches of the texts. */
export type TextSwitches = Partial<
	Record< keyof typeof textSwitchAttributes, boolean >
>;

/**
 * Whether the switches leave anything that can stand beside the picture or over
 * it. The details do not show over it.
 *
 * @param switches Block attributes.
 * @param isHero   Whether the content is over the picture.
 * @return False when every part is switched off.
 */
export const canShowContent = ( switches: TextSwitches, isHero: boolean ) =>
	[
		switches.showEyebrow,
		switches.showTitle,
		switches.showText,
		isHero ? false : switches.showDetails,
		switches.showButton,
	].some( ( isOn ) => isOn !== false );

/**
 * Empties each text that the author has switched off, as
 * BeforeAfterRenderer::without_hidden() does. What is left prints as if the text
 * was never there.
 *
 * @param item     The comparison, with every key.
 * @param switches Block attributes.
 * @return The comparison to show. Never store it: the texts would be lost.
 */
const withoutHidden = (
	item: ComparisonItem,
	switches: TextSwitches
): ComparisonItem => ( {
	...item,
	...( switches.showCaption === false && { captionHtml: '' } ),
	...( switches.showCredits === false && {
		beforeCredit: '',
		middleCredit: '',
		afterCredit: '',
	} ),
	...( switches.showEyebrow === false && { eyebrow: '' } ),
	...( switches.showTitle === false && { title: '' } ),
	...( switches.showText === false && { textHtml: '' } ),
	...( switches.showDetails === false && { details: [] } ),
	...( switches.showButton === false && { buttonText: '' } ),
} );

export default withoutHidden;
