/* eslint-disable import/no-unresolved */
import { buildTypographyCss } from '@Carousel/styling/styleHelpers';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * The typography of a part of a case, or of the buttons over a grid. The control stores `inherit` for the
 * weight "Default", which would take the bold of a title or of a value away. So
 * it counts as not set, and the part has the weight of the stylesheet or theme.
 *
 * @param attributes Block attributes.
 * @param part       Start of the attribute names.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, empty when nothing is set.
 */
export const buildCaseTypography = (
	attributes: BeforeAfterAttributes,
	part:
		| 'caseTitle'
		| 'caseText'
		| 'caseDetails'
		| 'caseButton'
		| 'filterButton',
	device: Device
) => {
	const weight = `${ part }FontWeight` as const;
	return buildTypographyCss(
		attributes[ weight ] === 'inherit'
			? { ...attributes, [ weight ]: '' }
			: attributes,
		part,
		device
	).trim();
};
