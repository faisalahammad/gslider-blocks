/**
 * The large view: the comparison itself moves into a dialog and back.
 */

/**
 * Internal dependencies
 */
import { startExpand } from '../expand';

const root = document.documentElement;

let stop;
let parts;
let sizesSeen;

/** What a test does not lay out: the frame is 300px wide and 200px high. */
const rects = {
	frame: { left: 10, top: 100, width: 300, height: 200 },
	first: { left: 0, top: 50, width: 400, height: 36 },
	last: { left: 10, top: 330, width: 300, height: 24 },
	inside: { top: 240, bottom: 288, height: 48 },
	dialog: { left: 100, top: 100, width: 800, height: 600 },
};
const place = ( element, name ) => {
	element.getBoundingClientRect = () => {
		const { left, top, width, height } = rects[ name ];
		return {
			left,
			top,
			width,
			height,
			right: left + width,
			bottom: top + height,
		};
	};
	[ 'offset', 'client' ].forEach( ( kind ) =>
		Object.defineProperties( element, {
			[ `${ kind }Width` ]: { value: rects[ name ].width },
			[ `${ kind }Height` ]: { value: rects[ name ].height },
		} )
	);
};

const RANGE = '<input type="range" class="gslider-before-after-range">';

const TYPES = {
	wipe: [ RANGE, '' ],
	fade: [
		'',
		`<div class="gslider-before-after-ends"><button type="button">Before</button></div>${ RANGE }`,
	],
	switch: [ '', '' ],
};

const add = ( type = 'wipe', before = '' ) => {
	const [ inside, under ] = TYPES[ type ];
	document.body.innerHTML = `${ before }
		<div class="gslider-before-after-wrapper is-type-${ type }">
			<figure class="gslider-before-after">
				${
					type === 'switch'
						? '<div class="gslider-before-after-switch"></div>'
						: ''
				}<div class="gslider-before-after-frame" style="--gslider-ba-position: 30%">
					<img class="gslider-before-after-image is-before" srcset="a.jpg 300w" sizes="auto, 300px" alt="">
					<img class="gslider-before-after-image is-after" srcset="b.jpg 300w" alt="">
					<img class="logo" sizes="10px" alt="">
					<button type="button" class="gslider-before-after-expand" hidden></button>
					${ inside }
				</div>${ under }
				<dialog class="gslider-before-after-dialog"><button type="button" class="gslider-before-after-close"></button></dialog>
				<figcaption>The kitchen</figcaption>
			</figure>
		</div>`;
	const wrapper = document.querySelector( '.gslider-before-after-wrapper' );
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	parts = {
		wrapper,
		figure: wrapper.firstElementChild,
		frame: find( 'frame' ),
		dialog: find( 'dialog' ),
		button: find( 'expand' ),
		close: find( 'close' ),
		input: find( 'range' ),
		ends: find( 'ends' ),
	};
	place( parts.frame, 'frame' );
	place( parts.dialog, 'dialog' );
	if ( type === 'fade' ) {
		place( parts.input, 'last' );
	}
	if ( type === 'switch' ) {
		place( find( 'switch' ), 'first' );
	}
	parts.dialog.showModal = jest.fn( () => {
		parts.dialog.setAttribute( 'open', '' );
	} );
	parts.dialog.close = jest.fn( () =>
		parts.dialog.removeAttribute( 'open' )
	);
	stop = startExpand( wrapper );
	return parts;
};

const send = ( target, type, { x = 0, y = 0, ...more } = {} ) => {
	const event = new window.MouseEvent( type, {
		bubbles: true,
		cancelable: true,
		clientX: x,
		clientY: y,
		...more,
	} );
	target.dispatchEvent( event );
	return event;
};

const childrenOf = ( element ) =>
	[ ...element.children ].map(
		( { className, tagName } ) => className || tagName
	);

beforeEach( () => {
	global.ResizeObserver = class {
		constructor( callback ) {
			sizesSeen = callback;
		}
		observe() {}
		disconnect() {
			sizesSeen = null;
		}
	};
} );

afterEach( () => {
	stop();
	delete global.ResizeObserver;
} );

it( 'leaves a content over the picture on the page, with the place of the frame', () => {
	const { figure, frame, dialog, button, close } = add();
	const stage = document.createElement( 'div' );
	stage.className = 'gslider-before-after-stage';
	stage.innerHTML = '<div class="content"></div>';
	frame.before( stage );
	stage.prepend( frame );
	button.click();
	expect( dialog.firstElementChild ).toBe( frame );
	expect( childrenOf( stage ) ).toEqual( [ 'DIV', 'content' ] );
	expect( stage.firstElementChild.style.height ).toBe( '200px' );
	close.click();
	expect( stage.firstElementChild ).toBe( frame );
	expect( childrenOf( stage ) ).toHaveLength( 2 );
	expect( figure.firstElementChild ).toBe( stage );
} );

