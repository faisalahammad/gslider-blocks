import type { MouseEvent } from 'react';

/**
 * A link in the canvas would take the author out of the editor.
 *
 * @param event A click in the element that holds the link.
 */
const stayInEditor = ( event: MouseEvent< HTMLElement > ) => {
	if ( ( event.target as Element ).closest( 'a' ) ) {
		event.preventDefault();
	}
};

export default stayInEditor;
