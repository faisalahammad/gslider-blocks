/**
 * The line that follows the time autoplay has left.
 */
import bindAutoplayProgress from '../autoplayProgress';

const makeSwiper = () => {
	const listeners = new Set();
	return {
		on: ( name, listener ) =>
			name === 'autoplayTimeLeft' && listeners.add( listener ),
		off: ( name, listener ) => listeners.delete( listener ),
		left: ( part ) =>
			listeners.forEach( ( listener ) =>
				listener( {}, part * 1000, part )
			),
	};
};

describe( 'bindAutoplayProgress', () => {
	it.each( [
		[ 1, 'scaleX(0)' ],
		[ 0.25, 'scaleX(0.75)' ],
		[ 0, 'scaleX(1)' ],
		// The last slide of an autoplay that stops there.
		[ -3, 'scaleX(1)' ],
		[ 1.2, 'scaleX(0)' ],
	] )( 'with %s of the time left: %s', ( part, transform ) => {
		const swiper = makeSwiper();
		const fill = document.createElement( 'span' );
		bindAutoplayProgress( swiper, fill );
		swiper.left( part );
		expect( fill.style.transform ).toBe( transform );
	} );

	it( 'starts empty with a new Swiper, and follows only that one', () => {
		const first = makeSwiper();
		const fill = document.createElement( 'span' );
		const unbind = bindAutoplayProgress( first, fill );
		first.left( 0.5 );
		unbind();

		const second = makeSwiper();
		bindAutoplayProgress( second, fill );
		expect( fill.style.transform ).toBe( '' );
		first.left( 0.1 );
		expect( fill.style.transform ).toBe( '' );
		second.left( 0.5 );
		expect( fill.style.transform ).toBe( 'scaleX(0.5)' );
	} );

	it.each( [
		[ 'ltr', 'left' ],
		[ 'rtl', 'right' ],
	] )( 'in a page that runs %s, it fills from the %s', ( dir, side ) => {
		const fill = document.createElement( 'span' );
		// Set on the element, as jsdom does not inherit it.
		fill.style.direction = dir;
		document.body.append( fill );
		bindAutoplayProgress( makeSwiper(), fill );
		expect( fill.style.transformOrigin ).toContain( side );
		fill.remove();
	} );
} );