it( 'moves the frame itself and leaves a place of the same height', () => {
	const { figure, frame, dialog, button, close } = add();
	expect( button.hidden ).toBe( false );
	button.click();
	expect( dialog.showModal ).toHaveBeenCalledTimes( 1 );
	expect( [ ...dialog.children ] ).toEqual( [ frame, close ] );
	const [ placeholder, next, caption ] = figure.children;
	expect( placeholder.style.height ).toBe( '200px' );
	expect( placeholder.style.width ).toBe( '300px' );
	expect( next ).toBe( dialog );
	expect( caption.tagName ).toBe( 'FIGCAPTION' );
	expect( dialog.style.getPropertyValue( '--gslider-ba-ratio' ) ).toBe(
		'1.5'
	);
	expect( frame.style.getPropertyValue( '--gslider-ba-position' ) ).toBe(
		'30%'
	);
} );

it( 'moves everything back, and the divider is where it was left', () => {
	const { figure, frame, dialog, button, close } = add();
	const before = childrenOf( figure );
	button.click();
	frame.style.setProperty( '--gslider-ba-position', '70%' );
	close.click();
	expect( dialog.close ).toHaveBeenCalledTimes( 1 );
	expect( childrenOf( figure ) ).toEqual( before );
	expect( figure.firstElementChild ).toBe( frame );
	expect( [ ...dialog.children ] ).toEqual( [ close ] );
	expect( frame.style.getPropertyValue( '--gslider-ba-position' ) ).toBe(
		'70%'
	);
	expect( document.activeElement ).toBe( button );
	// Once more.
	button.click();
	expect( dialog.contains( frame ) ).toBe( true );
} );

it( 'takes what stands under the frame of a fade along, and not the caption', () => {
	const { figure, frame, dialog, button, close, ends, input } = add( 'fade' );
	const before = childrenOf( figure );
	button.click();
	expect( [ ...dialog.children ] ).toEqual( [ frame, ends, input, close ] );
	expect( figure.firstElementChild.style.height ).toBe( '254px' );
	expect( document.activeElement ).toBe( input );
	close.click();
	expect( childrenOf( figure ) ).toEqual( before );
} );

it( 'takes the buttons above the frame of a switch along', () => {
	const { figure, dialog, button, close } = add( 'switch' );
	const before = childrenOf( figure );
	button.click();
	expect( childrenOf( dialog ) ).toEqual( [
		'gslider-before-after-switch',
		'gslider-before-after-frame',
		'gslider-before-after-close',
	] );
	expect( figure.firstElementChild.style.height ).toBe( '250px' );
	expect( figure.firstElementChild.style.width ).toBe( '300px' );
	close.click();
	expect( childrenOf( figure ) ).toEqual( before );
} );

it( 'leaves the whole place of a frame that has the buttons on it', () => {
	const { figure, button } = add( 'switch' );
	figure.firstElementChild.getBoundingClientRect = () => rects.inside;
	button.click();
	expect( figure.firstElementChild.style.height ).toBe( '200px' );
} );

it( 'gives the focus to the range input, or to the close button without one', () => {
	const { button, input } = add();
	button.click();
	expect( document.activeElement ).toBe( input );
	stop();
	const other = add( 'switch' );
	other.button.click();
	expect( document.activeElement ).toBe( other.close );
} );

it( 'hides the ring after a press, not after a key', () => {
	const { button, wrapper, close } = add();
	send( button, 'click', { detail: 0 } );
	expect( wrapper.classList.contains( 'is-pointer-focus' ) ).toBe( false );
	close.click();
	send( button, 'click', { detail: 1 } );
	expect( wrapper.classList.contains( 'is-pointer-focus' ) ).toBe( true );
} );

it( 'asks for larger files while it is open, for images that have some', () => {
	const { button, close, frame } = add();
	const sizes = () =>
		[ ...frame.querySelectorAll( 'img' ) ].map( ( image ) =>
			image.getAttribute( 'sizes' )
		);
	const before = sizes();
	expect( before ).toEqual( [ 'auto, 300px', null, '10px' ] );
	button.click();
	expect( sizes() ).toEqual( [ '100vw', '100vw', '10px' ] );
	close.click();
	expect( sizes() ).toEqual( before );
} );

