import { __, sprintf } from '@wordpress/i18n';

/**
 * Tells in a panel which of several cases its fields are for.
 *
 * @param props       Component properties.
 * @param props.index The place of the case, from 0.
 * @param props.count How many there are.
 * @return A line of text, or nothing for the only case.
 */
const SelectedCase = ( { index, count }: { index: number; count: number } ) =>
	count > 1 ? (
		<p>
			{ sprintf(
				/* translators: 1: the place of a comparison in a list. 2: how many there are. */
				__(
					'Case %1$d of %2$d. Select another one in the block itself.',
					'gslider-blocks'
				),
				index + 1,
				count
			) }
		</p>
	) : null;

export default SelectedCase;
