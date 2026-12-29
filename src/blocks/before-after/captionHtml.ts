/**
 * What a caption and the text of a case can hold. The page has the same lists in
 * BeforeAfterRenderer.php, and test/captionHtml.js compares them.
 */

/** Tags that stay. Of any other, the contents stay. */
export const CAPTION_TAGS = [
	'a',
	'b',
	'br',
	'code',
	'em',
	'i',
	'mark',
	's',
	'small',
	'span',
	'strong',
	'sub',
	'sup',
	'u',
];

export const CAPTION_ATTRIBUTES = [ 'class', 'dir', 'lang', 'title' ];

export const LINK_ATTRIBUTES = [ 'href', 'rel', 'target' ];

/** An address without a protocol stays too. */
export const LINK_PROTOCOLS = [ 'http', 'https', 'mailto', 'tel' ];

/** Elements that go with their contents, which are code or no text of a page. */
export const REMOVED_ELEMENTS = [
	'iframe',
	'math',
	'noembed',
	'noframes',
	'noscript',
	'object',
	'plaintext',
	'script',
	'style',
	'svg',
	'template',
	'textarea',
	'title',
	'xmp',
];

/** Anything but spaces and signs that nobody sees. */
const VISIBLE = /[^\s\p{Z}\p{Cf}]/u;

/**
 * Whether a link can stay. The browser reads the address, so that no spelling
 * of a protocol gets past.
 *
 * @param address The address.
 * @return Whether it is relative, or has a protocol of the list.
 */
const isLinkAllowed = ( address: string ) => {
	try {
		const { protocol } = new URL( address, 'https://example.com/' );
		return LINK_PROTOCOLS.includes( protocol.slice( 0, -1 ) );
	} catch {
		return false;
	}
};

/**
 * Build a copy with only what the lists name. A comment has no place in it.
 *
 * @param from What the caption holds.
 * @param to   Where the copy goes.
 */
const copyAllowed = ( from: Node, to: Element ) => {
	from.childNodes.forEach( ( node ) => {
		if ( node.nodeType === node.TEXT_NODE ) {
			to.append( node.nodeValue ?? '' );
			return;
		}
		if ( node.nodeType !== node.ELEMENT_NODE ) {
			return;
		}
		const element = node as Element;
		const name = element.localName;
		if ( REMOVED_ELEMENTS.includes( name ) ) {
			return;
		}
		if ( ! CAPTION_TAGS.includes( name ) ) {
			copyAllowed( element, to );
			return;
		}

		const copy = to.ownerDocument.createElement( name );
		const attributes =
			name === 'a'
				? [ ...CAPTION_ATTRIBUTES, ...LINK_ATTRIBUTES ]
				: CAPTION_ATTRIBUTES;
		attributes.forEach( ( attribute ) => {
			const value = element.getAttribute( attribute );
			if (
				value !== null &&
				( attribute !== 'href' || isLinkAllowed( value ) )
			) {
				copy.setAttribute( attribute, value );
			}
		} );
		copyAllowed( element, copy );
		to.append( copy );
	} );
};

/**
 * Read HTML in a document of its own, which runs no script and loads no file.
 *
 * @param html Stored HTML, which can hold anything.
 * @return An element with what is stored, and one with what can stay of it.
 */
const read = ( html: string ) => {
	const { body } = document.implementation.createHTMLDocument( '' );
	const stored = body.ownerDocument.createElement( 'div' );
	const copy = body.ownerDocument.createElement( 'div' );
	stored.innerHTML = html;
	copyAllowed( stored, copy );
	return { stored, copy };
};

/**
 * The text as a field of the canvas can hold it. What is typed there comes back
 * as it is, with the space at its end.
 *
 * @param html The stored text, which can hold anything.
 * @return Safe HTML.
 */
export const editableHtml = ( html: string ) => {
	const { stored, copy } = read( html );
	return stored.isEqualNode( copy ) ? html : copy.innerHTML;
};

/**
 * The caption as the canvas can print it.
 *
 * @param html The stored caption, which can hold anything.
 * @return Safe HTML, empty without a text to see.
 */
const captionHtml = ( html: string ) => {
	const { copy } = read( html );
	return VISIBLE.test( copy.textContent ?? '' ) ? copy.innerHTML.trim() : '';
};

export default captionHtml;