it( 'asks for a wider file where the frame cuts the image at its sides', () => {
	const { button, frame } = add();
	const [ image ] = frame.children;
	image.style.objectFit = 'cover';
	Object.defineProperties( image, {
		naturalWidth: { value: 3000 },
		naturalHeight: { value: 1000 },
	} );
	button.click();
	expect( image.getAttribute( 'sizes' ) ).toBe( '200vw' );
} );

it( 'keeps the divider where the page has it, and gives it back', () => {
	const { button, close, frame } = add();
	const at = () => frame.style.getPropertyValue( '--gslider-ba-position' );
	frame.removeAttribute( 'style' );
	// The test page does not pass on a custom property.
	const { getComputedStyle } = window;
	const styles = jest
		.spyOn( window, 'getComputedStyle' )
		.mockImplementation( ( element ) =>
			element === frame
				? { getPropertyValue: () => '34%' }
				: getComputedStyle( element )
		);
	button.click();
	expect( at() ).toBe( '34%' );
	close.click();
	expect( at() ).toBe( '' );
	// Moved by the visitor.
	button.click();
	frame.style.setProperty( '--gslider-ba-position', '60%' );
	close.click();
	expect( at() ).toBe( '60%' );
	styles.mockRestore();
} );

it( 'keeps the page still while it is open, and writes nothing on it', () => {
	const { button, close, input, frame } = add();
	const press = ( target, key, more ) => {
		const event = new window.KeyboardEvent( 'keydown', {
			bubbles: true,
			cancelable: true,
			key,
			...more,
		} );
		target.dispatchEvent( event );
		return event.defaultPrevented;
	};
	const turn = ( more ) => {
		const event = new window.WheelEvent( 'wheel', {
			bubbles: true,
			cancelable: true,
			...more,
		} );
		frame.dispatchEvent( event );
		return event.defaultPrevented;
	};
	const onPage = jest.fn();
	document.addEventListener( 'keydown', onPage );
	const seen = new window.MutationObserver( () => {} );
	[ root, document.body ].forEach( ( element ) =>
		seen.observe( element, { attributes: true } )
	);

	expect( [ turn(), press( document.body, 'PageDown' ) ] ).toEqual( [
		false,
		false,
	] );
	onPage.mockClear();
	button.click();
	expect( [ turn(), turn( { ctrlKey: true } ) ] ).toEqual( [ true, false ] );
	expect( press( document.body, 'ArrowRight' ) ).toBe( true );
	expect( onPage ).not.toHaveBeenCalled();
	expect( press( document.body, 'Escape' ) ).toBe( false );
	expect( press( close, 'ArrowLeft', { altKey: true } ) ).toBe( false );
	expect( press( close, 'End' ) ).toBe( true );
	expect( press( close, ' ' ) ).toBe( false );
	expect( press( input, ' ' ) ).toBe( true );
	expect( press( input, 'PageDown' ) ).toBe( false );
	close.click();
	expect( [ turn(), press( document.body, 'PageDown' ) ] ).toEqual( [
		false,
		false,
	] );
	expect( seen.takeRecords() ).toEqual( [] );
	seen.disconnect();
	document.removeEventListener( 'keydown', onPage );
} );

it( 'lets a zoomed view move, and puts the page back only when it has moved', () => {
	const zoom = Object.assign( new window.EventTarget(), { scale: 1 } );
	window.visualViewport = zoom;
	window.scrollBy = jest.fn();
	const { button, close, frame, dialog } = add();
	const isStopped = () => {
		const event = new window.WheelEvent( 'wheel', {
			bubbles: true,
			cancelable: true,
		} );
		frame.dispatchEvent( event );
		return event.defaultPrevented;
	};
	const zoomTo = ( scale ) => {
		zoom.scale = scale;
		zoom.dispatchEvent( new window.Event( 'resize' ) );
		return [ dialog.classList.contains( 'is-zoomed' ), isStopped() ];
	};
	const { getBoundingClientRect } = frame;
	let away = 0;
	frame.getClientRects = () => [ {} ];
	frame.getBoundingClientRect = () => {
		const box = getBoundingClientRect.call( frame );
		return { ...box, top: box.top + away };
	};

	button.click();
	expect( zoomTo( 1 ) ).toEqual( [ false, true ] );
	expect( zoomTo( 2 ) ).toEqual( [ true, false ] );
	expect( zoomTo( 1 ) ).toEqual( [ false, true ] );
	close.click();
	expect( window.scrollBy ).not.toHaveBeenCalled();

	// Zoomed before it opens.
	zoom.scale = 2;
	button.click();
	expect( isStopped() ).toBe( false );
	away = -95;
	close.click();
	expect( dialog.classList.contains( 'is-zoomed' ) ).toBe( false );
	expect( window.scrollBy ).toHaveBeenCalledTimes( 1 );
	expect( window.scrollBy ).toHaveBeenCalledWith( {
		left: 0,
		top: -95,
		behavior: 'instant',
	} );

	// Taken off the page.
	button.click();
	away = 0;
	frame.getClientRects = () => [];
	stop();
	expect( window.scrollBy ).toHaveBeenCalledTimes( 1 );
	delete window.visualViewport;
	delete window.scrollBy;
} );

