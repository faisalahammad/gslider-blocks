/**
 * The labels step aside for the divider.
 */
import { fadeLabels, labelOpacity } from '../labels';
import { curveSeam, diagonalSeam, leaning } from '../seam';

const SIZE = 400;

/** Both labels: 14px from the edge of their image, 60px and 50px long. */
const PLACES = {
	before: { start: 14, end: 74 },
	after: { start: 336, end: 386 },
	size: SIZE,
};

/** The same frame, with each image on the other side. */
const MIRRORED = {
	before: { start: 326, end: 386 },
	after: { start: 14, end: 64 },
	size: SIZE,
};

const shareAt = ( px ) => ( px / SIZE ) * 100;

describe( 'labelOpacity', () => {
	it.each( [
		[ 100, 1 ],
		[ 36, 1 ],
		[ 24, 0.5 ],
		[ 12, 0 ],
		[ 0, 0 ],
		// The divider is on the label or past it.
		[ -30, 0 ],
		[ -74, 0 ],
	] )( 'at %d px from the before label is %d', ( distance, opacity ) => {
		const value = shareAt( 74 + distance );
		expect( labelOpacity( value, PLACES ).before ).toBeCloseTo( opacity );
		const mirrored = shareAt( SIZE - 326 + distance );
		expect( labelOpacity( mirrored, MIRRORED ).before ).toBeCloseTo(
			opacity
		);
	} );

	it.each( [
		[ 36, 1 ],
		[ 24, 0.5 ],
		[ 12, 0 ],
		[ -50, 0 ],
	] )( 'at %d px from the after label is %d', ( distance, opacity ) => {
		const value = shareAt( 336 - distance );
		expect( labelOpacity( value, PLACES ).after ).toBeCloseTo( opacity );
		const mirrored = shareAt( SIZE - 64 - distance );
		expect( labelOpacity( mirrored, MIRRORED ).after ).toBeCloseTo(
			opacity
		);
	} );

	it.each( [
		[ 74, 1 ],
		[ 62, 0.5 ],
		[ 50, 0 ],
	] )( 'with a room of 74px, at %d px is %d', ( distance, opacity ) => {
		const before = shareAt( 74 + distance );
		const after = shareAt( 336 - distance );
		const places = { ...PLACES, room: 74 };
		expect( labelOpacity( before, places ).before ).toBeCloseTo( opacity );
		expect( labelOpacity( after, places ).after ).toBeCloseTo( opacity );
	} );

	it.each( [ [ PLACES ], [ MIRRORED ] ] )(
		'leaves only the label of the image that shows',
		( places ) => {
			expect( labelOpacity( 0, places ) ).toEqual( {
				before: 0,
				after: 1,
			} );
			expect( labelOpacity( 50, places ) ).toEqual( {
				before: 1,
				after: 1,
			} );
			expect( labelOpacity( 100, places ) ).toEqual( {
				before: 1,
				after: 0,
			} );
		}
	);

	// The labels are at the bottom of a frame 200px high, 172px to 200px down.
	const CROSS = {
		before: { start: 172, end: 200 },
		after: { start: 172, end: 200 },
		size: 200,
	};

	it( 'counts from the seam at the label, not from the divider', () => {
		// The seam ends 40px further to the left at the bottom.
		const near = shareAt( 74 + 40 + 24 );
		expect(
			labelOpacity( near, PLACES, leaning( 10 ), CROSS ).before
		).toBeCloseTo( 0.5 );
		expect( labelOpacity( near, PLACES, undefined, CROSS ).before ).toBe(
			1
		);
		// To the right with the other slant, over the after label: its lower
		// end is the nearer one.
		const far = shareAt( 336 - 40 - 24 );
		expect(
			labelOpacity( far, PLACES, leaning( -10 ), CROSS ).after
		).toBeCloseTo( 0.5 );
		// At the upper end of the label it leans less.
		expect(
			labelOpacity(
				shareAt( 336 + 28.8 - 24 ),
				PLACES,
				leaning( 10 ),
				CROSS
			).after
		).toBeCloseTo( 0.5 );
		// Mirrored: the seam leans the same way for the eye.
		expect(
			labelOpacity(
				shareAt( SIZE - 64 - 40 - 24 ),
				MIRRORED,
				leaning( 10 ),
				CROSS
			).after
		).toBeCloseTo( 0.5 );
	} );
} );

