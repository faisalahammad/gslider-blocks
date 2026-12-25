/**
 * Internal dependencies
 */
import { getArrowOffset, watchArrowOffset } from '../arrowPosition';

describe( 'Shared carousel: arrow position', () => {
	const wrapper = document.createElement( 'div' );
	wrapper.className = 'is-layout-minimal center has-equal-height';

	it( 'keeps the default position for a block that names no image', () => {
		expect( getArrowOffset( wrapper ) ).toBe( '' );
	} );

	it( 'watches nothing for a block that names no image', () => {
		const observe = jest.fn();
		const view = wrapper.ownerDocument.defaultView;
		const original = view.ResizeObserver;
		view.ResizeObserver = jest.fn( () => ( {
			observe,
			disconnect: jest.fn(),
		} ) );
		const onChange = jest.fn();

		watchArrowOffset( wrapper, undefined, onChange )();
		expect( observe ).not.toHaveBeenCalled();
		expect( onChange ).not.toHaveBeenCalled();

		watchArrowOffset( wrapper, '.card-image', onChange )();
		expect( observe ).toHaveBeenCalledWith( wrapper );
		expect( onChange ).toHaveBeenCalledWith( '' );

		view.ResizeObserver = original;
	} );
} );
