/**
 * Pagination styles drawn on top of Swiper's own types (see
 * SwiperSettingsBuilder::pagination_style()): numbered bullets, short lines
 * (styles only) and a draggable scrollbar that the keyboard can move.
 */

import type { PaginationOptions, Swiper, SwiperOptions } from 'swiper/types';

/**
 * A numbered bullet. Swiper's a11y module names bullets only when it draws
 * them itself, so a numbered bullet carries the role and the name it would
 * get ("Go to slide N", from the a11y message) and the number it shows.
 *
 * @param index     Bullet index, from zero.
 * @param className Swiper's bullet class.
 * @param message   Swiper's `a11y.paginationBulletMessage`.
 * @return Bullet HTML.
 */
export const numberedBullet = (
	index: number,
	className: string,
	message?: string
) => {
	const number = index + 1;
	const label = String( message || 'Go to slide {{index}}' )
		.replace( '{{index}}', String( number ) )
		.replace( /[&<>"]/g, ( char ) => `&#${ char.charCodeAt( 0 ) };` );
	return `<span class="${ className }" role="button" aria-label="${ label }">${ number }</span>`;
};

/** The saved settings name the style in a key Swiper does not know. */
type StyledSettings = SwiperOptions & {
	pagination?: PaginationOptions & { renderNumbers?: boolean };
};

/**
 * Numbered bullets: the settings carry `pagination.renderNumbers`, which
 * becomes Swiper's `renderBullet`.
 *
 * @param settings Swiper settings, changed in place.
 * @return The settings.
 */
export const applyPaginationStyle = ( settings: StyledSettings ) => {
	if ( settings?.pagination?.renderNumbers ) {
		delete settings.pagination.renderNumbers;
		// Swiper calls it with the instance as `this`.
		settings.pagination.renderBullet = function (
			this: Swiper | undefined,
			index,
			className
		) {
			return numberedBullet(
				index,
				className,
				this?.params?.a11y?.paginationBulletMessage
			);
		};
	}
	return settings;
};

/**
 * Format "Slide %1$s of %2$s" with the current slide and the count.
 *
 * @param pattern Pattern from the markup.
 * @param current Current slide, from one.
 * @param total   Number of slides.
 * @return Text.
 */
const valueText = (
	pattern: string | undefined,
	current: number,
	total: number
) =>
	String( pattern || '%1$s / %2$s' )
		.replace( '%1$s', String( current ) )
		.replace( '%2$s', String( total ) );

/**
 * The scrollbar as a slider: focusable, named, with the current slide as its
 * value; the arrow keys move one slide, Home and End go to the first and the
 * last. Dragging it is Swiper's own.
 *
 * @param swiper Swiper instance.
 */
export const bindScrollbar = ( swiper: Swiper ) => {
	const element = swiper?.scrollbar?.el;
	const track: HTMLElement | null | undefined = Array.isArray( element )
		? element[ 0 ]
		: element;
	if (
		! track ||
		! track.classList?.contains( 'gslider-carousel-scrollbar' )
	) {
		return;
	}
	const total = () => swiper.slides.length;
	const current = () =>
		( swiper.params.loop ? swiper.realIndex : swiper.activeIndex ) + 1;
	const update = () => {
		track.setAttribute( 'aria-valuemax', String( total() ) );
		track.setAttribute( 'aria-valuenow', String( current() ) );
		track.setAttribute(
			'aria-valuetext',
			valueText( track.dataset.valueText, current(), total() )
		);
	};

	track.setAttribute( 'role', 'slider' );
	track.setAttribute( 'tabindex', '0' );
	track.setAttribute( 'aria-label', track.dataset.label || '' );
	track.setAttribute( 'aria-valuemin', '1' );
	track.setAttribute(
		'aria-orientation',
		swiper.params.direction === 'vertical' ? 'vertical' : 'horizontal'
	);
	update();
	swiper.on( 'slideChange', update );

	if ( track.dataset.gsliderScrollbar === 'true' ) {
		return;
	}
	track.dataset.gsliderScrollbar = 'true';
	track.addEventListener( 'keydown', ( event ) => {
		const live =
			track.closest< HTMLElement & { swiper?: Swiper } >( '.swiper' )
				?.swiper || swiper;
		const last = live.slides.length - 1;
		const goTo = ( index: number ) =>
			live.params.loop
				? live.slideToLoop( index )
				: live.slideTo( index );
		const actions: Actions = {
			ArrowRight: () => live.slideNext(),
			ArrowDown: () => live.slideNext(),
			ArrowLeft: () => live.slidePrev(),
			ArrowUp: () => live.slidePrev(),
			Home: () => goTo( 0 ),
			End: () => goTo( last ),
		};
		if ( actions[ event.key ] ) {
			event.preventDefault();
			actions[ event.key ]();
		}
	} );
};

/** What a key does. */
type Actions = Record< string, () => void >;

/** Live carousel of each pagination element, for its one keydown listener. */
const bulletCarousels = new WeakMap<
	Element,
	{ swiper: Swiper; update: () => void }
>();

/**
 * The bullets as one tab stop. Swiper's a11y module makes every clickable
 * bullet focusable on each update, so a long carousel put a stop per slide
 * into the tab order, most of them clipped by dynamic bullets. Here only the
 * current bullet keeps `tabindex="0"`; the arrow keys move the carousel
 * (Up and Down when it is vertical, mirrored right to left) and focus follows
 * the current bullet, Home and End go to the first and the last. Enter and
 * Space stay Swiper's own.
 *
 * Swiper's modules register their handlers when the carousel is created, so
 * these run after the a11y module's on every render and update.
 *
 * @param swiper Swiper instance.
 */
export const bindBulletFocus = ( swiper: Swiper ) => {
	const params = swiper?.params?.pagination;
	const element = swiper?.pagination?.el;
	const container: HTMLElement | null | undefined = Array.isArray( element )
		? element[ 0 ]
		: element;
	if (
		! container ||
		! params?.clickable ||
		( params.type && params.type !== 'bullets' )
	) {
		return;
	}
	// One tab stop on the current bullet. A focused bullet that is no
	// longer current hands focus on, so the stop and the focus stay together.
	const update = () => {
		// Not the methods of the list itself: in an older Swiper `find()` takes
		// a selector.
		const bullets = Array.from( swiper.pagination?.bullets || [] );
		const current =
			bullets.find( ( bullet ) =>
				bullet.classList.contains( params.bulletActiveClass! )
			) || bullets[ 0 ];
		bullets.forEach( ( bullet ) =>
			bullet.setAttribute( 'tabindex', bullet === current ? '0' : '-1' )
		);
		const focused = container.ownerDocument.activeElement;
		if (
			current &&
			focused !== current &&
			( bullets as ( Element | null )[] ).includes( focused )
		) {
			current.focus();
		}
	};
	update();
	swiper.on( 'paginationRender', update );
	swiper.on( 'paginationUpdate', update );

	const known = bulletCarousels.has( container );
	bulletCarousels.set( container, { swiper, update } );
	if ( known ) {
		return;
	}
	container.addEventListener( 'keydown', ( event ) => {
		const live = bulletCarousels.get( container )!;
		const carousel = live.swiper;
		if (
			carousel.destroyed ||
			! ( event.target as Element ).classList?.contains(
				carousel.params.pagination!.bulletClass!
			) ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey
		) {
			return;
		}
		const vertical = carousel.params.direction === 'vertical';
		const rtl = ! vertical && !! carousel.rtlTranslate;
		const goTo = ( index: number ) =>
			carousel.params.loop
				? carousel.slideToLoop( index )
				: carousel.slideTo( index );
		const next = () => carousel.slideNext();
		const previous = () => carousel.slidePrev();
		const actions: Actions = vertical
			? { ArrowDown: next, ArrowUp: previous }
			: {
					ArrowRight: rtl ? previous : next,
					ArrowLeft: rtl ? next : previous,
			  };
		actions.Home = () => goTo( 0 );
		actions.End = () => goTo( carousel.slides.length - 1 );
		if ( ! actions[ event.key ] ) {
			return;
		}
		// Swiper's keyboard module listens on the document and would move
		// the carousel a second time.
		event.preventDefault();
		event.stopPropagation();
		actions[ event.key ]();
		live.update();
	} );
};
