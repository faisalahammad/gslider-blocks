/**
 * Whether nothing has the focus any more, as after the button that had it left
 * the page. The canvas is a page of its own inside the one of the editor.
 *
 * @param element An element of the page in question.
 * @return True when a script may move the focus without taking it from someone.
 */
export const isFocusLost = ( element: Element ) => {
	const { ownerDocument } = element;
	const isFree = ( page: Document, frame?: Element | null ) =>
		! page.activeElement ||
		page.activeElement === page.body ||
		page.activeElement === frame;
	const frame = ownerDocument.defaultView?.frameElement;
	return (
		isFree( ownerDocument ) &&
		( ! frame || isFree( frame.ownerDocument, frame ) )
	);
};
