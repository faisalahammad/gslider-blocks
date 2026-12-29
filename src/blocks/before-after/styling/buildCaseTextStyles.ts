/**
 * How the content of a case is aligned, and the colors and the typography of
 * its title, its text and its details.
 */

import { contentLayout } from '../caseLayout';
import { caseScope } from './buildCaseStyles';
import { buildCaseTypography } from './buildCaseTypography';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rules for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty when nothing is set.
 */
export const buildCaseTextStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const scope = caseScope( attributes );
	const details = `${ scope } .gslider-before-after-details`;
	const isDesktop = device === 'Desktop';

	// The colors are the same on every device.
	return [
		rule( `${ scope } .gslider-before-after-content`, [
			declare( 'text-align', attributes.caseContentAlign?.[ device ] ),
		] ),
		// A preset has the details in a row, which does not follow the text. Over
		// the picture there are none.
		rule( details, [
			declare(
				'justify-content',
				contentLayout( attributes ) === 'hero'
					? ''
					: attributes.caseContentAlign?.[ device ]
			),
		] ),
		rule( `${ scope } .gslider-before-after-title`, [
			isDesktop ? declare( 'color', attributes.caseTitleColor ) : '',
			buildCaseTypography( attributes, 'caseTitle', device ),
		] ),
		rule( `${ scope } .gslider-before-after-text`, [
			isDesktop ? declare( 'color', attributes.caseTextColor ) : '',
			buildCaseTypography( attributes, 'caseText', device ),
		] ),
		// The label and the value have a size and a weight of their own in the
		// stylesheet, which they would keep if only the list had the setting.
		rule( `${ details } dt, ${ details } dd`, [
			isDesktop ? declare( 'color', attributes.caseDetailsColor ) : '',
			buildCaseTypography( attributes, 'caseDetails', device ),
		] ),
	]
		.filter( Boolean )
		.join( ' ' );
};
