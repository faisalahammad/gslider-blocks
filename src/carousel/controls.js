/**
 * Point Swiper at the arrows, pagination and scrollbar of one carousel.
 *
 * The saved settings name them with selectors, which Swiper looks up in the
 * whole document. A block without an ID has no class to narrow them by, so its
 * selectors would bind the controls of other carousels. Each selector's last
 * part is looked up inside the carousel's own wrapper instead.
 *
 * @param {Object}  settings Swiper settings, changed in place.
 * @param {Element} wrapper  The block wrapper that holds the carousel.
 * @return {Object} The same settings.
 */
const resolveControls = ( settings, wrapper ) => {
	const find = ( selector ) =>
		typeof selector === 'string'
			? wrapper.querySelector( selector.trim().split( /\s+/ ).pop() )
			: selector;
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