it( 'closes with Escape before the browser does', () => {
	const { dialog, button, frame, figure } = add();
	button.click();
	const event = new window.Event( 'cancel', { cancelable: true } );
	dialog.dispatchEvent( event );
	expect( event.defaultPrevented ).toBe( true );
	expect( dialog.close ).toHaveBeenCalledTimes( 1 );
	expect( figure.firstElementChild ).toBe( frame );
	expect( document.activeElement ).toBe( button );
} );

it( 'moves back when something else closes the dialog', () => {
	const { dialog, button, frame, figure } = add();
	button.click();
	dialog.removeAttribute( 'open' );
	dialog.dispatchEvent( new window.Event( 'close' ) );
	expect( figure.firstElementChild ).toBe( frame );
} );

it( 'stays open when the event of the last closing comes after the next opening', () => {
	const { frame, dialog, button, close } = add();
	button.click();
	close.click();
	button.click();
	dialog.dispatchEvent( new window.Event( 'close' ) );
	expect( dialog.contains( frame ) ).toBe( true );
	expect( dialog.close ).toHaveBeenCalledTimes( 1 );
} );

it( 'closes with a press beside the comparison, not with a drag that ends there', () => {
	const { dialog, button, frame } = add();
	button.click();
	const inside = { x: 200, y: 200 };
	const outside = { x: 50, y: 200 };
	const isOpen = () => dialog.contains( frame );
	// A drag of the divider past the edge.
	send( frame, 'pointerdown', inside );
	send( dialog, 'click', outside );
	expect( isOpen() ).toBe( true );
	// Between the words of a fade.
	send( dialog, 'pointerdown', inside );
	send( dialog, 'click', inside );
	expect( isOpen() ).toBe( true );
	send( dialog, 'pointerdown', outside );
	send( dialog, 'click', inside );
	expect( isOpen() ).toBe( true );
	send( dialog, 'pointerdown', outside );
	send( dialog, 'click', outside );
	expect( isOpen() ).toBe( false );
} );

it( 'keeps its keys and the wheel from a slider around it', () => {
	const { button, close, dialog } = add();
	const seen = jest.fn();
	document.addEventListener( 'keydown', seen );
	document.addEventListener( 'wheel', seen );
	button.click();
	send( close, 'keydown' );
	send( dialog, 'wheel' );
	expect( seen ).not.toHaveBeenCalled();
	document.removeEventListener( 'keydown', seen );
	document.removeEventListener( 'wheel', seen );
} );

it( 'holds the slider around it, whose place does not change with the focus', () => {
	const { button, close, wrapper } = add();
	const log = [];
	const a11y = { scrollOnFocus: true };
	const slider = document.createElement( 'div' );
	slider.className = 'swiper';
	slider.swiper = {
		params: { autoplay: { delay: 1 }, a11y },
		autoplay: {
			running: true,
			paused: false,
			pause: () => log.push( 'pause' ),
			resume: () => log.push( 'resume' ),
		},
		on: () => {},
		off: () => {},
	};
	wrapper.replaceWith( slider );
	slider.append( wrapper );
	slider.addEventListener( 'focusin', ( { target } ) =>
		log.push( [ target, a11y.scrollOnFocus ] )
	);
	button.click();
	expect( log[ 0 ] ).toBe( 'pause' );
	expect( log ).not.toContain( 'resume' );
	close.click();
	expect( log.slice( -2 ) ).toEqual( [ 'resume', [ button, false ] ] );
	expect( a11y.scrollOnFocus ).toBe( true );
} );

