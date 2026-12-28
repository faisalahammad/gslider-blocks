/**
 * Internal dependencies
 */
import bindTextEntrance from '../textEntrance';

const setUp = ( params = {} ) => {
	const listeners = {};
	const el = document.createElement( 'div' );
	el.innerHTML = '<p>one</p><p>two</p>'.replace(
		/<p>.*?<\/p>/g,
		'<div>$&</div>'
	);
	return {
		el,
		slides: [ ...el.children ],
		activeIndex: 0,
		animating: false,
		destroyed: false,
		params: { slidesPerView: 1, speed: 300, ...params },
		touchEventsData: { isTouched: false },
		on: ( event, listener ) =>
			( listeners[ event ] ??= [] ).push( listener ),
		off: ( event, listener ) => {
			listeners[ event ] = listeners[ event ].filter(
				( bound ) => bound !== listener
			);
		},
		emit: ( event ) =>
			[ ...( listeners[ event ] ?? [] ) ].forEach( ( run ) => run() ),
	};
};
const shown = ( { slides } ) =>
	slides.map( ( slide ) => slide.classList.contains( 'is-text-shown' ) );
const options = { entrance: 'focus', text: 'p' };

it( 'shows the text of the slide in front, and of the old one until it is gone', async () => {
	const swiper = setUp();
	bindTextEntrance( swiper, options );
	expect( swiper.el.className ).toBe( 'is-text-entrance-on' );
	expect( shown( swiper ) ).toEqual( [ true, false ] );

	swiper.activeIndex = 1;
	swiper.emit( 'slideChange' );
	expect( swiper.slides[ 1 ].classList ).toContain( 'is-text-entering' );
	expect( shown( swiper ) ).toEqual( [ true, true ] );
	swiper.emit( 'transitionEnd' );
	expect( shown( swiper ) ).toEqual( [ false, true ] );
	await new Promise( ( done ) => setTimeout( done ) );
	expect( swiper.slides[ 1 ].className ).toBe( 'is-text-shown' );
} );

it( 'hides nothing where several slides show their text', () => {
	const swiper = setUp( { slidesPerView: 3 } );
	bindTextEntrance( swiper, options );
	expect( swiper.el.className ).toBe( '' );
	bindTextEntrance( swiper, { ...options, hasOneText: true } );
	expect( swiper.el.className ).toBe( 'is-text-entrance-on' );
} );

it( 'skips the first slide when asked, and shows every text when destroyed', () => {
	const swiper = setUp();
	bindTextEntrance( swiper, { ...options, skipFirst: true } );
	expect( swiper.slides[ 0 ].className ).toBe( 'is-text-shown' );
	swiper.emit( 'beforeDestroy' );
	expect( swiper.el.className ).toBe( '' );
	expect( shown( swiper ) ).toEqual( [ false, false ] );
} );
