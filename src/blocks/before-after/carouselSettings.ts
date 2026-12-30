import { __, sprintf } from '@wordpress/i18n';
import type { SwiperOptions } from 'swiper/types';
import type { BeforeAfterAttributes, Device } from './types';

type PerDevice< Value > = Record< Device, Value >;

/** What the carousel reads, whatever a post has stored in it. */
type CarouselSource = Partial<
	Record<
		| 'blockId'
		| 'carouselPerColumn'
		| 'carouselPerColumnGap'
		| 'speed'
		| 'slidesPerStep'
		| 'centeredSlides'
		| 'mousewheelControl'
		| 'dynamicBullets'
		| 'paginationType'
		| 'paginationPositionType'
		| 'showNavigation'
		| 'showPagination'
		| 'navigationArrowPosition'
		| 'navigationArrowPositionType'
		| 'navigationArrowVisibility'
		| 'showCaseCount'
		| 'showThumbsNav'
		| 'thumbStripSize',
		unknown
	>
>;

/** Class of the pagination, as in BeforeAfterRenderer. */
export const PAGINATION_CLASS = 'gslider-before-after-pagination';

/** Class of the scrollbar, as in SwiperSettingsBuilder. */
export const SCROLLBAR_CLASS = 'gslider-carousel-scrollbar';

/** The thumbnails stay buttons with the names of their cases: Swiper would call them groups with numbers. */
export const THUMBS_A11Y = { slideRole: '', slideLabelMessage: '' };

/** From this many cases on the dots are dynamic, as in SwiperSettingsBuilder. */
const MANY_CASES = 9;

/** With more cases the count takes the place of the dots, as in BeforeAfterRenderer. */
const MAX_DOTS_WITH_COUNT = 5;

/**
 * Cleans a class name or an ID as sanitize_html_class() of WordPress does.
 *
 * @param name The name.
 * @return The name without percent-encoded signs and signs a name cannot have.
 */
export const cleanName = ( name = '' ) =>
	name.replace( /%[a-f0-9]{2}/gi, '' ).replace( /[^a-z0-9_-]/gi, '' );

/**
 * Whether several cases stand in a carousel.
 *
 * @param attributes                  Block attributes.
 * @param attributes.collectionLayout Stored layout; an unknown one is a stack.
 */
export const isCarousel = ( {
	collectionLayout,
}: Partial< Pick< BeforeAfterAttributes, 'collectionLayout' > > ) =>
	collectionLayout === 'carousel';

const isNumeric = ( value: unknown ): value is number | string =>
	( typeof value === 'number' ||
		( typeof value === 'string' && value.trim() !== '' ) ) &&
	Number.isFinite( Number( value ) );

const isBoolean = ( value: unknown ) => typeof value === 'boolean';

/**
 * A number as `(int)` of PHP reads it.
 *
 * @param value The number, or a text with one.
 */
const toInt = ( value: unknown ) => Math.trunc( Number( value ) ) || 0;

/**
 * A stored value of each device, or the default where there is none.
 *
 * @param stored   Stored value.
 * @param defaults For the desktop, the tablet and the phone.
 * @param isValid  Whether a value can be used.
 */
const perDevice = < Value >(
	stored: unknown,
	defaults: [ Value, Value, Value ],
	isValid: ( value: unknown ) => boolean
) => {
	const values = ( stored ?? {} ) as PerDevice< Value >;
	const pick = ( device: Device, fallback: Value ) =>
		isValid( values[ device ] ) ? values[ device ] : fallback;
	return {
		Desktop: pick( 'Desktop', defaults[ 0 ] ),
		Tablet: pick( 'Tablet', defaults[ 1 ] ),
		Mobile: pick( 'Mobile', defaults[ 2 ] ),
	};
};

const isAnyOn = ( values: PerDevice< boolean > ) =>
	Object.values( values ).some( Boolean );

/**
 * The arrows and the pagination, as BeforeAfterRenderer::build_render_context()
 * has them. The pagination stays on a device where both are off while another
 * device has one of them.
 *
 * @param attributes Block attributes.
 * @param count      How many cases there are.
 */
