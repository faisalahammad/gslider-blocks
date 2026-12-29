import { PlainText, RichText } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import savedText from '@Carousel/savedText';
import { editableHtml } from '../captionHtml';
import { titleTag } from '../caseLayout';
import { controlName } from '../caseName';
import type { TextKey } from '../items';
import type { ComparisonItem } from '../types';
import type { CaseFields } from './CaseContent';

/** Formats that the text of a case can get here. */
const TEXT_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

/**
 * A plain text as the field reads it. It takes its value for HTML.
 *
 * @param text Stored text.
 * @return HTML that shows the text.
 */
const asHtml = ( text: string ) =>
	savedText( text ).replace( /&/g, '&amp;' ).replace( /</g, '&lt;' );

/**
 * The title and the text of a selected block, to type them on the canvas. They
 * have the tags and the classes of the page.
 *
 * @param item         The comparison, with every key.
 * @param caseTitleTag Tag of the title.
 * @param storeText    Stores a text of the comparison.
 * @param caseKey      What the editor knows the case by. Its text selection
 *                     follows the identifier of a field.
 * @param caseName     Its name, when it is one of several cases.
 * @return The two fields.
 */
const caseFields = (
	item: ComparisonItem,
	caseTitleTag: string,
	storeText: ( key: TextKey, text: string ) => void,
	caseKey: string,
	caseName?: string
): CaseFields => ( {
	title: (
		<PlainText
			// The one that can have a tag of its own, and not a textarea.
			__experimentalVersion={ 2 }
			identifier={ `title-${ caseKey }` }
			tagName={ titleTag( caseTitleTag ) }
			className="gslider-before-after-title"
			aria-label={ controlName(
				__( 'Title', 'gslider-blocks' ),
				caseName
			) }
			placeholder={ __( 'Add title', 'gslider-blocks' ) }
			value={ asHtml( item.title ) }
			onChange={ ( text ) => storeText( 'title', text ) }
			disableLineBreaks
			// Without it, a space at the end goes while it is typed.
			preserveWhiteSpace
		/>
	),
	text: (
		<RichText
			identifier={ `textHtml-${ caseKey }` }
			tagName="p"
			className="gslider-before-after-text"
			aria-label={ controlName(
				__( 'Text', 'gslider-blocks' ),
				caseName
			) }
			placeholder={ __( 'Add text', 'gslider-blocks' ) }
			value={ editableHtml( item.textHtml ) }
			onChange={ ( html ) => storeText( 'textHtml', html ) }
			allowedFormats={ TEXT_FORMATS }
		/>
	),
} );

export default caseFields;