describe( 'a curve', () => {
	const wrapper = ( name ) => {
		const element = document.createElement( 'div' );
		element.className = `is-type-curve ${ name }`;
		return element;
	};
	const knowsShape = ( isKnown ) => {
		window.CSS = { supports: () => isKnown };
	};
	const offsets = ( name, value, isMirrored ) => {
		const at = curveSeam( wrapper( name ) )( null, value );
		return [ 0, 0.25, 0.5, 0.75, 1 ].map(
			( along ) => +at( along, isMirrored ).toFixed( 2 ) + 0
		);
	};

	afterEach( () => {
		delete window.CSS;
	} );

	it( 'bends as in the stylesheet, less near an end, and mirrored', () => {
		knowsShape( true );
		expect( offsets( 'is-curve-wave', 50, false ) ).toEqual( [
			0, 6, 0, -6, 0,
		] );
		expect( offsets( 'is-curve-wave', 98, false ) ).toEqual( [
			0, 2, 0, -2, 0,
		] );
		expect( offsets( 'is-curve-arc', 50, false ) ).toEqual( [
			-6, -1.42, 0, -1.42, -6,
		] );
		expect( offsets( 'is-curve-arc', 50, true ) ).toEqual( [
			6, 1.42, 0, 1.42, 6,
		] );
		expect( offsets( 'is-curve-arc', 0, false ) ).toEqual( [
			0, 0, 0, 0, 0,
		] );
	} );

	it( 'is the ellipse of the stylesheet between the ends of a bend', () => {
		knowsShape( true );
		const wave = curveSeam( wrapper( 'is-curve-wave' ) )( null, 50 );
		expect( wave( 0.05, false ) ).toBeCloseTo( 2.32 );
		expect( wave( 0.95, false ) ).toBeCloseTo( -2.32 );
	} );

	it( 'finds a bend that no end and no middle of a wide label is at', () => {
		knowsShape( true );
		const seam = curveSeam( wrapper( 'is-curve-wave' ) )( null, 11 );
		const along = { start: 14, end: 386 };
		// The divider is at 79px, and its bend at 36px crosses the label.
		expect(
			labelOpacity(
				11,
				{
					before: { start: 14, end: 42 },
					after: { start: 678, end: 706 },
					size: 720,
				},
				seam,
				{ before: along, after: along, size: 400 }
			).before
		).toBe( 0 );
	} );

	it( 'is straight in a browser that cannot draw it', () => {
		knowsShape( false );
		expect( curveSeam( wrapper( 'is-curve-wave' ) ) ).toBeUndefined();
		delete window.CSS;
		expect( curveSeam( wrapper( 'is-curve-wave' ) ) ).toBeUndefined();
	} );

	it( 'counts the nearest point of a bend, also between the ends of a label', () => {
		knowsShape( true );
		const seam = curveSeam( wrapper( 'is-curve-wave' ) )( null, 40 );
		// Around the furthest point of the lower bend, 24px to the left.
		const cross = {
			before: { start: 120, end: 180 },
			after: { start: 120, end: 180 },
			size: 200,
		};
		expect(
			labelOpacity( shareAt( 74 + 24 + 24 ), PLACES, seam, cross ).before
		).toBeCloseTo( 0.5 );
	} );
} );

