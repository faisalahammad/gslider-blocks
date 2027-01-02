import { Fragment } from '@wordpress/element';
import type { Ref } from 'react';
import { contentLayout } from '../caseLayout';
import { isCarousel } from '../carouselSettings';
import shownComparisons from '../shownComparisons';
import type { BeforeAfterAttributes } from '../types';
import withoutHidden, { canShowContent } from '../withoutHidden';
import CaseContent from './CaseContent';
import type { CaseFields } from './CaseContent';
import Comparison from './Comparison';
import type { ComparisonProps } from './Comparison';

interface CaseProps extends ComparisonProps {
	attributes: ComparisonProps[ 'attributes' ] &
		Partial<
			Pick<
				BeforeAfterAttributes,
				| 'contentLayout'
				| 'caseTitleTag'
				| 'splitReverse'
				| 'collectionLayout'
			>
		>;
	/**
	 * The canvas passes them, empty in a block that is not selected. Its case
	 * element is always there: a figure that moves into another element would
	 * load its images again and lose the divider.
	 */
	fields?: CaseFields;
	/** The element of one of several cases. */
	caseRef?: Ref< HTMLDivElement >;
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
 * @param props.caseName   Its name, when it is one of several cases.
 * @param props.place      Its place then.
 * @param props.caseRef    Gets its element then.
 * @return The case, the figure alone when there is nothing around it, or
 *         nothing without a complete item.
 */
const Case = ( {
	attributes,
	media = {},
	fields,
	caseName,
	place,
	caseRef,
}: CaseProps ) => {
	const [ shown ] = shownComparisons( attributes, media );
	if ( ! shown ) {
		return null;
	}

	const layout = contentLayout( attributes );
	// Called and not drawn: only its result tells whether there is content.
	const content = CaseContent( {
		item: withoutHidden( shown.item, attributes ),
		caseTitleTag: attributes.caseTitleTag,
		fields,
		isHero: layout === 'hero',
	} );
	const isAlone = ! content && ! fields;
	// Not empty for the canvas: the stage stays when the last text goes.
	const part = <Fragment key="content">{ content }</Fragment>;
	// With every text switched off none can come: the picture is the one of the page.
	const isHero =
		layout === 'hero' && ! isAlone && canShowContent( attributes, true );
	const figure = (
		<Comparison
			key="figure"
			attributes={ attributes }
			media={ media }
			overlay={ isHero && part }
			caseName={ caseName }
			place={ place }
		/>
	);
	if ( isAlone && layout !== 'card' && ! caseName ) {
		return figure;
	}

	// The keys keep the figure when the two change places.
	const isInCarousel = !! caseName && isCarousel( attributes );
	const parts = isHero ? [ figure ] : [ figure, part ];
	return (
		<div
			// On the canvas the slide is the element around it, with the buttons.
			className={ `${
				isInCarousel && ! fields ? 'swiper-slide ' : ''
			}gslider-before-after-case` }
			role={ caseName && ! isInCarousel ? 'listitem' : undefined }
			ref={ caseRef }
		>
			{ layout === 'split' && attributes.splitReverse === true
				? parts.reverse()
				: parts }
		</div>
	);
};

export default Case;
