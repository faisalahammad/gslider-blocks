import { PAN_STEP, ZOOM_SETTLE_DELAY } from '../core/constants.js';
import { createElement, setAttr } from '../core/dom.js';
import { focusedElement, moveFocus } from '../core/focus.js';
import { drawIcon, type Icons } from '../core/icons.js';
import { isTaken } from '../core/keyboard.js';
import type {
	ModuleApi,
	ProvidedMethod,
	ZenLightboxModule,
} from '../core/module.js';
import type { Point } from '../engines/engine.js';
import { createZoomController } from '../zoom/controller.js';
import { filePixelWidth, itemMaxRatio, wheelRatio } from '../zoom/math.js';
import { createPinchRecognizer } from '../zoom/pinch.js';

/** The buttons that move a zoomed image, and the way it goes on the screen. */
const PAN = [
	[ 'up', 'panUp', 'ArrowUp', 0, -PAN_STEP ],
	[ 'down', 'panDown', 'ArrowDown', 0, PAN_STEP ],
	[ 'left', 'panLeft', 'ArrowLeft', -PAN_STEP, 0 ],
	[ 'right', 'panRight', 'ArrowRight', PAN_STEP, 0 ],
] as const;

/** Keys that the option `shortcuts` turns off. */
const SHORTCUTS = new Map< string, 'in' | 'out' | 'reset' >( [
	[ '+', 'in' ],
	[ '=', 'in' ],
	[ '-', 'out' ],
	[ '0', 'reset' ],
] );

/** What Safari on a Mac sends for a pinch on a trackpad. No standard has it. */
interface PinchEvent extends MouseEvent {
	/** 1 where the pinch began. */
	readonly scale: number;
}

/** A zoom with the wheel or a pinch, from its first event to a short rest. */
interface Run {
	/** The ratio before it. */
	readonly from: number;
	/** What the hand asks for. The controller drops steps that are too small. */
	wanted: number;
	/** What the controller made of it. */
	reached: number;
	point: Point;
	frame: number;
	timer: ReturnType< typeof setTimeout > | undefined;
}

/** The image that can be zoomed now. */
interface Attached {
	readonly index: number;
	readonly holder: HTMLElement;
	readonly media: HTMLElement;
	readonly image: HTMLImageElement;
	readonly width: number;
	readonly height: number;
}

function setup( api: ModuleApi ) {
	const { lightbox, engine, options, signal } = api;
	const controller = engine.createZoom?.() ?? createZoomController();
	let attached: Attached | null = null;
	let ratio = 1;
	const icons = options.icons as Icons;

	const addButton = (
		id: string,
		name: 'zoomIn' | 'zoomOut' | 'zoomReset'
	) =>
		api.addButton( {
			id,
			label: api.label( name ),
			icon: drawIcon( name, icons ),
			onClick: () => void lightbox[ name ](),
		} );
	const zoomIn = addButton( 'zoom-in', 'zoomIn' );
	const zoomOut = addButton( 'zoom-out', 'zoomOut' );
	const zoomReset = addButton( 'zoom-reset', 'zoomReset' );

	const pan = createElement( 'div', 'zenlightbox-pan' );
	for ( const [ side, name, , dx, dy ] of PAN ) {
		const button = createElement(
			'button',
			`zenlightbox-pan-button zenlightbox-pan-button--${ side }`
		);
		setAttr( button, 'type', 'button' );
		setAttr( button, 'aria-label', api.label( name ) );
		button.append( drawIcon( 'pan', icons ) );
		button.addEventListener( 'click', () => controller.pan( dx, dy ), {
			signal,
		} );
		pan.append( button );
	}
	api.addRegion( 'overlay', pan );

	/** Disables each button that would do nothing. */
	function fitButtons() {
		zoomIn.setDisabled( controller.ratio >= controller.maxRatio );
		zoomOut.setDisabled( controller.ratio <= 1 );
		zoomReset.setDisabled( controller.ratio <= 1 );
	}
	fitButtons();

	/** False while one image goes and the next one may come. */
	let isSteady = true;
	/** Tells a method whether its call has changed something. */
	let changes = 0;
	let run: Run | null = null;
	/** The ratio where a pinch of Safari began. */
	let pinchStart: number | null = null;
	let canDrag = true;
	/** The fingers on the stage. */
	const touches = new Set< number >();

	const observer =
		typeof ResizeObserver === 'function'
			? new ResizeObserver( () => {
					// It also tells the size that an element starts with.
					if (
						attached &&
						( attached.holder.clientWidth !== attached.width ||
							attached.holder.clientHeight !== attached.height )
					) {
						renew();
					}
			  } )
			: null;

	let watched: Element | null = null;

	/** The current item, when it is an image that is there. */
	function findImage() {
		const { index } = lightbox;
		const slide = api.getSlide( index );
		const image = slide?.media?.querySelector( 'img' );
		return slide?.item.type === 'image' &&
			image &&
			slide.holder.classList.contains( 'is-loaded' )
			? { index, holder: slide.holder, media: slide.media!, image }
			: null;
	}

	function sayLevel() {
		api.announce(
			api.label( 'zoomLevel', {
				percent: Math.round( ratio * 100 ),
			} )
		);
	}

	/** The hand has pulled the zoomed image past its edge: the track follows. */
	let isLeaving = false;
	let isDragging = false;

	/** The track follows a drag of a fitted image that no finger zooms. */
	function fitDrag() {
		const isFree = isLeaving || ( ratio <= 1 && ! pinch?.isHeld );
		if ( isFree !== canDrag ) {
			canDrag = isFree;
			// The track of a single item never follows a drag.
			if ( ! isFree || lightbox.items.length > 1 ) {
				engine.setDragEnabled( isFree );
			}
		}
	}

	/** The track has gone on, and the new image is fitted, or it came back. */
	function endLeaving() {
		isLeaving = false;
		fitDrag();
	}

	/** The ratio before the fingers came. */
	let pinchFrom = 1;
	const pinch = engine.capabilities.touchZoom
		? null
		: createPinchRecognizer( {
				stage: api.elements.stage,
				controller,
				signal,
				canLeave: () => lightbox.items.length > 1,
				canTap: ( target ) =>
					options.zoomDoubleTap === true &&
					controller.maxRatio > 1 &&
					// The end of a drag may bring another image.
					! isDragging &&
					!! attached?.media.contains( target ),
				onStart() {
					endRun();
					isLeaving = false;
					pinchFrom = ratio;
					api.setState( 'zooming', true );
					fitDrag();
				},
				onEnd( isCut ) {
					api.setState( 'zooming', false );
					if ( ! isCut && pinchFrom !== ratio ) {
						sayLevel();
					}
				},
				onLeave() {
					isLeaving = true;
					fitDrag();
				},
				onRelease() {
					// The end of a drag comes after this, and then the `change`.
					if ( ! isDragging ) {
						endLeaving();
					}
				},
		  } );

	/** Ends a zoom by hand. Returns the ratio before it. */
	function endRun() {
		pinch?.stop();
		if ( ! run ) {
			return ratio;
		}
		const { from, frame, timer } = run;
		run = null;
		cancelAnimationFrame( frame );
		clearTimeout( timer );
		api.setState( 'zooming', false );
		return from;
	}

	/** Zooms by hand, once in each frame. */
	function zoomByHand( to: number, { clientX, clientY }: MouseEvent ) {
		if ( pinch?.isActive ) {
			return;
		}
		// A glide.
		pinch?.stop();
		if ( ! run ) {
			run = {
				from: ratio,
				wanted: ratio,
				reached: ratio,
				point: { x: clientX, y: clientY },
				frame: 0,
				timer: undefined,
			};
			api.setState( 'zooming', true );
		}
		const current = run;
		// Within the limits, or the way back would begin far outside.
		current.wanted = Math.min( Math.max( to, 1 ), controller.maxRatio );
		current.point = { x: clientX, y: clientY };
		current.frame ||= requestAnimationFrame( () => {
			current.frame = 0;
			controller.zoomTo( current.wanted, current.point );
			current.reached = ratio;
		} );
		clearTimeout( current.timer );
		current.timer = setTimeout( () => {
			// A window in the background has no frames.
			if ( current.frame ) {
				controller.zoomTo( current.wanted, current.point );
			}
			if ( endRun() !== ratio ) {
				sayLevel();
			}
		}, ZOOM_SETTLE_DELAY );
	}

	/** Takes the event when the image can zoom, also at a limit. */
	function takeEvent( event: Event ) {
		follow();
		// The first events of a scroll decide: the rest cannot be cancelled.
		if ( controller.maxRatio <= 1 || ! event.cancelable ) {
			return false;
		}
		event.preventDefault();
		return true;
	}

	function onWheel( event: WheelEvent ) {
		// The numbers first: Firefox then gives them in pixels.
		const { deltaX, deltaY, deltaMode, ctrlKey, shiftKey } = event;
		const isSideways =
			Math.abs( deltaX ) > Math.abs( deltaY ) ||
			// Shift turns the wheel, and some browsers do not say it.
			( shiftKey && ! ctrlKey );
		if (
			isSideways ||
			! ( ctrlKey || options.zoomWheel ) ||
			! takeEvent( event )
		) {
			return;
		}
		// A button or a key may have zoomed in between.
		const from = run && run.reached === ratio ? run.wanted : ratio;
		zoomByHand(
			wheelRatio(
				from,
				deltaY,
				deltaMode,
				ctrlKey,
				attached!.holder.clientHeight
			),
			event
		);
	}

	function onPinch( event: PinchEvent ) {
		if ( event.type === 'gestureend' ) {
			pinchStart = null;
			return;
		}
		// Two fingers on a screen send it too, and are not for here.
		if ( touches.size || ! takeEvent( event ) ) {
			return;
		}
		if ( event.type === 'gesturestart' ) {
			pinchStart = ratio;
		}
		pinchStart ??= ratio;
		const to = pinchStart * event.scale;
		if ( Number.isFinite( to ) ) {
			zoomByHand( to, event );
		}
	}

	function countTouches( {
		type,
		pointerType,
		pointerId,
		isPrimary,
	}: PointerEvent ) {
		if ( pointerType !== 'touch' ) {
			return;
		}
		if ( type !== 'pointerdown' ) {
			touches.delete( pointerId );
			return;
		}
		if ( isPrimary ) {
			// The first finger: the end of an earlier one was not told.
			touches.clear();
		}
		touches.add( pointerId );
	}

	function leave() {
		endRun();
		pinchStart = null;
		if ( attached ) {
			isSteady = false;
			controller.detach();
			isSteady = true;
			attached = null;
		}
	}

	/**
	 * The same slide stays watched after a resize. Watched anew it would tell its
	 * size once more, and the browser reports that as an error of the page.
	 */
	function watch( holder: Element | null ) {
		if ( holder !== watched ) {
			if ( watched ) {
				observer?.unobserve( watched );
			}
			if ( holder ) {
				observer?.observe( holder );
			}
			watched = holder;
		}
	}

	/** Goes to the image that is shown now, if it is another one. */
	function follow() {
		const found = findImage();
		if (
			attached &&
			found?.image === attached.image &&
			found.holder === attached.holder
		) {
			return;
		}
		leave();
		watch( found?.holder ?? null );
		if ( ! found ) {
			fitButtons();
			return;
		}
		const { index, holder, media, image } = found;
		const { clientWidth: width, clientHeight: height } = holder;
		attached = { index, holder, media, image, width, height };
		controller.attach( holder, media, {
			step: options.zoomStep as number,
			maxRatio: itemMaxRatio(
				options.zoomMax as number,
				filePixelWidth( image ),
				parseFloat( getComputedStyle( media ).width ),
				window.devicePixelRatio
			),
		} );
		fitButtons();
	}

	/** Back to the fitted image, with a limit from the sizes of now. */
	function renew() {
		leave();
		follow();
	}

	controller.on( 'change', ( state ) => {
		changes++;
		const previousRatio = ratio;
		ratio = state.ratio;
		if ( ratio === previousRatio ) {
			return;
		}
		const isZoomed = ratio > 1;
		// Not between two images: a button that has focus would lose it.
		if ( isSteady ) {
			fitButtons();
		}
		// Before the pan buttons are hidden, or focus would fall out.
		if (
			! isZoomed &&
			pan.contains( focusedElement() ) &&
			! moveFocus( zoomIn.element )
		) {
			moveFocus( api.elements.dialog );
		}
		if ( isZoomed !== previousRatio > 1 ) {
			api.setState( 'zoomed', isZoomed );
			fitDrag();
		}
		const { index } = attached ?? lightbox;
		// On a change the position of the new item is said after it, and only the
		// last text is heard.
		// A zoom by hand says it once, at its end.
		if ( ! run && ! pinch?.isActive ) {
			sayLevel();
		}
		api.emit( 'zoom', { index, ratio, previousRatio } );
	} );

	/** Gives a method to the lightbox. It returns whether something changed. */
	function provide(
		method: ProvidedMethod,
		act: ( ...args: never[] ) => void
	) {
		api.provide( method, ( ...args ) => {
			follow();
			const before = changes;
			act( ...args );
			return changes !== before;
		} );
	}
	provide( 'zoomIn', () => controller.in() );
	provide( 'zoomOut', () => controller.out() );
	provide( 'zoomReset', () => controller.reset() );
	provide( 'zoomTo', ( to: number, point?: Point ) =>
		controller.zoomTo( to, point )
	);

	api.onKey( ( event ) => {
		if ( isTaken( event ) ) {
			return false;
		}
		const shortcut = options.shortcuts
			? SHORTCUTS.get( event.key )
			: undefined;
		// With Shift an arrow marks text.
		const way =
			! event.shiftKey &&
			PAN.find( ( [ , , key ] ) => key === event.key );
		if ( shortcut ) {
			follow();
			controller[ shortcut ]();
		} else if ( way && ratio > 1 ) {
			// Also at the edge: the item must not change all of a sudden.
			controller.pan( way[ 3 ], way[ 4 ] );
		} else {
			return false;
		}
		event.preventDefault();
		return true;
	} );
	const stopDragstart = engine.on( 'dragstart', () => ( isDragging = true ) );
	const stopDragend = engine.on( 'dragend', () => {
		isDragging = false;
		// The `change` of this drag comes in the same task.
		queueMicrotask( endLeaving );
	} );
	const stopTaps = engine.on( 'tap', ( { target, x, y, pointerType } ) => {
		// What a finger does is up to the zoom by touch.
		if (
			options.zoomClick &&
			( pointerType === 'mouse' || pointerType === 'pen' ) &&
			attached?.media.contains( target as Node | null )
		) {
			controller.toggle( { x, y } );
		}
	} );

	api.on( 'load', follow );
	api.on( 'change', renew );
	// After a new list the same image may be in another slide.
	api.on( 'settle', follow );
	// The browser may take another file of the `srcset` after a resize.
	const { stage } = api.elements;
	const listening = { passive: false, signal };
	stage.addEventListener( 'wheel', onWheel, listening );
	for ( const type of [ 'gesturestart', 'gesturechange', 'gestureend' ] ) {
		stage.addEventListener( type, onPinch as EventListener, listening );
	}
	for ( const type of [
		'pointerdown',
		'pointerup',
		'pointercancel',
	] as const ) {
		stage.addEventListener( type, countTouches, { capture: true, signal } );
	}
	stage.addEventListener(
		'load',
		( { target } ) => {
			if ( target === attached?.image && ratio === 1 ) {
				renew();
			}
		},
		{ capture: true, signal }
	);

	return () => {
		stopTaps();
		stopDragstart();
		stopDragend();
		leave();
		observer?.disconnect();
		controller.destroy();
	};
}

/** Zoom of image items, up to where the file has no more detail. */
export const zoom: ZenLightboxModule = Object.freeze( {
	name: 'zoom',
	options: Object.freeze( {
		zoom: { type: 'boolean', default: true },
		zoomStep: { type: 'number', min: 0.1, max: 2, default: 0.5 },
		zoomMax: { type: 'number', min: 1, max: 8, default: 4 },
		zoomClick: { type: 'boolean', default: true },
		zoomWheel: { type: 'boolean', default: true },
		zoomDoubleTap: { type: 'boolean', default: true },
	} as const ),
	setup,
} );