describe( 'three images', () => {
	// The frame is 300px wide: the dividers are at 99px and at 201px.
	const places = {
		before: { start: 14, end: 70 },
		middle: { start: 120, end: 180 },
		after: { start: 230, end: 286 },
		size: 300,
	};
	const mirror = ( { start, end } ) => ( {
		start: 300 - end,
		end: 300 - start,
	} );
	const mirrored = {
		before: mirror( places.before ),
		middle: mirror( places.middle ),
		after: mirror( places.after ),
		size: 300,
	};

	it.each( [
		[ 'stand whole at the start', 33, 67, [ 1, 1, 1 ] ],
		[ 'middle goes as the first divider comes', 38, 67, [ 1, 0.125, 1 ] ],
		[ 'middle is gone behind the first divider', 60, 80, [ 1, 0, 0 ] ],
		[ 'middle is gone before the second divider', 5, 50, [ 0, 0, 1 ] ],
		[ 'after goes as the second divider comes', 33, 74, [ 1, 1, 0.25 ] ],
	] )( '%s', ( name, first, second, expected ) => {
		for ( const seen of [ places, mirrored ] ) {
			const { before, middle, after } = labelOpacity(
				first,
				seen,
				0,
				undefined,
				second
			);
			[ before, middle, after ].forEach( ( opacity, index ) =>
				expect( opacity ).toBeCloseTo( expected[ index ] )
			);
		}
	} );
} );

