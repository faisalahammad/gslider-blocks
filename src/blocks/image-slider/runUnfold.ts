/* eslint-disable import/no-unresolved */
/**
 * The doors of the Unfold layout, on the page and in the editor.
 *
 * Swiper counts the slides and handles the drag, the keys, the controls and
 * autoplay, but does not move the row. Its position becomes the size of each
 * door here, and _unfold.scss draws them.
 */
import { hasKeyboardFocus } from '@Carousel/focusHold';
import type { Swiper, SwiperOptions } from 'swiper/types';
import { doorStates } from './unfold';

const DOOR_CLASS = 'gslider-image-slider-door';

/**
 * Whether a slider has the Unfold layout.
 *
 * @param element The slider wrapper, or an element in it.
 * @return True for doors.
 */
export const isUnfoldSlider = ( element: Element | null | undefined ) =>
	!! element?.closest( '.gslider-image-slider-wrapper.is-mode-unfold' );

/**
 * The settings of a slider that opens doors: Swiper leaves the row where it is.
 * They are not saved, so without this code the block is a normal slider. On
 * phones the doors lie, and a swipe scrolls the page.
 *
 * @param settings Swiper settings.
 * @param element  The slider wrapper.
 * @return The same object for any other slider.
 */
export const withRunningUnfold = < Settings extends SwiperOptions >(
	settings: Settings,
	element: Element
): Settings => {
	if ( ! isUnfoldSlider( element ) ) {
		return settings;
	}
	const { allowTouchMove = true, breakpoints } = settings;
	return {
		...settings,
		virtualTranslate: true,
		// On each device: Swiper keeps what a breakpoint leaves out.
		breakpoints: Object.fromEntries(
			Object.entries( breakpoints ?? {} ).map( ( [ width, params ] ) => [
				width,
				{
					...params,
					allowTouchMove: Number( width ) > 0 && allowTouchMove,
				},
			] )
		),
	};
};

/**
 * What a closed door is called: its caption, or the text of its image.
 *
 * @param slide The slide.
 * @param index Its place.
 * @param count Number of slides.
 */
const nameOf = ( slide: Element, index: number, count: number ) =>
	[
		slide.querySelector( '.gslider-image-slider-door-name' )?.textContent,
		slide.querySelector( 'img' )?.getAttribute( 'alt' ),
	]
		.map( ( text ) => text?.trim() )
		.find( Boolean ) || `${ index + 1 } / ${ count }`;

/**
 * Open and close the doors of a slider with it. Call it right after the Swiper
 * is created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningUnfold().
 */
