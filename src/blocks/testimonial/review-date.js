/**
 * Encodes plain review-date input as the HTML representation RichText stores.
 *
 * @param {string} value Raw text entered in the canvas or panel.
 * @return {string} HTML representation safe for RichText.Content output.
 */
export const encodeReviewDate = ( value ) =>
	( value || '' )
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );
