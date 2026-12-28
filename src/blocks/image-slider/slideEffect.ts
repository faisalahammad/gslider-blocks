/**
 * Effects of the Image Slider that show one slide at a time.
 *
 * `save()` prints the chosen effect with the stored columns and gaps, so the
 * markup of a saved slider never depends on this rule. It is applied where the
 * slider starts: on the page and in the editor. The PHP class SlideEffect has
 * the same rule for the size of the images and the REST API.
 */
import { canFade, effectSettings } from '@Carousel/carouselEffect';
import type { Responsive } from '@Utils/types';
import type { SwiperOptions } from 'swiper/types';
import { CURTAIN } from './curtain';
import { LINEUP } from './lineup';
import { MOSAIC } from './mosaic';
import { RING } from './ring';
import { RISE } from './rise';
import { SLICES } from './slices';
import { TAPER } from './taper';

/** Number of columns per device, as stored or as printed. */
type Columns = Partial< Responsive< number | string | undefined > >;

const SINGLE_SLIDE_EFFECTS = [
	'fade',
	'flip',
	'cube',
	'cards',
	'creative',
	CURTAIN,
	RISE,
	SLICES,
];

/**
 * Options of the effects that turn. Cards has a switch, so its options are in
 * the saved settings. Creative has named transitions, see
 * creativeTransitions.ts. The others run without Swiper's shadows. The ones on the
 * slides also draw on the empty area around an image that does not fill its
 * slide. The one under the cube covers the caption and the dots.
 */
const EFFECT_OPTIONS: Record< string, SwiperOptions > = {
	flip: { flipEffect: { slideShadows: false } },
	cube: { cubeEffect: { shadow: false, slideShadows: false } },
};

/**
 * Whether an effect shows one slide at a time. Any other effect is left as it is.
 *
 * @param effect Chosen effect.
 * @return True for an effect of the list.
 */
export const isSingleSlideEffect = ( effect?: string ): effect is string =>
	SINGLE_SLIDE_EFFECTS.includes( effect! );

/**
 * The effect `save()` prints. One effect counts for all devices, and slides of
 * natural width stand side by side.
 *
 * @param effect          Chosen effect.
 * @param hasNaturalWidth Whether the slides have their natural width on a device.
 * @return `slide` for an effect that shows one slide at a time there, a ring, a
 *         line-up, a mosaic or a taper.
 */
export const effectToSave = ( effect: string, hasNaturalWidth: boolean ) =>
	hasNaturalWidth &&
	( isSingleSlideEffect( effect ) ||
		[ RING, LINEUP, MOSAIC, TAPER ].includes( effect ) )
		? 'slide'
		: effect;

/**
 * Whether a device shows more than one column. The shared rule reads whole
 * numbers, so 1.2 columns, which show a part of the next slide, count as one.
 *
 * @param columns Number of columns per device.
 * @return True for any number above 1.
 */
const showsMoreThanOne = ( columns?: Columns ) =>
	Object.values( columns ?? {} ).some( ( count ) => Number( count ) > 1 );

/**
 * Whether the slider runs with an effect that shows one slide at a time. It
 * needs one column on every device.
 *
 * @param effect  Chosen effect.
 * @param columns Number of columns per device.
 * @return False when the slider slides, or has another effect.
 */
export const showsSingleSlide = (
	effect: string | undefined,
	columns: Columns
) =>
	isSingleSlideEffect( effect ) &&
	! showsMoreThanOne( columns ) &&
	canFade( {
		carouselPerColumn: columns as Responsive< number | string >,
	} );

/**
 * Get the columns out of the settings `save()` printed.
 *
 * @param breakpoints Settings per window width.
 * @return Number of columns per device.
 */
const savedColumns = (
	breakpoints: SwiperOptions[ 'breakpoints' ]
): Columns => ( {
	Mobile: breakpoints?.[ 0 ]?.slidesPerView,
	Tablet: breakpoints?.[ 768 ]?.slidesPerView,
	Desktop: breakpoints?.[ 1025 ]?.slidesPerView,
} );

/**
 * Get the settings Swiper has to start with.
 *
 * Swiper sets one slide and no gap for these effects by itself, but applies the
 * breakpoints after that.
 *
 * @param settings Swiper settings with the chosen effect. They are not changed.
 * @param columns  Number of columns per device, when the breakpoints do not
 *                 tell. In the editor they hold the shown device only.
 * @return The same object for any other effect.
 */
export const withSlideEffect = (
	settings: SwiperOptions,
	columns: Columns = savedColumns( settings.breakpoints )
): SwiperOptions => {
	const { effect, breakpoints } = settings;
	if ( ! isSingleSlideEffect( effect ) ) {
		return settings;
	}
	if ( ! showsSingleSlide( effect, columns ) ) {
		return { ...settings, effect: 'slide' };
	}
	// One slide at a time has no neighbours to centre it between, and one step.
	const { centeredSlides, ...rest } = settings;
	return {
		...rest,
		...( effectSettings( effect ) as SwiperOptions ),
		...EFFECT_OPTIONS[ effect! ],
		breakpoints: Object.fromEntries(
			Object.entries( breakpoints ?? {} ).map(
				( [ width, { slidesPerGroup, ...values } ] ) => [
					width,
					{ ...values, slidesPerView: 1, spaceBetween: 0 },
				]
			)
		),
	};
};
