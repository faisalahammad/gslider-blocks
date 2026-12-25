import resolveControls from '../controls';

/**
 * A carousel wrapper with its controls outside `.swiper`.
 *
 * @return {Element} The wrapper.
 */
const addCarousel = () => {
	const wrapper = document.createElement( 'div' );
	wrapper.innerHTML =
		'<div class="swiper"></div><div class="swiper-button-prev"></div><div class="swiper-button-next"></div><div class="swiper-pagination swiper-pagination-post-carousel"></div><div class="gslider-carousel-scrollbar"></div>';
	document.body.appendChild( wrapper );
	return wrapper;
};

/**
 * Settings as the server saves them.
 *
 * @param {string} scope Class of the block with a space after it, or nothing.
 * @return {Object} Swiper settings.
 */
const saved = ( scope ) => ( {
	navigation: {
		enabled: true,
		nextEl: `${ scope }.swiper-button-next`,
		prevEl: `${ scope }.swiper-button-prev`,
	},
	pagination: { el: `${ scope }.swiper-pagination-post-carousel` },
	scrollbar: { el: `${ scope }.gslider-carousel-scrollbar` },
} );

describe( 'resolveControls', () => {
	afterEach( () => {
		document.body.innerHTML = '';
	} );

	// '. ' is what older pages without a block ID carry.
	it.each( [ '.gslider-abc ', '', '. ' ] )(
		'finds the controls of its own wrapper (scope "%s")',
		( scope ) => {
			addCarousel();
			const second = addCarousel();
			const settings = resolveControls( saved( scope ), second );

			expect( settings.navigation.nextEl ).toBe(
				second.querySelector( '.swiper-button-next' )
			);
			expect( settings.navigation.prevEl ).toBe(
				second.querySelector( '.swiper-button-prev' )
			);
			expect( settings.navigation.addIcons ).toBe( false );
			expect( settings.pagination.el ).toBe(
				second.querySelector( '.swiper-pagination' )
			);
			expect( settings.scrollbar.el ).toBe(
				second.querySelector( '.gslider-carousel-scrollbar' )
			);
			// A second pass, as when the carousel is built again, changes nothing.
			expect( resolveControls( settings, second ).pagination.el ).toBe(
				second.querySelector( '.swiper-pagination' )
			);
		}
	);

	it( 'does not borrow the controls of another carousel', () => {
		addCarousel();
		const bare = document.createElement( 'div' );
		const settings = resolveControls( saved( '' ), bare );

		expect( settings.navigation.nextEl ).toBeNull();
		expect( settings.pagination.el ).toBeNull();
	} );

	it( 'leaves settings without controls alone', () => {
		expect(
			resolveControls(
				{ navigation: false },
				document.createElement( 'div' )
			)
		).toEqual( { navigation: false } );
	} );
} );