it( 'fits the dialog to a frame that gets another shape', () => {
	const { button, dialog } = add();
	button.click();
	const { height } = rects.frame;
	const ratio = () => dialog.style.getPropertyValue( '--gslider-ba-ratio' );
	rects.frame.height = 200.5;
	sizesSeen();
	expect( ratio() ).toBe( '1.5' );
	rects.frame.height = 400;
	sizesSeen();
	rects.frame.height = height;
	expect( ratio() ).not.toBe( '1.5' );
} );

it( 'fits a frame that is lower on the page than in the dialog', () => {
	const { button, dialog } = add();
	const { height } = rects.frame;
	const showModal = dialog.showModal;
	rects.frame.height = 200.5;
	dialog.showModal = () => {
		showModal.call( dialog );
		rects.frame.height = 400;
	};
	button.click();
	rects.frame.height = height;
	const ratio = dialog.style.getPropertyValue( '--gslider-ba-ratio' );
	expect( Number( ratio ) ).toBeLessThan( 1 );
} );

it( 'closes before the page is printed', () => {
	const { button, frame, figure } = add();
	button.click();
	window.dispatchEvent( new window.Event( 'beforeprint' ) );
	expect( figure.firstElementChild ).toBe( frame );
} );

it( 'lets the page go when the comparison leaves it', () => {
	const { button, wrapper, frame, figure } = add();
	button.click();
	wrapper.remove();
	stop();
	const wheel = new window.WheelEvent( 'wheel', { cancelable: true } );
	window.dispatchEvent( wheel );
	expect( wheel.defaultPrevented ).toBe( false );
	expect( figure.firstElementChild ).toBe( frame );
	expect( button.hidden ).toBe( true );
	button.click();
	expect( figure.firstElementChild ).toBe( frame );
} );

it( 'leaves the button hidden in a browser without a dialog, and does nothing without a button', () => {
	const { button, dialog, wrapper } = add();
	stop();
	dialog.showModal = undefined;
	startExpand( wrapper );
	expect( button.hidden ).toBe( true );
	button.remove();
	expect( startExpand( wrapper ) ).toEqual( expect.any( Function ) );
} );