export const bindUnfold = ( swiper: Swiper ) => {
	const { el, wrapperEl } = swiper;
	const wrapper = el.closest< HTMLElement >(
		'.gslider-image-slider-wrapper'
	);
	// Without a slide, where all of them are hidden, there is no door to open.
	if ( ! wrapper || ! isUnfoldSlider( wrapper ) || ! swiper.slides.length ) {
		return;
	}
	const slides = Array.from( swiper.slides );
	const { ownerDocument } = el;
	const view = ownerDocument.defaultView!;
	const boxOf = ( slide: Element ) =>
		slide.querySelector( '.gslider-image-slider-content-wrapper' );
	let doors = 1;
	let timer = 0;
	let nudge = 0;

	const countDoors = () => {
		const chosen =
			parseInt(
				view
					.getComputedStyle( wrapper )
					.getPropertyValue( '--gslider-unfold-doors' ),
				10
			) || 1;
		doors = Math.min( chosen, slides.length );
		// Without the numbers of a block the stylesheet counts more doors.
		if ( doors < chosen ) {
			wrapperEl.style.setProperty(
				'--gslider-door-count',
				String( doors )
			);
		} else {
			wrapperEl.style.removeProperty( '--gslider-door-count' );
		}
	};

	const draw = () =>
		doorStates(
			swiper.progress * ( slides.length - 1 ),
			slides.length,
			doors
		).forEach( ( { open, shown }, index ) => {
			const { style } = slides[ index ];
			style.setProperty( '--gslider-door-open', open.toFixed( 4 ) );
			style.setProperty( '--gslider-door-shown', shown.toFixed( 4 ) );
			style.visibility = shown ? '' : 'hidden';
			style.setProperty(
				'--gslider-door-hide',
				shown ? '' : 'var(--gslider-door-time)'
			);
		} );

	// An older Swiper does not pass itself first.
	const setTime = ( ...args: unknown[] ) => {
		const duration = Number(
			args.find( ( value ) => typeof value === 'number' ) ?? 0
		);
		view.clearTimeout( timer );
		wrapperEl.style.setProperty( '--gslider-door-time', `${ duration }ms` );
		if ( duration > 0 ) {
			// All doors start anew together, also in the middle of a step. Three
			// sizes: with two, a door that turns back would aim at the size it
			// came from. All of them are lost in the rounding of the layout.
			nudge = ( nudge + 1 ) % 3;
			wrapperEl.style.setProperty(
				'--gslider-door-nudge',
				`${ nudge / 1000 }px`
			);
			// Swiper waits for the end of a move that its row does not make.
			// Autoplay listens for this event too, and not for transitionEnd().
			timer = view.setTimeout(
				() =>
					wrapperEl.dispatchEvent(
						new view.CustomEvent( 'transitionend', {
							bubbles: true,
							cancelable: true,
						} )
					),
				duration
			);
		}
	};

	const press = ( event: Event, index: number ) => {
		event.preventDefault();
		event.stopPropagation();
		swiper.slideTo( index );
	};

	// It covers the closed door, so nothing behind it gets the press.
	const covers = slides.map( ( slide, index ) => {
		const cover = ownerDocument.createElement( 'div' );
		cover.className = DOOR_CLASS;
		cover.tabIndex = 0;
		cover.setAttribute( 'role', 'button' );
		cover.setAttribute( 'aria-expanded', 'false' );
		cover.setAttribute(
			'aria-label',
			nameOf( slide, index, slides.length )
		);
		cover.addEventListener( 'click', ( event ) => {
			// The end of a drag is no press.
			if ( swiper.allowClick ) {
				press( event, index );
			}
		} );
		cover.addEventListener( 'keydown', ( event ) => {
			if ( event.key === 'Enter' || event.key === ' ' ) {
				press( event, index );
			}
		} );
		slide.append( cover );
		return cover;
	} );

	/**
	 * Keep the focus in the open door when it was on its button, or with the
	 * keyboard in the door that closes now or on one that leaves the row.
	 *
	 * @param opened Index of the open door.
	 */
	const moveFocus = ( opened: number ) => {
		const { activeElement } = ownerDocument;
		const isOnButton = activeElement === covers[ opened ];
		const states = doorStates( opened, slides.length, doors );
		const isInClosed = slides.some(
			( slide, index ) =>
				index !== opened &&
				( covers[ index ].hidden || ! states[ index ].shown ) &&
				slide.contains( activeElement )
		);
		const isVisible = hasKeyboardFocus( activeElement );
		if ( ! isOnButton && ! ( isInClosed && isVisible ) ) {
			return;
		}
		// After a press in the editor the block itself keeps its keys.
		const target =
			! isVisible && wrapper.hasAttribute( 'tabindex' )
				? wrapper
				: slides[ opened ];
		if ( target !== wrapper ) {
			target.tabIndex = -1;
			target.addEventListener(
				'blur',
				() => target.removeAttribute( 'tabindex' ),
				{ once: true }
			);
		}
		target.focus( { preventScroll: true } );
	};

	const setOpen = () => {
		const opened = swiper.activeIndex;
		boxOf( slides[ opened ] )?.removeAttribute( 'inert' );
		// Before its button goes, which would take the focus with it.
		moveFocus( opened );
		slides.forEach( ( slide, index ) => {
			covers[ index ].hidden = index === opened;
			boxOf( slide )?.toggleAttribute( 'inert', index !== opened );
		} );
	};

	// Swiper would go to a slide whose button gets the focus.
	const keepClosed = ( event: Event ) => {
		if ( covers.includes( event.target as HTMLDivElement ) ) {
			event.stopPropagation();
		}
	};
	wrapper.addEventListener( 'focus', keepClosed, true );

	countDoors();
	draw();
	setOpen();
	// The focus moves to the open door, which reads it out already.
	wrapperEl.setAttribute( 'aria-live', 'off' );

	swiper.on( 'setTranslate', draw );
	swiper.on( 'setTransition', setTime );
	swiper.on( 'activeIndexChange', setOpen );
	const fit = () => {
		countDoors();
		draw();
	};
	swiper.on( 'resize', fit );
	// A slider can keep its width while the window goes to another device.
	view.addEventListener( 'resize', fit );
	swiper.on( 'destroy', () => {
		view.removeEventListener( 'resize', fit );
		view.clearTimeout( timer );
		wrapper.removeEventListener( 'focus', keepClosed, true );
		covers.forEach( ( cover ) => cover.remove() );
		[
			'--gslider-door-time',
			'--gslider-door-nudge',
			'--gslider-door-count',
		].forEach( ( name ) => wrapperEl.style.removeProperty( name ) );
		slides.forEach( ( slide ) => {
			boxOf( slide )?.removeAttribute( 'inert' );
			[
				'--gslider-door-open',
				'--gslider-door-shown',
				'--gslider-door-hide',
				'visibility',
			].forEach( ( name ) => slide.style.removeProperty( name ) );
		} );
	} );
};
