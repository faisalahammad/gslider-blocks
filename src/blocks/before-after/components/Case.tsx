import { Fragment } from '@wordpress/element';
import { contentLayout } from '../caseLayout';
import shownComparison from '../shownComparison';
import type { BeforeAfterAttributes } from '../types';
import CaseContent from './CaseContent';
import type { CaseFields } from './CaseContent';
import Comparison from './Comparison';
import type { ComparisonProps } from './Comparison';

interface CaseProps extends ComparisonProps {
	attributes: ComparisonProps[ 'attributes' ] &
		Partial<
			Pick<
				BeforeAfterAttributes,
				'contentLayout' | 'caseTitleTag' | 'splitReverse'
			>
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

	const layout = contentLayout( attributes );
	// Called and not drawn: only its result tells whether there is content.
	const content = CaseContent( {
		item: shown.item,
		caseTitleTag: attributes.caseTitleTag,
		fields,
		isHero: layout === 'hero',
	} );
	const isAlone = ! content && ! fields;
	// Not empty for the canvas: the stage stays when the last text goes.
	const part = <Fragment key="content">{ content }</Fragment>;
	const isHero = layout === 'hero' && ! isAlone;
	const figure = (
		<Comparison
			key="figure"
			attributes={ attributes }
			media={ media }
			overlay={ isHero && part }
		/>
	);
	if ( isAlone && layout !== 'card' ) {
		return figure;
	}

	// The keys keep the figure when the two change places.
	const parts = isHero ? [ figure ] : [ figure, part ];
	return (
		<div className="gslider-before-after-case">
			{ layout === 'split' && attributes.splitReverse === true
				? parts.reverse()
				: parts }
		</div>
	);
};

export default Case;
