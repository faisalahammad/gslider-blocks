/**
 * Stops and restarts the motion of one carousel on the page: autoplay, or
 * the marquee's long linear transition, which is stopped where it is instead
 * of finishing first.
 *
 * Several things can hold the motion at once (the visitor's pause button,
 * keyboard focus inside the carousel, the pointer on a marquee). The motion
 * stops when the first hold starts and restarts when the last one ends, so
 * one never restarts what another still holds. Every caller of the same
 * carousel gets the same control.
 */

const controls = new WeakMap();

/**
 * swiper.translate and the wrapper transform are mirrored in right-to-left
 * pages, and setTranslate() mirrors again, so values passed to it carry this
 * sign.
 *
 * @param {Object} swiper Swiper instance.
 * @return {number} 1, or -1 for a horizontal right-to-left carousel.
 */
const translateSign = ( swiper ) =>
	swiper.isHorizontal() && swiper.rtlTranslate ? -1 : 1;

/**
 * The wrapper position Swiper is animating through, ready for setTranslate().
 *
 * @param {Object} swiper Swiper instance.
 * @return {number} Current translate.
 */
const currentTranslate = ( swiper ) => {
	const { m41, m42 } = new window.DOMMatrix(
		window.getComputedStyle( swiper.wrapperEl ).transform
	);
	return ( swiper.isHorizontal() ? m41 : m42 ) * translateSign( swiper );
};

/**
 * The motion control of one carousel.
 *
 * @param {HTMLElement} swiperEl  The `.swiper` element that moves.
 * @param {boolean}     isMarquee Whether the carousel runs as a marquee.
 * @return {Object} `{ getSwiper, hasMotion, hold, release, releaseAll, reset }`.
 */
const getMotionControl = ( swiperEl, isMarquee ) => {
	if ( controls.has( swiperEl ) ) {
		return controls.get( swiperEl );
	}

	const holds = new Set();
	let resumeTarget = null;
	let heldAt = null;
	let onResumeEnd = null;

	// Reduced motion re-creates the Swiper, so always read the current one.
	const getSwiper = () =>
		swiperEl.swiper && ! swiperEl.swiper.destroyed ? swiperEl.swiper : null;

	const stopResume = ( swiper ) => {
		if ( onResumeEnd ) {
			swiper.wrapperEl.removeEventListener(
				'transitionend',
				onResumeEnd
			);
			onResumeEnd = null;
		}
	};

	const stop = ( swiper ) => {
		if ( isMarquee ) {
			stopResume( swiper );
			// Where the running slide ends; start() finishes the move to it.
			resumeTarget = swiper.translate * translateSign( swiper );
			const current = currentTranslate( swiper );
			swiper.autoplay.stop();
			swiper.setTransition( 0 );
			swiper.setTranslate( current );
			heldAt = swiper.translate;
			// The stopped transition sends no transitionend.
			swiper.animating = false;
		} else {
			swiper.autoplay.stop();
		}
	};

	const start = () => {
		const swiper = getSwiper();
		if ( ! swiper || ! swiper.params.autoplay ) {
			return;
		}
		// A hover pause may have left this set, which would block the next one.
		swiper.autoplay.paused = false;
		if ( isMarquee && null !== resumeTarget ) {
			const target = resumeTarget;
			resumeTarget = null;
			// Swiper went to another slide meanwhile, as it does for a link
			// that gets keyboard focus: the old target no longer follows from
			// where it is, and the marquee would stop for good on reaching it.
			if ( Math.abs( swiper.translate - heldAt ) > 1 ) {
				swiper.autoplay.start();
				return;
			}
			const distance = Math.abs( target - currentTranslate( swiper ) );
			const step =
				Math.abs(
					( swiper.slidesGrid[ 1 ] ?? 0 ) - swiper.slidesGrid[ 0 ]
				) || swiper.width;
			const remaining =
				Math.min( 1, distance / step ) * swiper.params.speed;
			if ( remaining < 1 ) {
				swiper.setTranslate( target );
				swiper.autoplay.start();
				return;
			}
			onResumeEnd = ( event ) => {
				if ( event.target !== swiper.wrapperEl ) {
					return;
				}
				stopResume( swiper );
				if ( ! holds.size ) {
					swiper.autoplay.start();
				}
			};
			swiper.wrapperEl.addEventListener( 'transitionend', onResumeEnd );
			swiper.setTransition( remaining );
			swiper.setTranslate( target );
			return;
		}
		swiper.autoplay.start();
	};

	const control = {
		getSwiper,

		/**
		 * Whether the carousel moves on its own now, or would without the
		 * holds on it. False under reduced motion.
		 *
		 * @return {boolean} True when there is motion to hold.
		 */
		hasMotion() {
			return (
				!! getSwiper()?.autoplay?.running ||
				holds.size > 0 ||
				null !== onResumeEnd
			);
		},

		/**
		 * Hold the motion for a reason; the first hold stops it.
		 *
		 * @param {string} reason Who holds it, such as `visitor`, `focus` or `hover`.
		 * @return {boolean} False when there is no Swiper to hold.
		 */
		hold( reason ) {
			const swiper = getSwiper();
			if ( ! swiper ) {
				return false;
			}
			if ( ! holds.size ) {
				stop( swiper );
			}
			holds.add( reason );
			return true;
		},

		/**
		 * End one hold; the motion restarts when no hold is left.
		 *
		 * @param {string} reason The reason given to hold().
		 */
		release( reason ) {
			if ( holds.delete( reason ) && ! holds.size ) {
				start();
			}
		},

		/** End every hold and restart the motion. */
		releaseAll() {
			holds.clear();
			start();
		},

		/** Forget every hold without moving anything (reduced motion). */
		reset() {
			holds.clear();
			resumeTarget = null;
		},
	};

	controls.set( swiperEl, control );
	return control;
};

export default getMotionControl;
