import { __, sprintf } from '@wordpress/i18n';
import { hasRowDots } from '../casesGrid';
import type { BeforeAfterAttributes } from '../types';

interface RowDotsProps {
	attributes: BeforeAfterAttributes;
	/** How many cases the page prints. */
	count: number;
}

/**
 * The dots under a grid that is one row on a phone, as
 * BeforeAfterRenderer::render_row_dots() prints them. In the editor they do
 * nothing.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.count      How many cases the page prints.
 * @return The dots, or nothing without a row or with too many cases.
 */
const RowDots = ( { attributes, count }: RowDotsProps ) =>
	hasRowDots( attributes, count ) ? (
		<div
			className="gslider-before-after-row-dots"
			role="group"
			aria-label={ __( 'Choose a case', 'gslider-blocks' ) }
		>
			{ Array.from( { length: count }, ( _, index ) => (
				<button
					key={ index }
					type="button"
					className="gslider-before-after-row-dot"
					aria-current={ index ? undefined : 'true' }
					aria-label={ sprintf(
						/* translators: 1: the place of a comparison. 2: how many there are. */
						__( 'Show case %1$d of %2$d', 'gslider-blocks' ),
						index + 1,
						count
					) }
				/>
			) ) }
		</div>
	) : null;

export default RowDots;
