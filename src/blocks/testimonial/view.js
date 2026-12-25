/* global Swiper, requestAnimationFrame */
/* eslint-disable no-console */
document.addEventListener( 'DOMContentLoaded', () => {
	/**
	 * Resolve the active responsive device from the viewport width.
	 *
	 * @return {string} Desktop, Tablet or Mobile.
	 */
	const getCurrentDevice = () => {
		if ( window.innerWidth >= 1025 ) {
			return 'Desktop';
		}
		return window.innerWidth >= 768 ? 'Tablet' : 'Mobile';
	};

	/**
	 * Add a bubble that follows the mouse over the slider.
	 * Click on the left half goes to the previous slide, right half to the next one.
	 *
	 * @param {HTMLElement} sliderContainer - Slider wrapper element.
	 * @param {HTMLElement} swiperElement   - Swiper element of this slider.
	 * @param {Object}      swiper          - Swiper instance of this slider.
	 */
	const initializeCursorFollower = (
		sliderContainer,
		swiperElement,
		swiper
	) => {
		// Touch screens have no mouse to follow, keep the normal swipe there
		if ( window.matchMedia( '(pointer: coarse)' ).matches ) {
			return;
		}

		const devices = sliderContainer.dataset.cursorFollower.split( ' ' );
		// Clicks on these keep their own action, the follower hides over them
		const interactiveSelector =
			'a, button, input, select, textarea, label, summary, iframe, video, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"], [role="slider"], [contenteditable]:not([contenteditable="false"]), .swiper-pagination';

		let follower = swiperElement.querySelector(
			':scope > .gslider-cursor-follower'
		);
		if ( ! follower ) {
			follower = document.createElement( 'div' );
			follower.className = 'gslider-cursor-follower';
			follower.setAttribute( 'aria-hidden', 'true' );
			swiperElement.appendChild( follower );
		}

		let pointer = null;
		let pointerType = '';
		let frame = 0;

		// Nested sliders and buttons inside slides handle the pointer themselves
		const isFreeArea = ( target ) =>
			!! target &&
			target.closest( '.swiper' ) === swiperElement &&
			! target.closest( interactiveSelector );

		const isLeftHalf = ( clientX ) => {
			const rect = swiperElement.getBoundingClientRect();
			return clientX - rect.left < rect.width / 2;
		};

		const render = () => {
			frame = 0;
			// Look up the element again, the slide under a still mouse can change
			const active =
				pointer &&
				devices.includes( getCurrentDevice() ) &&
				isFreeArea(
					document.elementFromPoint(
						pointer.clientX,
						pointer.clientY
					)
				);

			swiperElement.classList.toggle( 'gslider-cursor-active', active );
			if ( ! active ) {
				return;
			}

			const rect = swiperElement.getBoundingClientRect();
			const x = pointer.clientX - rect.left;
			follower.classList.toggle(
				'is-left',
				isLeftHalf( pointer.clientX ) !== Boolean( swiper.rtlTranslate )
			);
			follower.style.transform = `translate3d(${ x }px, ${
				pointer.clientY - rect.top
			}px, 0) translate(-50%, -50%)`;
		};

		const scheduleRender = () => {
			if ( ! frame ) {
				frame = requestAnimationFrame( render );
			}
		};

		// Touch laptops have a fine primary pointer, so check each finger or pen too
		swiperElement.addEventListener(
			'pointerdown',
			( event ) => {
				pointerType = event.pointerType;
			},
			true
		);

		swiperElement.addEventListener( 'pointermove', ( event ) => {
			pointer = event.pointerType === 'mouse' ? event : null;
			scheduleRender();
		} );

		swiperElement.addEventListener( 'pointerleave', () => {
			pointer = null;
			scheduleRender();
		} );

		swiper.on( 'slideChangeTransitionEnd', scheduleRender );
		window.addEventListener( 'resize', scheduleRender );

		swiperElement.addEventListener( 'click', ( event ) => {
			// allowClick is false right after a drag, the drag already moved the slide
			if (
				pointerType !== 'mouse' ||
				! swiper.allowClick ||
				! devices.includes( getCurrentDevice() ) ||
				! isFreeArea( event.target )
			) {
				return;
			}

			// In RTL the previous slide is on the right side
			if (
				isLeftHalf( event.clientX ) !== Boolean( swiper.rtlTranslate )
			) {
				swiper.slidePrev();
			} else {
				swiper.slideNext();
			}
		} );
	};

	const initializeSliders = () => {
		// Select all slider containers
		const sliders = document.querySelectorAll(
			'.gslider-testimonial-wrapper'
		);

		sliders.forEach( ( sliderContainer ) => {
			try {
				const swiperEl = sliderContainer.querySelector( '.swiper' );
				if (
					! swiperEl ||
					swiperEl.classList.contains( 'swiper-initialized' )
				) {
					return;
				}

				// Get the Swiper settings from the data attribute
				const swiperSettings = sliderContainer.dataset.swiperSettings;

				if ( swiperSettings ) {
					const settings = JSON.parse( swiperSettings );

					if (
						settings.navigation &&
						typeof settings.navigation === 'object'
					) {
						const nextEl = sliderContainer.querySelector(
							'.swiper-button-next'
						);
						const prevEl = sliderContainer.querySelector(
							'.swiper-button-prev'
						);
						if ( nextEl ) {
							settings.navigation.nextEl = nextEl;
						}
						if ( prevEl ) {
							settings.navigation.prevEl = prevEl;
						}
						// Swiper 14 injects its own arrow icon. Our stylesheet
						// draws the default arrow, sized by the saved CSS.
						settings.navigation.addIcons = false;
					}

					// Resolve pagination inside this wrapper: an unscoped selector
					// matches every id-less slider of the same type on the page.
					if (
						settings.pagination &&
						typeof settings.pagination.el === 'string'
					) {
						// Content saved with an empty blockId holds ". .swiper-pagination-…".
						settings.pagination.el = settings.pagination.el.replace(
							/^\. (?=\.)/,
							''
						);
						const paginationEl = sliderContainer.querySelector(
							settings.pagination.el
						);
						if ( paginationEl ) {
							settings.pagination.el = paginationEl;
						}
					}

					// Initialize Swiper with parsed settings
					const swiper = new Swiper( swiperEl, settings );

					if ( sliderContainer.dataset.cursorFollower ) {
						initializeCursorFollower(
							sliderContainer,
							swiperEl,
							swiper
						);
					}
				}
			} catch ( error ) {
				// eslint-disable-next-line no-console
				console.error( 'Error initializing slider:', error );
			}
		} );
	};

	// Initialize sliders on page load
	initializeSliders();

	// Re-initialize sliders when new blocks are added (useful for dynamic content)
	if ( window.wp && window.wp.hooks ) {
		window.wp.hooks.addAction( 'blocks.blockRendered', 'gslider', () => {
			initializeSliders();
		} );
	}
} );
