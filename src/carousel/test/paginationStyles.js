/**
 * Internal dependencies
 */
import {
	applyPaginationStyle,
	bindBulletFocus,
	bindScrollbar,
} from '../paginationStyles';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

describe( 'Shared carousel: pagination styles', () => {
	it( 'turns the numbers flag into a renderBullet', () => {
		const settings = applyPaginationStyle( {
			pagination: { type: 'bullets', renderNumbers: true },
		} );
		expect( settings.pagination.renderNumbers ).toBeUndefined();
		expect(
			settings.pagination.renderBullet.call(
				{
					params: {
						a11y: {
							paginationBulletMessage: 'Go to slide {{index}}',
						},
					},
				},
				2,
				'swiper-pagination-bullet'
			)
		).toBe(
			'<span class="swiper-pagination-bullet" role="button" aria-label="Go to slide 3">3</span>'
		);
	} );

	it( 'leaves other settings alone', () => {
		const settings = { pagination: { type: 'fraction' } };
		expect( applyPaginationStyle( settings ) ).toEqual( {
			pagination: { type: 'fraction' },
		} );
		expect( applyPaginationStyle( undefined ) ).toBeUndefined();
	} );

	it( 'makes the scrollbar a named slider the keys move', () => {
		document.body.innerHTML =
			'<div class="swiper"><div class="swiper-scrollbar gslider-carousel-scrollbar" data-label="Carousel position" data-value-text="Slide %1$s of %2$s"></div></div>';
		const track = document.querySelector( '.gslider-carousel-scrollbar' );
		const handlers = {};
		const swiper = {
			scrollbar: { el: track },
			slides: [ 1, 2, 3, 4, 5 ],
			params: { loop: false, direction: 'horizontal' },
			activeIndex: 0,
			realIndex: 0,
			on: ( name, fn ) => ( handlers[ name ] = fn ),
			slideNext: jest.fn(),
			slidePrev: jest.fn(),
			slideTo: jest.fn(),
			slideToLoop: jest.fn(),
		};
		bindScrollbar( swiper );

		expect( track.getAttribute( 'role' ) ).toBe( 'slider' );
		expect( track.getAttribute( 'tabindex' ) ).toBe( '0' );
		expect( track.getAttribute( 'aria-label' ) ).toBe(
			'Carousel position'
		);
		expect( track.getAttribute( 'aria-valuetext' ) ).toBe( 'Slide 1 of 5' );

		const press = ( key ) =>
			track.dispatchEvent(
				new window.KeyboardEvent( 'keydown', { key, bubbles: true } )
			);
		press( 'ArrowRight' );
		press( 'ArrowLeft' );
		press( 'End' );
		press( 'Home' );
		expect( swiper.slideNext ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slidePrev ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideTo ).toHaveBeenNthCalledWith( 1, 4 );
		expect( swiper.slideTo ).toHaveBeenNthCalledWith( 2, 0 );

		swiper.activeIndex = 2;
		handlers.slideChange();
		expect( track.getAttribute( 'aria-valuenow' ) ).toBe( '3' );
		expect( track.getAttribute( 'aria-valuetext' ) ).toBe( 'Slide 3 of 5' );
	} );

	it( 'ignores a carousel without the scrollbar style', () => {
		expect( () =>
			bindScrollbar( { scrollbar: { el: null } } )
		).not.toThrow();
		expect( () => bindScrollbar( undefined ) ).not.toThrow();
	} );

	describe( 'bullets as one tab stop', () => {
		/**
		 * A stand-in for a carousel with bullet pagination that, like
		 * Swiper's a11y module, makes every bullet focusable on each update
		 * before the handlers bound later run.
		 *
		 * @param {Object} options Overrides of the carousel and its params.
		 * @return {Object} The stand-in, with `goTo( index )`.
		 */
		const createCarousel = ( options = {} ) => {
			const { params = {}, count = 12, ...rest } = options;
			document.body.innerHTML =
				'<div class="swiper"></div><div class="swiper-pagination"></div><button type="button">After</button>';
			const container = document.querySelector( '.swiper-pagination' );
			const bullets = Array.from( { length: count }, ( _, index ) => {
				const bullet = document.createElement( 'span' );
				bullet.className = 'swiper-pagination-bullet';
				bullet.setAttribute( 'role', 'button' );
				bullet.setAttribute(
					'aria-label',
					`Go to slide ${ index + 1 }`
				);
				container.appendChild( bullet );
				return bullet;
			} );
			const handlers = {};
			const carousel = {
				destroyed: false,
				rtlTranslate: false,
				slides: bullets.map( () => ( {} ) ),
				pagination: { el: container, bullets },
				params: {
					direction: 'horizontal',
					loop: false,
					...params,
					pagination: {
						type: 'bullets',
						clickable: true,
						bulletClass: 'swiper-pagination-bullet',
						bulletActiveClass: 'swiper-pagination-bullet-active',
						...params.pagination,
					},
				},
				on: ( name, fn ) => {
					handlers[ name ] = handlers[ name ] || [];
					handlers[ name ].push( fn );
				},
				emit: ( name ) =>
					( handlers[ name ] || [] ).forEach( ( fn ) => fn() ),
				slideNext: jest.fn(),
				slidePrev: jest.fn(),
				slideTo: jest.fn(),
				slideToLoop: jest.fn(),
				...rest,
			};
			carousel.goTo = ( index ) => {
				bullets.forEach( ( bullet, position ) => {
					bullet.classList.toggle(
						'swiper-pagination-bullet-active',
						position === index
					);
					// What Swiper's a11y module does on every update.
					bullet.setAttribute( 'tabindex', '0' );
				} );
				carousel.emit( 'paginationUpdate' );
			};
			carousel.goTo( 0 );
			return carousel;
		};
		const stops = ( carousel ) =>
			carousel.pagination.bullets.filter(
				( bullet ) => bullet.getAttribute( 'tabindex' ) === '0'
			);
		const press = ( target, key, init = {} ) => {
			const event = new window.KeyboardEvent( 'keydown', {
				key,
				bubbles: true,
				cancelable: true,
				...init,
			} );
			target.dispatchEvent( event );
			return event;
		};

		it( 'leaves one tab stop, on the current bullet', () => {
			const carousel = createCarousel();
			bindBulletFocus( carousel );
			expect( stops( carousel ) ).toEqual( [
				carousel.pagination.bullets[ 0 ],
			] );
			expect(
				carousel.pagination.bullets[ 5 ].getAttribute( 'tabindex' )
			).toBe( '-1' );
			// Names stay Swiper's.
			expect(
				carousel.pagination.bullets[ 5 ].getAttribute( 'aria-label' )
			).toBe( 'Go to slide 6' );
		} );

		it( 'does so with the bullets of an older Swiper', () => {
			const carousel = createCarousel();
			const { bullets } = carousel.pagination;
			carousel.pagination.bullets = olderSwiperList( bullets );
			bindBulletFocus( carousel );
			expect(
				bullets.map( ( bullet ) => bullet.getAttribute( 'tabindex' ) )
			).toEqual( [ '0', ...Array( bullets.length - 1 ).fill( '-1' ) ] );
		} );

		it( 'moves the tab stop with the current slide after each update', () => {
			const carousel = createCarousel();
			bindBulletFocus( carousel );
			carousel.goTo( 4 );
			expect( stops( carousel ) ).toEqual( [
				carousel.pagination.bullets[ 4 ],
			] );

			// A new render (a breakpoint, a loop change) draws new bullets.
			carousel.pagination.bullets.forEach( ( bullet ) =>
				bullet.setAttribute( 'tabindex', '0' )
			);
			carousel.emit( 'paginationRender' );
			expect( stops( carousel ) ).toHaveLength( 1 );
		} );

		it( 'moves the carousel with the arrow keys and keeps focus on the current bullet', () => {
			const carousel = createCarousel();
			carousel.slideNext.mockImplementation( () => carousel.goTo( 1 ) );
			bindBulletFocus( carousel );
			const [ first, second ] = carousel.pagination.bullets;
			first.focus();

			const event = press( first, 'ArrowRight' );
			expect( event.defaultPrevented ).toBe( true );
			expect( carousel.slideNext ).toHaveBeenCalledTimes( 1 );
			expect( document.activeElement ).toBe( second );
			expect( stops( carousel ) ).toEqual( [ second ] );

			press( second, 'ArrowLeft' );
			expect( carousel.slidePrev ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'goes to the first and the last slide with Home and End', () => {
			const carousel = createCarousel();
			bindBulletFocus( carousel );
			const [ first ] = carousel.pagination.bullets;
			press( first, 'End' );
			press( first, 'Home' );
			expect( carousel.slideTo ).toHaveBeenNthCalledWith( 1, 11 );
			expect( carousel.slideTo ).toHaveBeenNthCalledWith( 2, 0 );

			const looped = createCarousel( { params: { loop: true } } );
			bindBulletFocus( looped );
			press( looped.pagination.bullets[ 0 ], 'End' );
			expect( looped.slideToLoop ).toHaveBeenCalledWith( 11 );
		} );

		it( 'mirrors the arrows right to left and uses Up and Down when vertical', () => {
			const rtl = createCarousel( { rtlTranslate: true } );
			bindBulletFocus( rtl );
			press( rtl.pagination.bullets[ 0 ], 'ArrowLeft' );
			expect( rtl.slideNext ).toHaveBeenCalledTimes( 1 );
			expect( rtl.slidePrev ).not.toHaveBeenCalled();

			const vertical = createCarousel( {
				params: { direction: 'vertical' },
			} );
			bindBulletFocus( vertical );
			const bullet = vertical.pagination.bullets[ 0 ];
			press( bullet, 'ArrowDown' );
			press( bullet, 'ArrowUp' );
			const sideways = press( bullet, 'ArrowRight' );
			expect( vertical.slideNext ).toHaveBeenCalledTimes( 1 );
			expect( vertical.slidePrev ).toHaveBeenCalledTimes( 1 );
			expect( sideways.defaultPrevented ).toBe( false );
		} );

		it( "keeps the arrow press from Swiper's keyboard module", () => {
			const carousel = createCarousel();
			bindBulletFocus( carousel );
			const onDocument = jest.fn();
			document.addEventListener( 'keydown', onDocument );
			press( carousel.pagination.bullets[ 0 ], 'ArrowRight' );
			// Enter, Space, Tab and modified keys pass on.
			press( carousel.pagination.bullets[ 0 ], 'Enter' );
			press( carousel.pagination.bullets[ 0 ], 'Tab' );
			press( carousel.pagination.bullets[ 0 ], 'ArrowRight', {
				shiftKey: true,
			} );
			document.removeEventListener( 'keydown', onDocument );
			expect( onDocument ).toHaveBeenCalledTimes( 3 );
			expect( carousel.slideNext ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'listens once per pagination and follows a re-created carousel', () => {
			const carousel = createCarousel();
			bindBulletFocus( carousel );
			const recreated = {
				...carousel,
				slideNext: jest.fn(),
			};
			carousel.destroyed = true;
			bindBulletFocus( recreated );
			press( carousel.pagination.bullets[ 0 ], 'ArrowRight' );
			expect( carousel.slideNext ).not.toHaveBeenCalled();
			expect( recreated.slideNext ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'leaves other pagination alone', () => {
			const fraction = createCarousel( {
				params: { pagination: { type: 'fraction' } },
			} );
			bindBulletFocus( fraction );
			expect( stops( fraction ) ).toHaveLength( 12 );

			const plain = createCarousel( {
				params: { pagination: { clickable: false } },
			} );
			bindBulletFocus( plain );
			expect( stops( plain ) ).toHaveLength( 12 );

			expect( () => bindBulletFocus( undefined ) ).not.toThrow();
			expect( () =>
				bindBulletFocus( { params: {}, pagination: { el: null } } )
			).not.toThrow();
		} );
	} );
} );