describe( 'fadeLabels', () => {
	let sizes;
	let wrapper;
	let frame;
	let stop;
	let frames;
	let axis;

	const label = ( side ) =>
		wrapper.querySelector( `.gslider-before-after-label.is-${ side }` );
	const shown = () =>
		[ 'before', 'after' ].map( ( side ) =>
			label( side ).style.getPropertyValue( '--gslider-ba-label-opacity' )
		);
	const moveTo = async ( value ) => {
		frame.style.setProperty( '--gslider-ba-position', `${ value }%` );
		await Promise.resolve();
	};
	const place = ( element, box ) =>
		Object.entries( box ).forEach( ( [ name, value ] ) =>
			Object.defineProperty( element, name, {
				value,
				configurable: true,
			} )
		);
	const addLabels = () => {
		frame.insertAdjacentHTML(
			'afterbegin',
			[ 'before', 'after' ]
				.map(
					( side ) =>
						`<span class="gslider-before-after-label is-${ side }"></span>`
				)
				.join( '' )
		);
		place( label( 'before' ), {
			offsetLeft: 14,
			offsetWidth: 60,
			offsetTop: 14,
			offsetHeight: 28,
		} );
		place( label( 'after' ), {
			offsetLeft: 336,
			offsetWidth: 50,
			offsetTop: 258,
			offsetHeight: 28,
		} );
	};

	beforeEach( () => {
		sizes = null;
		frames = [];
		axis = '';
		global.ResizeObserver = class {
			constructor( callback ) {
				this.tell = callback;
				this.observed = [];
				sizes = this;
			}
			observe( element ) {
				this.observed.push( element );
			}
			disconnect() {
				this.observed = [];
			}
		};
		jest.spyOn( window, 'requestAnimationFrame' ).mockImplementation(
			( callback ) => frames.push( callback )
		);
		jest.spyOn( window, 'cancelAnimationFrame' ).mockImplementation( () => {
			frames = [];
		} );
		const { getComputedStyle } = window;
		jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
			( element ) => ( {
				getPropertyValue: ( name ) =>
					name === '--gslider-ba-axis'
						? axis
						: getComputedStyle( element ).getPropertyValue( name ),
			} )
		);
		document.body.innerHTML =
			'<div class="gslider-before-after-wrapper"><div class="gslider-before-after-frame"><span class="gslider-before-after-handle"></span></div></div>';
		wrapper = document.body.firstElementChild;
		frame = wrapper.firstElementChild;
		place( frame, { clientWidth: SIZE, clientHeight: 300 } );
		addLabels();
		stop = fadeLabels( wrapper );
	} );

	afterEach( () => {
		stop();
		jest.restoreAllMocks();
		delete global.ResizeObserver;
	} );

	it( 'counts from a seam that leans only for a type that has one', async () => {
		stop();
		// The browser gives this to every type, as it is registered.
		const { getPropertyValue } = window.CSSStyleDeclaration.prototype;
		jest.spyOn(
			window.CSSStyleDeclaration.prototype,
			'getPropertyValue'
		).mockImplementation( function ( name ) {
			return name === '--gslider-ba-lean'
				? '-13.4%'
				: getPropertyValue.call( this, name );
		} );
		await moveTo( 30 );
		stop = fadeLabels( wrapper );
		sizes.tell();
		expect( shown() ).toEqual( [ '1', '1' ] );
		stop();
		stop = fadeLabels( wrapper, diagonalSeam );
		sizes.tell();
		expect( shown() ).toEqual( [ '0', '1' ] );
	} );

	it( 'counts from where a label in the middle is seen', async () => {
		stop();
		axis = 'y';
		// Up and down, a label in the middle begins at 50% and is moved back.
		[ 'before', 'after' ].forEach( ( side ) =>
			place( label( side ), { offsetLeft: 200, offsetWidth: 300 } )
		);
		window.getComputedStyle.mockImplementation( ( element ) => ( {
			getPropertyValue: ( name ) => {
				if ( name === 'translate' ) {
					return element.className.includes( 'label' )
						? '-50%'
						: 'none';
				}
				return name === '--gslider-ba-axis'
					? axis
					: element.style.getPropertyValue( name );
			},
		} ) );
		const alongs = [];
		stop = fadeLabels( wrapper, () => ( along ) => {
			alongs.push( along * SIZE );
			return 0;
		} );
		sizes.tell();
		expect( Math.min( ...alongs ) ).toBe( 50 );
		expect( Math.max( ...alongs ) ).toBe( 350 );
	} );

	it( 'waits for the sizes, then follows the divider', async () => {
		expect( shown() ).toEqual( [ '', '' ] );
		sizes.tell();
		// Without a position the divider is in the middle.
		expect( shown() ).toEqual( [ '1', '1' ] );
		await moveTo( 0 );
		expect( shown() ).toEqual( [ '0', '1' ] );
		await moveTo( shareAt( 312 ) );
		expect( shown() ).toEqual( [ '1', '0.5' ] );
	} );

	it( 'reads the sizes again when they change', async () => {
		sizes.tell();
		await moveTo( shareAt( 110 ) );
		expect( shown()[ 0 ] ).toBe( '1' );
		place( label( 'before' ), { offsetWidth: 72 } );
		sizes.tell();
		expect( shown()[ 0 ] ).toBe( '0.5' );
		place( label( 'before' ), { offsetWidth: 60 } );
		window.dispatchEvent( new window.Event( 'resize' ) );
		expect( shown()[ 0 ] ).toBe( '1' );
	} );

	it( 'counts from top to bottom for a divider that goes up and down', async () => {
		axis = 'y';
		sizes.tell();
		// 66px from the top, 24px below the label.
		await moveTo( 22 );
		expect( shown() ).toEqual( [ '0.5', '1' ] );
	} );

	it( 'keeps the room that the stylesheet has for the handle', async () => {
		sizes.tell();
		await moveTo( shareAt( 110 ) );
		expect( shown()[ 0 ] ).toBe( '1' );
		// Another device or another setting: only the handle has another size.
		expect( sizes.observed ).toContain(
			frame.querySelector( '.gslider-before-after-handle' )
		);
		frame.style.setProperty( '--gslider-ba-label-room', '48px' );
		sizes.tell();
		expect( shown()[ 0 ] ).toBe( '0.5' );
		// What a browser says that does not know registered properties.
		frame.style.setProperty(
			'--gslider-ba-label-room',
			'max(36px, calc(68px / 2 + 14px))'
		);
		sizes.tell();
		expect( shown()[ 0 ] ).toBe( '1' );
	} );

	it( 'draws every frame of a glide, and no more after it', async () => {
		sizes.tell();
		const glide = {
			transitionProperty: '--gslider-ba-position',
			playState: 'running',
		};
		frame.getAnimations = () => [ glide ];
		await moveTo( 40 );
		expect( frames ).toHaveLength( 1 );
		frames.pop()();
		expect( frames ).toHaveLength( 1 );
		glide.playState = 'finished';
		frames.pop()();
		expect( frames ).toEqual( [] );

		// Another animation of the frame is none of the divider.
		frame.getAnimations = () => [
			{ transitionProperty: 'opacity', playState: 'running' },
			{ playState: 'running' },
		];
		await moveTo( 41 );
		expect( frames ).toEqual( [] );
	} );

	it( 'follows a divider that moves with the page scroll', () => {
		const scroll = () =>
			window.dispatchEvent( new window.Event( 'scroll' ) );
		sizes.tell();
		scroll();
		expect( frames ).toHaveLength( 0 );
		stop();

		wrapper.classList.add( 'has-scroll-move' );
		stop = fadeLabels( wrapper );
		sizes.tell();
		expect( shown() ).toEqual( [ '1', '1' ] );
		// The stylesheet moves it: no attribute changes.
		const style = window.getComputedStyle;
		window.getComputedStyle = ( element ) => ( {
			getPropertyValue: ( name ) =>
				name === '--gslider-ba-position'
					? '0%'
					: style( element ).getPropertyValue( name ),
		} );
		scroll();
		expect( frames ).toHaveLength( 1 );
		frames.pop()();
		expect( shown() ).toEqual( [ '0', '1' ] );
		stop();
		scroll();
		expect( frames ).toHaveLength( 0 );
		window.getComputedStyle = style;
	} );

	it( 'does nothing on a page scroll while out of view', () => {
		const scroll = () =>
			window.dispatchEvent( new window.Event( 'scroll' ) );
		let show;
		const disconnect = jest.fn();
		window.IntersectionObserver = class {
			constructor( callback ) {
				show = ( isIntersecting ) => callback( [ { isIntersecting } ] );
			}
			observe() {}
			disconnect = disconnect;
		};
		stop();
		wrapper.classList.add( 'has-scroll-move' );
		stop = fadeLabels( wrapper );
		sizes.tell();
		window.getComputedStyle.mockClear();
		scroll();
		expect( frames ).toHaveLength( 0 );

		show( true );
		expect( window.getComputedStyle ).toHaveBeenCalledTimes( 1 );
		scroll();
		expect( frames ).toHaveLength( 1 );

		show( false );
		expect( frames ).toHaveLength( 0 );
		scroll();
		expect( frames ).toHaveLength( 0 );

		show( true );
		stop();
		scroll();
		expect( frames ).toHaveLength( 0 );
		expect( disconnect ).toHaveBeenCalled();
		delete window.IntersectionObserver;
	} );

	it( 'finds labels that are taken away and put back', async () => {
		label( 'before' ).remove();
		label( 'after' ).remove();
		await Promise.resolve();
		expect( sizes.observed ).toEqual( [] );
		addLabels();
		await moveTo( 0 );
		expect( shown() ).toEqual( [ '0', '1' ] );
		expect( sizes.observed ).toEqual( [
			frame,
			label( 'before' ),
			label( 'after' ),
			frame.querySelector( '.gslider-before-after-handle' ),
		] );
	} );

	it( 'stops and leaves the labels as they are', async () => {
		sizes.tell();
		await moveTo( 0 );
		stop();
		await moveTo( 100 );
		window.dispatchEvent( new window.Event( 'resize' ) );
		expect( shown() ).toEqual( [ '0', '1' ] );
		expect( sizes.observed ).toEqual( [] );
	} );

	it( 'stops in the middle of a glide', async () => {
		sizes.tell();
		frame.getAnimations = () => [
			{
				transitionProperty: '--gslider-ba-position',
				playState: 'running',
			},
		];
		await moveTo( 40 );
		expect( frames ).toHaveLength( 1 );
		stop();
		expect( frames ).toEqual( [] );
	} );

	it( 'stops by itself when the comparison has left the page', async () => {
		sizes.tell();
		wrapper.remove();
		const removed = jest.spyOn( window, 'removeEventListener' );
		// The size of an element that is gone changes to nothing.
		sizes.tell();
		expect( sizes.observed ).toEqual( [] );
		expect( removed ).toHaveBeenCalledWith(
			'resize',
			expect.any( Function )
		);
		await moveTo( 0 );
		expect( shown() ).toEqual( [ '1', '1' ] );
	} );

	it( 'does nothing without a frame', () => {
		expect( () =>
			fadeLabels( document.createElement( 'div' ) )()
		).not.toThrow();
	} );
} );
