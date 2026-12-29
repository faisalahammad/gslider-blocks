import { isCard } from '../caseLayout';
import shownComparison from '../shownComparison';
import type { BeforeAfterAttributes } from '../types';
import CaseContent from './CaseContent';
import type { CaseFields } from './CaseContent';
import Comparison from './Comparison';
import type { ComparisonProps } from './Comparison';

interface CaseProps extends ComparisonProps {
	attributes: ComparisonProps[ 'attributes' ] &
		Partial<
			Pick< BeforeAfterAttributes, 'contentLayout' | 'caseTitleTag' >
		>;
	/**
	 * The canvas passes them, empty in a block that is not selected. Its case
	 * element is always there: a figure that moves into another element would
	 * load its images again and lose the divider.
	 */
	fields?: CaseFields;
}

/**
 * The comparison with its content, as the page shows it. The markup cases check
 * that BeforeAfterRenderer prints the same. It has no hook, so that a test can
 * print it.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.media      What the media library knows about the images.
 * @param props.fields     What is typed on the canvas.
 * @return The case, the figure alone when there is nothing around it, or
 *         nothing without a complete item.
 */
const Case = ( { attributes, media = {}, fields }: CaseProps ) => {
	const shown = shownComparison( attributes, media );
	if ( ! shown ) {
		return null;
	}

	const figure = <Comparison attributes={ attributes } media={ media } />;
	// Called and not drawn: only its result tells whether there is content.
	const content = CaseContent( {
		item: shown.item,
		caseTitleTag: attributes.caseTitleTag,
		fields,
	} );
	return content || fields || isCard( attributes.contentLayout ) ? (
		<div className="gslider-before-after-case">
			{ figure }
			{ content }
		</div>
	) : (
		figure
	);
};

export default Case;
