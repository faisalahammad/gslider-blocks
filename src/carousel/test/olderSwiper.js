/**
 * External dependencies
 */
import { readFileSync } from 'fs';

/**
 * Internal dependencies
 */
import { CONTAINER_CLASSES, markPaginationDirection } from '../olderSwiper';

describe( 'the classes of the container', () => {
	it( 'are the ones our own Swiper starts with', () => {
		// eslint-disable-next-line no-new-func
		const ours = new Function(
			`${ readFileSync(
				'assets/js/swiper-bundle.min.js'
			) }\nreturn Swiper;`
		)();
		expect( ours.defaults ).toMatchObject( CONTAINER_CLASSES );
	} );
} );

describe( 'markPaginationDirection', () => {
	const create = ( pagination = {} ) => {
		const listeners = {};
		const swiper = {
			pagination: { el: document.createElement( 'div' ) },
			params: { pagination },
			isHorizontal: () => ! swiper.isVertical,
			on: ( event, listener ) => ( listeners[ event ] = listener ),
		};
		markPaginationDirection( swiper );
		return { swiper, listeners, el: swiper.pagination.el };
	};

	it( 'names the direction where Swiper does not, also a new one', () => {
		const { swiper, listeners, el } = create();
		expect( el.className ).toBe( 'swiper-pagination-horizontal' );
		swiper.isVertical = true;
		listeners.changeDirection();
		expect( el.className ).toBe( 'swiper-pagination-vertical' );
	} );

	it( 'leaves it to our own Swiper', () => {
		const { listeners, el } = create( {
			horizontalClass: 'swiper-pagination-horizontal',
		} );
		expect( el.className ).toBe( '' );
		expect( listeners ).toEqual( {} );
	} );

	it( 'does nothing without a pagination', () => {
		expect( () => markPaginationDirection( { params: {} } ) ).not.toThrow();
	} );
} );
