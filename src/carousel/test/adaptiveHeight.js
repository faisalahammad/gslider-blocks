/**
 * Internal dependencies
 */
import {
	applyAdaptiveHeight,
	keepOneHeight,
	usesAdaptiveHeight,
} from '../adaptiveHeight';

describe( 'Shared carousel: adaptive height', () => {
	it( 'follows the slides only when set, with Equal Heights off, sideways', () => {
		const on = { adaptiveHeight: true, equalHeight: false };
		expect( usesAdaptiveHeight( on, 'horizontal', 'carousel' ) ).toBe(
			true
		);
		expect( usesAdaptiveHeight( {}, 'horizontal', 'carousel' ) ).toBe(
			false
		);
		expect(
			usesAdaptiveHeight(
				{ adaptiveHeight: true },
				'horizontal',
				'carousel'
			)
		).toBe( false );
		expect( usesAdaptiveHeight( on, 'vertical', 'carousel' ) ).toBe(
			false
		);
		expect( usesAdaptiveHeight( on, 'horizontal', 'marquee' ) ).toBe(
			false
		);
	} );

	it( 'keeps one height with reduced motion', () => {
		expect( applyAdaptiveHeight( { autoHeight: true }, true ) ).toEqual( {
			autoHeight: false,
		} );
		expect( applyAdaptiveHeight( { autoHeight: true }, false ) ).toEqual( {
			autoHeight: true,
		} );
		expect( applyAdaptiveHeight( { speed: 300 }, true ) ).toEqual( {
			speed: 300,
		} );
	} );

	it( 'stops a running carousel from following the slides', () => {
		document.body.innerHTML =
			'<div class="swiper swiper-autoheight"><div class="swiper-wrapper" style="height: 420px"></div></div>';
		const swiper = {
			params: { autoHeight: true },
			el: document.querySelector( '.swiper' ),
			wrapperEl: document.querySelector( '.swiper-wrapper' ),
			update: jest.fn(),
		};
		keepOneHeight( swiper );
		expect( swiper.params.autoHeight ).toBe( false );
		expect( swiper.el.classList.contains( 'swiper-autoheight' ) ).toBe(
			false
		);
		expect( swiper.wrapperEl.style.height ).toBe( '' );
		expect( swiper.update ).toHaveBeenCalled();
		expect( () => keepOneHeight( undefined ) ).not.toThrow();
	} );
} );
