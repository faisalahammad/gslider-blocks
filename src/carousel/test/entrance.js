/**
 * Internal dependencies
 */
import bindEntrance from '../entrance';

jest.mock(
	'@Utils/animation-utils',
	() => jest.requireActual( '../../utils/animation-utils' ),
	{ virtual: true }
);

const CARD = '.gslider-post-carousel-card';

/** Observers created by the code under test. */
let observers = [];

class FakeObserver {
	constructor( callback, options ) {
		this.callback = callback;
		this.options = options;
		this.targets = new Set();
		observers.push( this );
	}
	observe( target ) {
		this.targets.add( target );
	}
	unobserve( target ) {
		this.targets.delete( target );
	}
	enter( target ) {
		this.callback( [ { isIntersecting: true, target } ] );
	}
}

const setReducedMotion = ( matches ) => {
	window.matchMedia = jest.fn( () => ( {
		matches,
		addEventListener() {},
		removeEventListener() {},
	} ) );
};

const wrapperWith = ( settings ) => {
	document.body.innerHTML = `
		<div class="wrapper"${
			settings ? ` data-animation-settings='${ settings }'` : ''
		}>
			<article class="gslider-post-carousel-card gslider-has-entrance-anim gslider-entrance-fadeInUp"><span class="badge"></span></article>
			<article class="gslider-post-carousel-card">No animation</article>
		</div>`;
	return document.querySelector( '.wrapper' );
};

describe( 'Shared carousel: card entrance', () => {
	beforeEach( () => {
		observers = [];
		window.IntersectionObserver = FakeObserver;
		setReducedMotion( false );
	} );

	it( 'starts nothing on load and only observes cards with an entrance', () => {
		const wrapper = wrapperWith();
		bindEntrance( wrapper, CARD );
		const card = wrapper.querySelector( '.gslider-has-entrance-anim' );

		expect( card.classList.contains( 'animated' ) ).toBe( false );
		expect( observers ).toHaveLength( 1 );
		expect( [ ...observers[ 0 ].targets ] ).toEqual( [ card ] );
	} );

	it( 'animates a card when it enters and lets go when its own animation ends', () => {
		const wrapper = wrapperWith();
		bindEntrance( wrapper, CARD );
		const card = wrapper.querySelector( '.gslider-has-entrance-anim' );

		observers[ 0 ].enter( card );
		expect( card.classList.contains( 'animated' ) ).toBe( true );
		expect( card.classList.contains( 'fadeInUp' ) ).toBe( true );
		expect( observers[ 0 ].targets.size ).toBe( 0 );

		// An animation inside the card does not end the entrance.
		card.querySelector( '.badge' ).dispatchEvent(
			new window.Event( 'animationend', { bubbles: true } )
		);
		expect( card.classList.contains( 'animated' ) ).toBe( true );

		card.dispatchEvent( new window.Event( 'animationend' ) );
		expect( card.classList.contains( 'animated' ) ).toBe( false );
		expect( card.classList.contains( 'fadeInUp' ) ).toBe( false );
		expect( card.classList.contains( 'gslider-has-entrance-anim' ) ).toBe(
			true
		);
	} );

	it( 'starts at the block offset, as the shared script shows the card', () => {
		bindEntrance( wrapperWith(), CARD );
		expect( observers[ 0 ].options.threshold ).toBe( 0.15 );

		observers = [];
		bindEntrance(
			wrapperWith( '{"offset":{"Desktop":30,"Tablet":30,"Mobile":30}}' ),
			CARD
		);
		expect( observers[ 0 ].options.threshold ).toBe( 0.3 );

		observers = [];
		bindEntrance(
			wrapperWith( '{"offset":{"Desktop":90,"Tablet":90,"Mobile":90}}' ),
			CARD
		);
		expect( observers[ 0 ].options.threshold ).toBe( 0.5 );
	} );

	it( 'does nothing with reduced motion or without the observer', () => {
		setReducedMotion( true );
		bindEntrance( wrapperWith(), CARD );
		expect( observers ).toHaveLength( 0 );

		setReducedMotion( false );
		delete window.IntersectionObserver;
		expect( () => bindEntrance( wrapperWith(), CARD ) ).not.toThrow();
	} );

	it( 'only takes the cards of the given block', () => {
		bindEntrance( wrapperWith(), '.gslider-product-carousel-card' );
		expect( observers ).toHaveLength( 0 );
	} );
} );
