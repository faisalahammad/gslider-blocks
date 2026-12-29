/* eslint-disable import/no-unresolved */
import { __, _n, sprintf } from '@wordpress/i18n';
import savedText from '@Carousel/savedText';
import { categoriesOf, hasCategoryFilter } from '../categories';
import type { BeforeAfterAttributes, ComparisonItem } from '../types';

interface CategoryFilterProps {
	attributes: BeforeAfterAttributes;
	/** The cases that the page prints, with every key. */
	items: ComparisonItem[];
}

/**
 * The row of buttons over a grid, as CategoryFilter::render() prints it. In the
 * editor they hide nothing: a hidden case could not be changed.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.items      The printed cases.
 * @return The row, or nothing with less than two categories.
 */
const CategoryFilter = ( { attributes, items }: CategoryFilterProps ) => {
	const categories = hasCategoryFilter( attributes )
		? categoriesOf( items )
		: [];
	if ( categories.length < 2 ) {
		return null;
	}

	const all = {
		name:
			savedText( attributes.categoryAllLabel ).trim() ||
			__( 'All', 'gslider-blocks' ),
		count: items.length,
	};
	return (
		<>
			<div
				className="gslider-before-after-filter"
				role="group"
				aria-label={ __(
					'Filter cases by category',
					'gslider-blocks'
				) }
			>
				{ [ all, ...categories ].map( ( { name, count }, index ) => (
					<button
						key={ index }
						type="button"
						className="gslider-before-after-filter-button"
						aria-pressed={ ! index }
						aria-label={ sprintf(
							/* translators: 1: the name of a category. 2: how many cases it has. */
							_n(
								'%1$s, %2$d case',
								'%1$s, %2$d cases',
								count,
								'gslider-blocks'
							),
							name,
							count
						) }
					>
						{ name }
						<span className="gslider-before-after-filter-count">
							{ count }
						</span>
					</button>
				) ) }
			</div>
			<p
				className="gslider-before-after-filter-status"
				role="status"
				data-text={ _n(
					'{shown} of {total} case shown',
					'{shown} of {total} cases shown',
					items.length,
					'gslider-blocks'
				) }
			/>
		</>
	);
};

export default CategoryFilter;
