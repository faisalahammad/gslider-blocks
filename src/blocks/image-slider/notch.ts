/**
 * The layout "Notch" of the preset Hero, on the page and in the editor.
 *
 * The text and the arrows stand in corners that are cut out of the picture. The
 * corner of the text is as high as the highest text of the slider, so it keeps
 * its shape from slide to slide. CSS cannot compare the slides: they are
 * measured here. styles/_hero-notch.scss has the shape, and sizes until this
 * has run.
 */

/** The class of the layout. */
const NOTCH = '.has-layout-notch';

/** Height of the highest text. */
const TEXT = '--gslider-notch-text';

/** Width and height of the arrows. Without arrows on this device both are 0. */
const ARROWS = '--gslider-notch-nav';
const ARROWS_HEIGHT = '--gslider-notch-nav-height';

/**
 * Keep the corners as large as what stands in them.
 *
 * @param swiperEl The `.swiper` element.
 * @return Function that stops it. Undefined for any other slider.
 */
const fitNotch = ( swiperEl: HTMLElement ) => {
	if ( ! swiperEl.parentElement?.matches( NOTCH ) ) {
		return;
	}
	const texts = [
		...swiperEl.querySelectorAll( '.gslider-image-slider-caption' ),
	];
	const arrows = swiperEl.querySelector(
		':scope > [class*="gslider-navigation-"].top-right'
	);
	const set = ( name: string, size: number ) =>
		swiperEl.style.setProperty( name, `${ Math.ceil( size ) }px` );
	const fit = () => {
		const heights = texts.map(
			( text ) => text.getBoundingClientRect().height
		);
		set( TEXT, Math.max( 0, ...heights ) );

		// Swiper hides the buttons and not the box around them.
		const buttons = [ ...( arrows?.children ?? [] ) ].map( ( button ) =>
			button.getBoundingClientRect()
		);
		const isShown = buttons.some( ( { width } ) => width > 0 );
		const box = arrows?.getBoundingClientRect();
		set( ARROWS, ( isShown && box?.width ) || 0 );
		set( ARROWS_HEIGHT, ( isShown && box?.height ) || 0 );
	};
	// It also reports once at the start.
	const observer = new window.ResizeObserver( fit );
	[ ...texts, ...( arrows?.children ?? [] ) ].forEach( ( part ) =>
		observer.observe( part )
	);
	return () => {
		observer.disconnect();
		[ TEXT, ARROWS, ARROWS_HEIGHT ].forEach( ( name ) =>
			swiperEl.style.removeProperty( name )
		);
	};
};

export default fitNotch;
