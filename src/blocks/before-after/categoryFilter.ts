/**
 * Before/After Block - The buttons that show the cases of one category.
 * PHP prints the row hidden: without this script every case shows, and no
 * button that does nothing.
 */

/**
 * Starts the row of one block.
 *
 * @param wrapper Wrapper of the block.
 * @return Stops it. Nothing without a row.
 */
export const startCategoryFilter = ( wrapper: HTMLElement ) => {
	const row = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-filter'
	);
	if ( ! row ) {
		return undefined;
	}
	const status = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-filter-status'
	);
	const cases = [
		...wrapper.querySelectorAll< HTMLElement >(
			'.gslider-before-after-case'
		),
	];
	const buttons = [ ...row.querySelectorAll( 'button' ) ];

	// Where the row scrolls, a browser leaves a button cut that shows a part.
	const showWhole = ( button: Element ) => {
		const { left, right } = row.getBoundingClientRect();
		const box = button.getBoundingClientRect();
		if ( box.right > right ) {
			row.scrollLeft += box.right - right;
		} else if ( box.left < left ) {
			row.scrollLeft += box.left - left;
		}
	};
	// Not after a press: the button would leave the pointer before the click.
	const onFocus = ( { target }: FocusEvent ) => {
		const button = target as Element;
		if ( button.matches( ':focus-visible' ) ) {
			showWhole( button );
		}
	};

	const onClick = ( { target }: MouseEvent ) => {
		const pressed = buttons.find( ( button ) =>
			button.contains( target as Node )
		);
		if ( ! pressed ) {
			return;
		}
		showWhole( pressed );
		buttons.forEach( ( button ) =>
			button.setAttribute( 'aria-pressed', String( button === pressed ) )
		);
		// The button of all cases has none.
		const { category } = pressed.dataset;
		cases.forEach( ( element ) => {
			const own = element.dataset.categories?.split( ' ' ) ?? [];
			element.hidden = !! category && ! own.includes( category );
		} );
		if ( status ) {
			const shown = cases.filter( ( { hidden } ) => ! hidden ).length;
			status.textContent = ( status.dataset.text ?? '' )
				.replace( '{shown}', String( shown ) )
				.replace( '{total}', String( cases.length ) );
		}
	};

	row.hidden = false;
	row.addEventListener( 'click', onClick );
	row.addEventListener( 'focusin', onFocus );
	return () => {
		row.removeEventListener( 'click', onClick );
		row.removeEventListener( 'focusin', onFocus );
	};
};
