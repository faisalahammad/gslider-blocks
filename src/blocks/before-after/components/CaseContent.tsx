/* eslint-disable import/no-unresolved */
import type { ReactNode } from 'react';
import linkRel from '@Carousel/linkRel';
import savedText from '@Carousel/savedText';
import captionHtml, { LINK_PROTOCOLS } from '../captionHtml';
import { titleTag } from '../caseLayout';
import { cleanAddress } from '../imageOf';
import stayInEditor from '../stayInEditor';
import type { ComparisonItem } from '../types';

/** What the canvas prints in place of a text, to type it there. */
export interface CaseFields {
	title?: ReactNode;
	text?: ReactNode;
}

const plain = ( text: string ) => savedText( text ).trim();

const buttonOf = ( { buttonText, buttonUrl }: ComparisonItem ) => ( {
	text: plain( buttonText ),
	url: savedText( cleanAddress( buttonUrl, LINK_PROTOCOLS ) ),
} );

/**
 * Whether the page shows the button: it needs a text and an address.
 *
 * @param item The comparison, with every key.
 * @return True with a button.
 */
export const hasCaseButton = ( item: ComparisonItem ) => {
	const { text, url } = buttonOf( item );
	return !! text && !! url;
};

interface CaseContentProps {
	item: ComparisonItem;
	caseTitleTag?: string;
	fields?: CaseFields;
	/** Over the picture, where the details do not show. */
	isHero?: boolean;
}

/**
 * What the author tells about a comparison: only the parts that are filled in,
 * as BeforeAfterRenderer::render_content() prints them.
 *
 * @param props              Component properties.
 * @param props.item         The comparison, with every key.
 * @param props.caseTitleTag Tag of the title.
 * @param props.fields       The fields of a selected block.
 * @param props.isHero       Over the picture, where details alone are no content.
 * @return The content element, or nothing without a part.
 */
const CaseContent = ( {
	item,
	caseTitleTag,
	fields = {},
	isHero = false,
}: CaseContentProps ) => {
	const eyebrow = plain( item.eyebrow );
	const title = plain( item.title );
	const text = captionHtml( item.textHtml );
	const details = item.details
		.map( ( { label, value } ) => ( {
			label: plain( label ),
			value: plain( value ),
		} ) )
		.filter( ( { label, value } ) => label && value );
	const { text: buttonText, url: buttonUrl } = buttonOf( item );
	// A call, a mail and a place on the same page open no tab and are no link to a site.
	const isSite = ! /^(?:#|mailto:|tel:)/i.test( buttonUrl );
	const hasButton = hasCaseButton( item );
	if (
		! eyebrow &&
		! title &&
		! text &&
		( isHero || ! details.length ) &&
		! hasButton &&
		! fields.title &&
		! fields.text
	) {
		return null;
	}

	const TitleTag = titleTag( caseTitleTag );
	return (
		// The links in it take the focus and the keys, the content only listens.
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
		<div className="gslider-before-after-content" onClick={ stayInEditor }>
			{ eyebrow && (
				<p className="gslider-before-after-eyebrow">{ eyebrow }</p>
			) }
			{ fields.title ??
				( title && (
					<TitleTag className="gslider-before-after-title">
						{ title }
					</TitleTag>
				) ) }
			{ fields.text ??
				( text && (
					<p
						className="gslider-before-after-text"
						dangerouslySetInnerHTML={ { __html: text } }
					/>
				) ) }
			{ details.length > 0 && (
				<dl className="gslider-before-after-details">
					{ details.map( ( { label, value }, index ) => (
						<div key={ index }>
							<dt>{ label }</dt>
							<dd>{ value }</dd>
						</div>
					) ) }
				</dl>
			) }
			{ hasButton && (
				// linkRel() adds it for a new tab.
				// eslint-disable-next-line react/jsx-no-target-blank
				<a
					className="gslider-before-after-button"
					href={ buttonUrl }
					target={
						isSite && item.buttonNewTab ? '_blank' : undefined
					}
					rel={ linkRel( {
						newTab: isSite && item.buttonNewTab,
						nofollow: isSite && item.buttonNofollow,
						sponsored: isSite && item.buttonSponsored,
					} ) }
				>
					{ buttonText }
				</a>
			) }
		</div>
	);
};

export default CaseContent;
