/* eslint-disable import/no-unresolved */
import { useEffect, useRef, useState } from '@wordpress/element';
import holdWhileEditing from '@Carousel/editorHold';
import type { MouseEvent, RefObject } from 'react';
import type { Swiper } from 'swiper/types';

/**
 * The play/pause button of the preview in the editor, and the hold of a
 * marquee while its block is selected, or of autoplay while the popover of a
 * slide is open. A held preview is a paused one: the button shows play, and a
 * press runs it. After the hold it runs again, unless it was paused before.
 *
 * @param swiperRef The Swiper of the preview.
 * @param hasButton Whether the preview shows the button.
 * @param isHeld    Whether the preview starts paused.
 * @return Whether the preview is paused, what a press on the button does, what
 *         to call at the start of a press inside the slider, and what to call
 *         when the Swiper is created again.
 */
const usePausedPreview = (
	swiperRef: RefObject< Swiper | null >,
	hasButton: boolean,
	isHeld = false
) => {
	const [ isPaused, setIsPaused ] = useState( false );
	// Swiper would also start a slider whose autoplay is off or has ended.
	const hasStopped = useRef( false );
	const wasPausedAtPress = useRef( false );
	const wasPausedBeforeHold = useRef( false );

	// Takes back a stop that has not happened yet.
	const cancelStop = useRef( () => {} );

	/**
	 * Stop a marquee once no step is on its way. Swiper asks for the next one a
	 * frame ahead, also twice in a row, and takes it after a stop too.
	 *
	 * @param swiper Swiper to stop.
	 */
	const stopMarquee = ( swiper: Swiper ) => {
		const slide = swiper.realIndex;
		let timer: number;
		const frame = window.requestAnimationFrame( () => {
			// After the steps of this frame.
			timer = window.setTimeout( () => {
				if ( swiper.realIndex === slide ) {
					holdWhileEditing( swiper, true );
				} else {
					stopMarquee( swiper );
				}
			} );
		} );
		cancelStop.current = () => {
			window.cancelAnimationFrame( frame );
			window.clearTimeout( timer );
		};
	};

	const pause = () => {
		cancelStop.current();
		const swiper = swiperRef.current;
		if ( swiper?.autoplay?.running ) {
			if ( swiper.el.closest( '.is-mode-marquee' ) ) {
				stopMarquee( swiper );
			} else {
				swiper.autoplay.stop();
			}
			hasStopped.current = true;
		}
		setIsPaused( true );
	};

	const play = () => {
		cancelStop.current();
		if ( hasStopped.current ) {
			holdWhileEditing( swiperRef.current, false );
		}
		hasStopped.current = false;
		setIsPaused( false );
	};

	const reset = () => {
		cancelStop.current();
		hasStopped.current = false;
		if ( isHeld ) {
			pause();
		} else {
			setIsPaused( false );
		}
	};

	const press = () => {
		wasPausedAtPress.current = isPaused;
	};

	const toggle = ( event?: MouseEvent ) => {
		// The press on Pause selected the block, which paused the preview
		// already. A press with the keyboard has no detail.
		if ( event?.detail && isPaused && ! wasPausedAtPress.current ) {
			return;
		}
		if ( isPaused ) {
			play();
		} else {
			pause();
		}
	};

	useEffect( () => {
		if ( isHeld ) {
			wasPausedBeforeHold.current = isPaused;
			pause();
		} else if ( isPaused && ! wasPausedBeforeHold.current ) {
			play();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ isHeld ] );

	// Without the button nothing could start the preview again.
	useEffect( () => {
		if ( ! hasButton && isPaused && ! isHeld ) {
			play();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ hasButton ] );

	return { isPaused, toggle, press, reset };
};

export default usePausedPreview;
