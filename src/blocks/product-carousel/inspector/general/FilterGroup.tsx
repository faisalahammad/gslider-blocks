/**
 * WordPress dependencies
 */
import { _x, sprintf } from '@wordpress/i18n';
import { useInstanceId } from '@wordpress/compose';
import { useState } from '@wordpress/element';
import type { FilterGroupProps } from '../../types';

/**
 * A group of settings inside a panel: a button that shows or hides them, with
 * the number of its settings in use in its name. It starts open when one of
 * its settings is in use. The settings mount only while the group is open.
 *
 * @param props          Component props.
 * @param props.title    Group name.
 * @param props.count    Number of its settings in use.
 * @param props.children Settings of the group.
 * @return Group.
 */
const FilterGroup = ( { title, count, children }: FilterGroupProps ) => {
	const [ isOpen, setIsOpen ] = useState( count > 0 );
	const id = useInstanceId( FilterGroup, 'gslider-product-carousel-group' );

	return (
		<div
			className={ `gslider-product-carousel-group${
				isOpen ? ' is-open' : ''
			}` }
		>
			<button
				type="button"
				id={ `${ id }-toggle` }
				className="gslider-product-carousel-group-toggle"
				aria-expanded={ isOpen }
				aria-controls={ `${ id }-settings` }
				onClick={ () => setIsOpen( ! isOpen ) }
			>
				<span>
					{ count > 0
						? sprintf(
								/* translators: 1: name of a group of settings, 2: number of its settings in use. */
								_x(
									'%1$s (%2$d)',
									'settings group and settings in use',
									'gslider-blocks'
								),
								title,
								count
						  )
						: title }
				</span>
				<svg
					className="gslider-product-carousel-group-icon"
					viewBox="0 0 24 24"
					width="24"
					height="24"
					aria-hidden="true"
					focusable="false"
				>
					<path d="M17.5 11.6 12 16l-5.5-4.4.9-1.2L12 14l4.5-3.6 1 1.2z" />
				</svg>
			</button>
			<div
				id={ `${ id }-settings` }
				role="region"
				aria-labelledby={ `${ id }-toggle` }
				className="gslider-product-carousel-group-settings"
				hidden={ ! isOpen }
			>
				{ isOpen && children }
			</div>
		</div>
	);
};

export default FilterGroup;
