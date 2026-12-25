/** jsdom has no layout: the spec gives the sizes. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ZoomController } from '../../src/engines/engine.js';
import { createZoomController } from '../../src/zoom/controller.js';

const LIMITS = { maxRatio: 3, step: 0.5 };

/** An image of 800 x 600 in a slide of 1000 x 800 that starts at 100, 50. */
function createSlide() {
	const holder = document.createElement( 'div' );
	const media = document.createElement( 'div' );
	media.style.width = '800px';
	media.style.height = '600px';
	holder.append( media );
	document.body.append( holder );
	Object.defineProperties( holder, {
		clientWidth: { value: 1000 },
		clientHeight: { value: 800 },
	} );
	holder.getBoundingClientRect = () => new DOMRect( 100, 50, 1000, 800 );
	return { holder, media };
}

/** Scale, x and y as they stand in the style. */
const written = ( { style }: HTMLElement ) =>
	[ 'scale', 'x', 'y' ].map( ( name ) =>
		style.getPropertyValue( `--zenlightbox-zoom-${ name }` )
	);
const NOTHING = [ '', '', '' ];

let controller: ZoomController;
let slide: ReturnType< typeof createSlide >;
const onChange = vi.fn();

beforeEach( () => {
	// jsdom may lack it.
	vi.stubGlobal(
		'DOMRect',
		class {
			constructor(
				readonly left: number,
				readonly top: number,
				readonly width: number,
				readonly height: number
			) {}
		}
	);
	onChange.mockReset();
	slide = createSlide();
	controller = createZoomController();
	controller.on( 'change', onChange );
	controller.attach( slide.holder, slide.media, LIMITS );
} );
afterEach( () => {
	vi.unstubAllGlobals();
	document.body.replaceChildren();
} );

it( 'starts fitted and has written nothing', () => {
	expect( controller.ratio ).toBe( 1 );
	expect( controller.maxRatio ).toBe( 3 );
	expect( written( slide.media ) ).toEqual( NOTHING );
	expect( onChange ).not.toHaveBeenCalled();
} );

it( 'writes the three properties and tells the change once', () => {
	controller.zoomTo( 2 );
	expect( written( slide.media ) ).toEqual( [ '2', '0px', '0px' ] );
	expect( onChange.mock.calls ).toEqual( [ [ { ratio: 2, x: 0, y: 0 } ] ] );
	controller.zoomTo( 2 );
	controller.zoomTo( NaN );
	controller.zoomTo( 0 );
	expect( onChange ).toHaveBeenCalledOnce();
	controller.zoomTo( 99 );
	expect( controller.ratio ).toBe( 3 );
} );

it( 'keeps what is under a point of the viewport in place', () => {
	// 100 to the right of the centre of the slide and 50 below it.
	const point = { x: 700, y: 500 };
	controller.zoomTo( 2, point );
	expect( written( slide.media ) ).toEqual( [ '2', '-100px', '-50px' ] );
	controller.zoomTo( 2, point );
	expect( onChange ).toHaveBeenCalledOnce();
} );

it( 'goes in and out by a step, and ends at the limits', () => {
	const ratios = ( act: () => void ) =>
		[ 1, 2, 3, 4, 5 ].map( () => {
			act();
			return controller.ratio;
		} );
	expect( ratios( () => controller.in() ) ).toEqual( [ 1.5, 2, 2.5, 3, 3 ] );
	expect( ratios( () => controller.out() ) ).toEqual( [ 2.5, 2, 1.5, 1, 1 ] );
	expect( onChange ).toHaveBeenCalledTimes( 8 );
	expect( written( slide.media ) ).toEqual( NOTHING );
} );

it( 'comes back to exactly 1 with small steps', () => {
	controller.attach( slide.holder, slide.media, { maxRatio: 3, step: 0.1 } );
	for ( let count = 0; count < 12; count++ ) {
		controller.in();
	}
	for ( let count = 0; count < 12; count++ ) {
		controller.out();
	}
	expect( controller.ratio ).toBe( 1 );
} );

it( 'goes back to 1 with one step that is longer than the way', () => {
	controller.attach( slide.holder, slide.media, { maxRatio: 3, step: 2 } );
	controller.zoomTo( 1.5 );
	controller.out();
	expect( controller.ratio ).toBe( 1 );
} );

it( 'switches between fitted and 2, or the limit', () => {
	controller.toggle();
	expect( controller.ratio ).toBe( 2 );
	controller.zoomTo( 2.5 );
	controller.toggle();
	expect( controller.ratio ).toBe( 1 );
	controller.attach( slide.holder, slide.media, { maxRatio: 1.4, step: 1 } );
	controller.toggle();
	expect( controller.ratio ).toBe( 1.4 );
} );

it( 'moves the image up to its edges', () => {
	controller.pan( 10, 10 );
	expect( onChange ).not.toHaveBeenCalled();
	controller.zoomTo( 2 );
	expect( controller.isAtEdge( 'left' ) ).toBe( false );
	controller.pan( -9999, 20 );
	// ( 1600 - 1000 ) / 2
	expect( written( slide.media ) ).toEqual( [ '2', '-300px', '20px' ] );
	expect( controller.isAtEdge( 'left' ) ).toBe( true );
	expect( controller.isAtEdge( 'right' ) ).toBe( false );
	expect( onChange ).toHaveBeenCalledTimes( 2 );
	controller.pan( -5, 0 );
	controller.pan( NaN, 5 );
	expect( onChange ).toHaveBeenCalledTimes( 2 );
} );

it.each( [ 'reset', 'detach', 'destroy' ] as const )(
	'%s() leaves nothing behind',
	( method ) => {
		controller.zoomTo( 2 );
		controller[ method ]();
		controller[ method ]();
		expect( written( slide.media ) ).toEqual( NOTHING );
		expect( controller.ratio ).toBe( 1 );
		expect( onChange ).toHaveBeenCalledTimes( 2 );
		expect( onChange ).toHaveBeenLastCalledWith( { ratio: 1, x: 0, y: 0 } );
	}
);

it( 'does nothing without an image', () => {
	controller.detach();
	controller.in();
	controller.out();
	controller.toggle();
	controller.zoomTo( 2 );
	controller.pan( 5, 5 );
	controller.reset();
	expect( onChange ).not.toHaveBeenCalled();
	expect( controller.maxRatio ).toBe( 1 );
	expect( controller.isAtEdge( 'up' ) ).toBe( true );
} );

it( 'takes the zoom off the image before', () => {
	controller.zoomTo( 2 );
	const next = createSlide();
	controller.attach( next.holder, next.media, LIMITS );
	expect( written( slide.media ) ).toEqual( NOTHING );
	expect( controller.ratio ).toBe( 1 );
	controller.zoomTo( 2 );
	expect( written( slide.media ) ).toEqual( NOTHING );
	expect( written( next.media )[ 0 ] ).toBe( '2' );
} );

it( 'forgets a handler that was taken away', () => {
	const handler = vi.fn();
	controller.on( 'change', handler )();
	controller.zoomTo( 2 );
	expect( handler ).not.toHaveBeenCalled();
} );
