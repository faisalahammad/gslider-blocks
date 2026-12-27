import { prependHTTP } from '@wordpress/url';

/**
 * The address of a slide's review link, or an empty string when it may not be
 * printed. An address without a scheme gets `http://`, and only web addresses
 * and paths of the site pass, so no `javascript:` address reaches a page.
 *
 * @param {string} url Address as entered.
 * @return {string} Address for the `href`.
 */
export const getReviewLinkHref = ( url ) => {
	const href = prependHTTP( ( url || '' ).trim() );
	return /^(https?:\/\/|\/)/i.test( href ) ? href : '';
};
