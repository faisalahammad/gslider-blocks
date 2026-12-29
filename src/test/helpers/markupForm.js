/**
 * The normal form of markup, for a test that compares what JavaScript prints
 * with what PHP prints. The PHP test of a block builds the same form, so a
 * change of a rule here needs the same change there.
 *
 * - One tag or text per line. An element that cannot have content has no end tag.
 * - Attributes in alphabetical order, names in lower case, values in double quotes.
 * - `class` with one space between names, `style` with trimmed declarations
 *   joined by `;`. Both keep their order.
 * - Text with each run of white space as one space. The space at its edge stays
 *   where it touches an inline element, because it shows on the page: beside
 *   one, or at the edge inside one. Every other text is trimmed, and white space
 *   alone counts only between two inline elements. A no-break space is not white
 *   space here.
 */

const VOID_TAGS = [
	'area',
	'base',
	'br',
	'col',
	'embed',
	'hr',
	'img',
	'input',
	'link',
	'meta',
	'source',
	'track',
	'wbr',
];

const INLINE_TAGS = [
	'a',
	'abbr',
	'b',
	'bdi',
	'bdo',
	'button',
	'cite',
	'code',
	'del',
	'em',
	'i',
	'img',
	'input',
	'ins',
	'kbd',
	'mark',
	'q',
	's',
	'small',
	'span',
	'strong',
	'sub',
	'sup',
	'svg',
	'time',
	'u',
];

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const escaped = ( text ) =>
	text.replace( /[&<>"]/g, ( sign ) => ENTITIES[ sign ] );

const collapsed = ( text ) => text.replace( /[ \t\n\f\r]+/g, ' ' );

const singleSpaced = ( text ) => collapsed( text ).replace( /^ | $/g, '' );

const isInline = ( node ) =>
	INLINE_TAGS.includes( node?.nodeName.toLowerCase() );

const textOf = ( { data, previousSibling, nextSibling, parentNode } ) => {
	const text = collapsed( data );
	if ( text === ' ' ) {
		return isInline( previousSibling ) && isInline( nextSibling )
			? text
			: '';
	}
	const start = isInline( previousSibling ?? parentNode );
	const end = isInline( nextSibling ?? parentNode );
	return text
		.replace( /^ /, start ? ' ' : '' )
		.replace( / $/, end ? ' ' : '' );
};

const valueOf = ( name, value ) => {
	if ( name === 'class' ) {
		return singleSpaced( value );
	}
	if ( name === 'style' ) {
		return value
			.split( ';' )
			.map( singleSpaced )
			.filter( Boolean )
			.join( ';' );
	}
	return value;
};

const linesOf = ( node, leftOut ) => {
	if ( node.nodeType === node.TEXT_NODE ) {
		const text = textOf( node );
		return text ? [ escaped( text ) ] : [];
	}
	if ( node.nodeType !== node.ELEMENT_NODE ) {
		return [];
	}
	const tag = node.nodeName.toLowerCase();
	const attributes = [ ...node.attributes ]
		.map( ( { name, value } ) => [ name.toLowerCase(), value ] )
		.filter( ( [ name ] ) => ! leftOut[ tag ]?.includes( name ) )
		.sort( ( [ a ], [ b ] ) => ( a < b ? -1 : 1 ) )
		.map(
			( [ name, value ] ) =>
				` ${ name }="${ escaped( valueOf( name, value ) ) }"`
		);
	return [
		`<${ tag }${ attributes.join( '' ) }>`,
		...[ ...node.childNodes ].flatMap( ( child ) =>
			linesOf( child, leftOut )
		),
		...( VOID_TAGS.includes( tag ) ? [] : [ `</${ tag }>` ] ),
	];
};

/**
 * Brings markup into the normal form.
 *
 * @param {string}                   html      Markup.
 * @param {Object<string, string[]>} [leftOut] Per tag name, the attributes that only one side knows.
 * @return {string} The normal form, with a line break at the end.
 */
export const markupForm = ( html, leftOut = {} ) => {
	const { body } = document.implementation.createHTMLDocument();
	body.innerHTML = html;
	return [ ...body.childNodes ]
		.flatMap( ( node ) => linesOf( node, leftOut ) )
		.map( ( line ) => `${ line }\n` )
		.join( '' );
};
