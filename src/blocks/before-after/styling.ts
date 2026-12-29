/**
 * Before/After Block - Style Generation
 * Puts together the block CSS for Desktop, Tablet and Mobile. The code of each
 * group of settings is in a file of its own in `styling/`.
 *
 * It holds only what the author set. Structure and behavior stay in
 * `style.scss`, so a fix there reaches a page without saving it again. No
 * selector uses `:not`, `:has`, `:is`, `:where`, `+` or `~`: StyleGenerator
 * drops such a rule. A selector for the images or the range input includes
 * `.gslider-before-after-frame`, as the stylesheet does.
 */

import { buildFrameStyles } from './styling/buildFrameStyles';
import { buildCarouselStyles } from './styling/carouselStyles';
import { buildCaseStyles } from './styling/buildCaseStyles';
import { buildCaseCardStyles } from './styling/buildCaseCardStyles';
import { buildCaseTextStyles } from './styling/buildCaseTextStyles';
import { buildCaseButtonStyles } from './styling/buildCaseButtonStyles';
import { buildCategoryFilterStyles } from './styling/buildCategoryFilterStyles';
import { buildCaptionStyles } from './styling/buildCaptionStyles';
import { buildGlobalStyles } from './styling/buildGlobalStyles';
import { buildLabelStyles } from './styling/buildLabelStyles';
import { buildOpenFrameStyles } from './styling/buildOpenFrameStyles';
import { buildHandleStyles } from './styling/buildHandleStyles';
import { buildImageStyles } from './styling/buildImageStyles';
import { buildFilterStyles } from './styling/buildFilterStyles';
import { buildMotionStyles } from './styling/buildMotionStyles';
import { buildWatermarkStyles } from './styling/buildWatermarkStyles';
import { buildSlantStyles } from './styling/buildSlantStyles';
import { buildSideBySideStyles } from './styling/buildSideBySideStyles';
import { buildSpotlightStyles } from './styling/buildSpotlightStyles';
import type { BeforeAfterAttributes, Device } from './types';

/**
 * The rules of every group of settings for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty when nothing is set.
 */
const rulesFor = ( attributes: BeforeAfterAttributes, device: Device ) =>
	[
		buildGlobalStyles( attributes, device ),
		buildLabelStyles( attributes, device ),
		buildOpenFrameStyles( attributes, device ),
		buildHandleStyles( attributes, device ),
		buildSlantStyles( attributes, device ),
		buildImageStyles( attributes, device ),
		buildFrameStyles( attributes, device ),
		buildCaptionStyles( attributes, device ),
		buildMotionStyles( attributes, device ),
		buildWatermarkStyles( attributes, device ),
		buildSideBySideStyles( attributes, device ),
		buildSpotlightStyles( attributes, device ),
		buildFilterStyles( attributes, device ),
		buildCaseStyles( attributes, device ),
		buildCaseCardStyles( attributes, device ),
		buildCaseTextStyles( attributes, device ),
		buildCaseButtonStyles( attributes, device ),
		buildCarouselStyles( attributes, device ),
		buildCategoryFilterStyles( attributes, device ),
	]
		.join( ' ' )
		.trim();

/**
 * Generate the block CSS.
 *
 * @param attributes Block attributes.
 * @return Minified CSS string, empty when nothing is set.
 */
const generateBeforeAfterStyle = ( attributes: BeforeAfterAttributes ) => {
	const desktop = rulesFor( attributes, 'Desktop' );
	const tablet = rulesFor( attributes, 'Tablet' );
	const mobile = rulesFor( attributes, 'Mobile' );

	return [
		desktop,
		tablet && `@media only screen and (max-width: 1024px) { ${ tablet } }`,
		mobile && `@media only screen and (max-width: 767px) { ${ mobile } }`,
	]
		.join( ' ' )
		.replace( /\s+/g, ' ' )
		.trim();
};

export default generateBeforeAfterStyle;
