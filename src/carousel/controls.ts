import type { SwiperOptions } from 'swiper/types';

/**
 * Point Swiper at the arrows, pagination and scrollbar of one carousel.
 *
 * The saved settings name them with selectors, which Swiper looks up in the
 * whole document. A block without an ID has no class to narrow them by, so its
 * selectors would bind the controls of other carousels. Each selector's last
 * part is looked up inside the carousel's own wrapper instead.
 *
 * @param settings Swiper settings, changed in place.
 * @param wrapper  The block wrapper that holds the carousel.
 * @return The same settings.
 */
const resolveControls = ( settings: SwiperOptions, wrapper: Element ) => {
	const find = ( selector: unknown ) =>
		typeof selector === 'string'
			? wrapper.querySelector< HTMLElement >(
					selector.trim().split( /\s+/ ).pop()!
			  )
			: ( selector as HTMLElement | null );
	const { navigation, pagination, scrollbar } = settings;

	if ( navigation && typeof navigation === 'object' ) {
		navigation.nextEl = find( navigation.nextEl );
		navigation.prevEl = find( navigation.prevEl );
		// Swiper 14 injects its own arrow icon. Our stylesheet draws the
		// default arrow, sized by the saved CSS.
		navigation.addIcons = false;
	}
	[ pagination, scrollbar ].forEach( ( control ) => {
		if ( control && typeof control === 'object' ) {
			control.el = find( control.el );
		}
	} );

	return settings;
};

export default resolveControls;