describe( 'With several cases', () => {
	let cases;

	/** Three cases, each with its own frame and dialog. */
	const addCases = () => {
		document.body.innerHTML = `<div class="gslider-before-after-wrapper"><div class="gslider-before-after-cases">${ [
			1, 2, 3,
		]
			.map(
				( number ) => `<div class="gslider-before-after-case">
					<figure class="gslider-before-after"><div class="gslider-before-after-frame">
						<button type="button" class="gslider-before-after-expand" hidden></button>${ RANGE }
					</div><dialog class="gslider-before-after-dialog has-head" aria-labelledby="x-large-${ number }">
						<div class="gslider-before-after-dialog-head">
							<h2 id="x-large-${ number }">Case ${ number }</h2>
							<button type="button" class="gslider-before-after-previous"></button>
							<button type="button" class="gslider-before-after-next"><svg></svg></button>
							<button type="button" class="gslider-before-after-close"></button>
						</div>
					</dialog></figure>
				</div>`
			)
			.join( '' ) }</div></div>`;
		cases = [
			...document.querySelectorAll( '.gslider-before-after-case' ),
		].map( ( element ) => {
			const find = ( name ) =>
				element.querySelector( `.gslider-before-after-${ name }` );
			const one = {
				element,
				frame: find( 'frame' ),
				dialog: find( 'dialog' ),
				head: find( 'dialog-head' ),
				button: find( 'expand' ),
				previous: find( 'previous' ),
				next: find( 'next' ),
				close: find( 'close' ),
				input: find( 'range' ),
			};
			place( one.frame, 'frame' );
			one.frame.scrollIntoView = jest.fn();
			one.dialog.showModal = jest.fn( () => {
				one.dialog.setAttribute( 'open', '' );
			} );
			one.dialog.close = jest.fn( () => {
				one.dialog.removeAttribute( 'open' );
			} );
			return one;
		} );
		const stops = cases.map( ( { element } ) => startExpand( element ) );
		stop = () => stops.forEach( ( stopOne ) => stopOne() );
		return cases;
	};

	/** The places of the open dialogs, and of the frames that are in one. */
	const state = () => ( {
		open: cases.flatMap( ( { dialog }, index ) =>
			dialog.open ? [ index + 1 ] : []
		),
		out: cases.flatMap( ( { dialog, frame }, index ) =>
			dialog.contains( frame ) ? [ index + 1 ] : []
		),
	} );
	const only = ( number ) => ( { open: [ number ], out: [ number ] } );

	it( 'goes to the next and the previous one, round both ends, with the focus on the same button', () => {
		const [ first, second, third ] = addCases();
		second.button.click();
		expect( state() ).toEqual( only( 2 ) );
		expect( second.head.nextElementSibling ).toBe( second.frame );
		expect( document.activeElement ).toBe( second.input );
		second.next.firstElementChild.dispatchEvent(
			new window.MouseEvent( 'click', { bubbles: true } )
		);
		expect( state() ).toEqual( only( 3 ) );
		expect( second.dialog.previousElementSibling ).toBe( second.frame );
		expect( document.activeElement ).toBe( third.next );
		third.next.click();
		expect( state() ).toEqual( only( 1 ) );
		expect( document.activeElement ).toBe( first.next );
		first.previous.click();
		expect( state() ).toEqual( only( 3 ) );
		expect( document.activeElement ).toBe( third.previous );
	} );

	it( 'opens the next dialog before the other one closes, without the movement', () => {
		const [ first, second ] = addCases();
		first.button.click();
		expect( first.dialog.className ).not.toContain( 'is-taking-over' );
		first.dialog.close.mockImplementation( () => {
			expect( second.dialog.open ).toBe( true );
			first.dialog.removeAttribute( 'open' );
		} );
		first.next.click();
		expect( first.dialog.close ).toHaveBeenCalledTimes( 1 );
		expect( second.dialog.className ).toContain( 'is-taking-over' );
		second.close.click();
		second.button.click();
		expect( second.dialog.className ).not.toContain( 'is-taking-over' );
		expect.assertions( 5 );
	} );

	it( 'leaves out a hidden case, and hides the buttons with one left', () => {
		const [ first, second, third ] = addCases();
		second.element.hidden = true;
		first.button.click();
		expect( first.next.hidden ).toBe( false );
		first.next.click();
		expect( state() ).toEqual( only( 3 ) );
		third.close.click();
		first.element.hidden = true;
		third.button.click();
		expect( [ third.previous.hidden, third.next.hidden ] ).toEqual( [
			true,
			true,
		] );
		third.next.click();
		expect( state() ).toEqual( only( 3 ) );
		third.close.click();
		first.element.hidden = false;
		third.button.click();
		expect( third.next.hidden ).toBe( false );
	} );

	it( 'closes at the case shown last: its button has the focus, and it is in view', () => {
		const [ first, second ] = addCases();
		first.button.click();
		first.next.click();
		// The first one is let go with the page as it was.
		expect( first.frame.scrollIntoView ).not.toHaveBeenCalled();
		rects.frame.top = 2000;
		second.dialog.dispatchEvent(
			new window.Event( 'cancel', { cancelable: true } )
		);
		expect( state() ).toEqual( { open: [], out: [] } );
		expect( document.activeElement ).toBe( second.button );
		expect( second.frame.scrollIntoView ).toHaveBeenCalledTimes( 1 );

		// One that was opened itself does not scroll the page.
		second.button.click();
		second.close.click();
		expect( second.frame.scrollIntoView ).toHaveBeenCalledTimes( 1 );
		rects.frame.top = 100;
	} );

	it( 'keeps the page still through every change and lets it go once', () => {
		const [ first, second, third ] = addCases();
		const isStopped = () => {
			const event = new window.WheelEvent( 'wheel', {
				bubbles: true,
				cancelable: true,
			} );
			document.body.dispatchEvent( event );
			return event.defaultPrevented;
		};
		first.button.click();
		expect( isStopped() ).toBe( true );
		first.next.click();
		second.next.click();
		expect( isStopped() ).toBe( true );
		third.close.click();
		expect( isStopped() ).toBe( false );
	} );

	it( 'names each dialog by its own title, also with the same ID twice on the page', () => {
		addCases();
		const copy = document.body.innerHTML;
		stop();
		document.body.innerHTML = copy + copy;
		const elements = [
			...document.querySelectorAll( '.gslider-before-after-case' ),
		];
		elements.forEach( ( { lastElementChild } ) => {
			lastElementChild.querySelector( 'dialog' ).showModal = () => {};
		} );
		const stops = elements.map( ( element ) => startExpand( element ) );
		elements.forEach( ( element ) => {
			const dialog = element.querySelector( 'dialog' );
			expect(
				document.getElementById(
					dialog.getAttribute( 'aria-labelledby' )
				)
			).toBe( dialog.querySelector( 'h2' ) );
		} );
		stop = () => stops.forEach( ( stopOne ) => stopOne() );
	} );
} );
