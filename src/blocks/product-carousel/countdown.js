/**
 * Product Carousel sale countdown: counts down to the absolute end time the
 * server printed (`data-sale-end`), so a cached page still shows the right
 * time. The ticking timer is hidden from screen readers; the "Sale ends …"
 * text stays for them (visually hidden once the timer shows). When the sale
 * is over, the countdown hides.
 */

/**
 * Whole days, hours, minutes and seconds in a span of time.
 *
 * @param {number} ms Milliseconds.
 * @return {{d: number, h: number, m: number, s: number}} Parts.
 */
export const splitTime = ( ms ) => {
	const total = Math.max( 0, Math.floor( ms / 1000 ) );
	return {
		d: Math.floor( total / 86400 ),
		h: Math.floor( ( total % 86400 ) / 3600 ),
		m: Math.floor( ( total % 3600 ) / 60 ),
		s: total % 60,
	};
};

const pad = ( value ) => String( value ).padStart( 2, '0' );

/**
 * Starts the countdowns of a carousel.
 *
 * @param {Element}  wrapper Carousel wrapper.
 * @param {Function} now     Current time in ms (for tests).
 * @return {Function} Stops the timers.
 */
export const bindCountdowns = ( wrapper, now = () => Date.now() ) => {
	const timers = [];
	wrapper
		.querySelectorAll(
			'.gslider-product-carousel-countdown[data-sale-end]'
		)
		.forEach( ( box ) => {
			const end = Date.parse( box.dataset.saleEnd );
			const timer = box.querySelector(
				'.gslider-product-carousel-countdown-timer'
			);
			if ( ! Number.isFinite( end ) || ! timer || box.dataset.started ) {
				return;
			}
			box.dataset.started = 'true';
			let units = {};
			try {
				units = JSON.parse( box.dataset.units || '{}' );
			} catch ( error ) {}
			const boxed = box.classList.contains( 'is-boxed' );

			const tick = () => {
				const left = end - now();
				if ( left <= 0 ) {
					box.hidden = true;
					return false;
				}
				const parts = splitTime( left );
				if ( boxed ) {
					timer.innerHTML = '';
					[ 'd', 'h', 'm', 's' ].forEach( ( key ) => {
						const part = box.ownerDocument.createElement( 'span' );
						part.className =
							'gslider-product-carousel-countdown-part';
						const value = box.ownerDocument.createElement( 'b' );
						value.textContent =
							key === 'd' ? parts.d : pad( parts[ key ] );
						const label =
							box.ownerDocument.createElement( 'small' );
						label.textContent = units[ key ] || key;
						part.append( value, label );
						timer.append( part );
					} );
				} else {
					timer.textContent = `${
						parts.d ? `${ parts.d } ${ units.d || 'd' } ` : ''
					}${ pad( parts.h ) }:${ pad( parts.m ) }:${ pad(
						parts.s
					) }`;
				}
				return true;
			};

			if ( ! tick() ) {
				return;
			}
			timer.hidden = false;
			box.querySelector(
				'.gslider-product-carousel-countdown-text'
			)?.classList.add( 'screen-reader-text' );
			const id = box.ownerDocument.defaultView.setInterval( () => {
				if ( ! tick() ) {
					box.ownerDocument.defaultView.clearInterval( id );
				}
			}, 1000 );
			timers.push( id );
		} );
	return () =>
		timers.forEach( ( id ) =>
			wrapper.ownerDocument.defaultView.clearInterval( id )
		);
};