export const carouselControls = (
	attributes: CarouselSource,
	count: number
) => {
	const arrows = perDevice(
		attributes.showNavigation,
		[ true, true, false ],
		isBoolean
	);
	const wanted = perDevice(
		attributes.showPagination,
		[ true, true, true ],
		isBoolean
	);
	const hasAny = isAnyOn( arrows ) || isAnyOn( wanted );
	const hasCount = attributes.showCaseCount === true;
	const hasThumbs = attributes.showThumbsNav === true;
	const isCountEnough = hasCount && count > MAX_DOTS_WITH_COUNT;
	const keep = ( device: Device ) =>
		arrows[ device ]
			? wanted[ device ] && ! isCountEnough
			: wanted[ device ] || hasAny;
	const pagination = {
		Desktop: keep( 'Desktop' ),
		Tablet: keep( 'Tablet' ),
		Mobile: keep( 'Mobile' ),
	};
	const { navigationArrowPosition: position, paginationType: type } =
		attributes;
	const sideOf = ( stored: unknown ) =>
		stored === 'inside' ? 'inside' : 'outside';

	return {
		arrows,
		pagination,
		hasArrows: isAnyOn( arrows ),
		hasPagination: isAnyOn( pagination ),
		hasCount,
		hasThumbs,
		isThumbsFill: hasThumbs && attributes.thumbStripSize === 'fill',
		arrowSide: sideOf( attributes.navigationArrowPositionType ),
		arrowPosition:
			typeof position === 'string' ? cleanName( position ) : 'center',
		isOnHover: attributes.navigationArrowVisibility === 'hover',
		paginationSide: sideOf( attributes.paginationPositionType ),
		paginationType: typeof type === 'string' ? type : 'bullets',
	};
};

/**
 * The slides that one press moves, or nothing while every device moves one.
 *
 * @param stored  Stored `slidesPerStep`; 0 is a full page.
 * @param device  Previewed device.
 * @param perView Slides in view on it.
 */
const stepOf = ( stored: unknown, device: Device, perView: number ) => {
	const steps = perDevice< unknown >( stored, [ 1, 1, 1 ], isNumeric );
	const numbers = Object.values( steps ).map( toInt );
	if ( numbers.every( ( step ) => step === 1 || step < 0 ) ) {
		return undefined;
	}
	const step = toInt( steps[ device ] );
	const whole = Math.max( 1, Math.floor( perView ) );
	if ( step === 0 ) {
		return whole;
	}
	return Math.min( Math.max( 1, step ), whole );
};

/**
 * The Swiper settings of the page for one device, as
 * BeforeAfterRenderer::build_settings() has them. Without breakpoints: Swiper
 * reads those from the window of the editor, not of the canvas.
 *
 * In the canvas a drag marks text or moves the divider, and the arrow keys stay
 * in the text fields. A loop would move the cases out of their order.
 *
 * @param attributes Block attributes.
 * @param device     Previewed device.
 * @param count      How many cases there are.
 */
export const editorCarouselSettings = (
	attributes: CarouselSource,
	device: Device,
	count: number
) => {
	const controls = carouselControls( attributes, count );
	const { paginationType: type } = controls;
	const blockId = cleanName( String( attributes.blockId ?? '' ) );
	const scope = blockId ? `.${ blockId } ` : '';
	const columns = perDevice< unknown >(
		attributes.carouselPerColumn,
		[ 1, 1, 1 ],
		isNumeric
	);
	const gaps = perDevice< unknown >(
		attributes.carouselPerColumnGap,
		[ 24, 24, 16 ],
		isNumeric
	);
	const speeds = attributes.speed as Partial< PerDevice< unknown > > | null;
	const slidesPerView =
		Math.round( Math.max( 1, Number( columns[ device ] ) ) * 100 ) / 100;
	const isCentered = !! attributes.centeredSlides;
	const step = isCentered
		? undefined
		: stepOf( attributes.slidesPerStep, device, slidesPerView );
	const isStyled = type === 'numbers' || type === 'lines';
	const isScrollbar = type === 'scrollbar';

	return {
		effect: 'slide',
		slidesPerView,
		spaceBetween: toInt( gaps[ device ] ),
		speed: toInt( speeds?.[ device ] ?? 800 ),
		...( step !== undefined && { slidesPerGroup: step } ),
		...( isCentered && { centeredSlides: true } ),
		loop: false,
		autoplay: false,
		allowTouchMove: false,
		mousewheel: !! attributes.mousewheelControl,
		keyboard: false,
		navigation: {
			enabled: controls.arrows[ device ],
			nextEl: `${ scope }.swiper-button-next`,
			prevEl: `${ scope }.swiper-button-prev`,
			addIcons: false,
		},
		pagination: {
			enabled: ! isScrollbar && controls.pagination[ device ],
			el: `${ scope }.${ PAGINATION_CLASS }`,
			type: ( isStyled ? 'bullets' : type ) as 'bullets',
			dynamicBullets:
				type === 'bullets' &&
				( !! attributes.dynamicBullets || count >= MANY_CASES ),
			clickable: true,
			...( type === 'numbers' && { renderNumbers: true } ),
		},
		...( isScrollbar && {
			scrollbar: {
				enabled: controls.pagination[ device ],
				el: `${ scope }.${ SCROLLBAR_CLASS }`,
				draggable: true,
				hide: false,
				snapOnRelease: true,
			},
		} ),
		a11y: {
			prevSlideMessage: __( 'Previous case', 'gslider-blocks' ),
			nextSlideMessage: __( 'Next case', 'gslider-blocks' ),
			paginationBulletMessage: sprintf(
				/* translators: %s: the place of a comparison in a list. */
				__( 'Go to case %s', 'gslider-blocks' ),
				'{{index}}'
			),
		},
	} satisfies SwiperOptions;
};
