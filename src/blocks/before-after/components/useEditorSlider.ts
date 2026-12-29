/* eslint-disable import/no-unresolved */
import resolveControls from '@Carousel/controls';
import createFittedSwiper from '@Carousel/fitColumns';
import {
	applyPaginationStyle,
	bindScrollbar,
} from '@Carousel/paginationStyles';
import { bindThumbStrip } from '@Carousel/thumbStrip';
import { applyReducedMotionSwiperSettings } from '@Utils/animation-utils';
import { useLayoutEffect, useRef } from '@wordpress/element';
import type { RefObject } from 'react';
import type { Swiper, SwiperOptions } from 'swiper/types';
import alignArrows from '../arrowOffset';
import { editorCarouselSettings, THUMBS_A11Y } from '../carouselSettings';
import { bindCaseCount } from '../caseCount';
import type { BeforeAfterAttributes, Device } from '../types';

const CONTROLS = '.swiper-pagination, .swiper-scrollbar';

/** What Swiper puts on the slider and on a control that is off. */
const DISABLED = [ 'navigation', 'pagination', 'scrollbar' ].map(
	( name ) => `swiper-${ name }-disabled`
);

interface EditorSliderProps {
	/** The `.swiper` element, empty without a carousel. */
	swiperRef: RefObject< HTMLElement >;
	attributes: BeforeAfterAttributes;
	deviceType: Device;
	/** What the editor knows the cases by, in their order. */
	keys: string[];
	selectedCase: number;
	/** Gets the place of the case that a control has shown. */
	onShowCase: ( place: number ) => void;
}

/**
 * Whether a slide is in the slider with its whole width.
 *
 * @param slide  The slide.
 * @param slider The slider.
 */
const isInView = ( slide: HTMLElement, slider: HTMLElement ) => {
	const inner = slide.getBoundingClientRect();
	const outer = slider.getBoundingClientRect();
	return inner.left >= outer.left - 1 && inner.right <= outer.right + 1;
};

/**
 * Whether something in a slide has the focus, not an arrow, a dot or a thumbnail.
 *
 * @param slider The slider.
 */
const hasFocusInSlide = ( slider: HTMLElement ) =>
	slider.contains(
		slider.ownerDocument.activeElement?.closest( '.swiper-slide' ) ?? null
	);

/**
 * Runs Swiper on the carousel of the canvas. It starts again when the cases,
 * their order, the device or a setting change. The case in view is the selected
 * one, whichever of the two changes first.
 *
 * @param props              Arguments.
 * @param props.swiperRef    Ref of the `.swiper` element.
 * @param props.attributes   Block attributes.
 * @param props.deviceType   Previewed device.
 * @param props.keys         Names of the cases.
 * @param props.selectedCase Place of the selected case, from 0.
 * @param props.onShowCase   Selects a case.
 */
const useEditorSlider = ( {
	swiperRef,
	attributes,
	deviceType,
	keys,
	selectedCase,
	onShowCase,
}: EditorSliderProps ) => {
	const swiperInstance = useRef< Swiper | null >( null );
	const isMoving = useRef( false );
	const latest = useRef( { selectedCase, onShowCase } );
	latest.current = { selectedCase, onShowCase };

	const settings = editorCarouselSettings(
		attributes,
		deviceType,
		keys.length
	);
	// The place of the controls is in the markup and not in the settings.
	const restartKey = JSON.stringify( [
		attributes.collectionLayout,
		attributes.navigationArrowPositionType,
		attributes.navigationArrowPosition,
		attributes.paginationPositionType,
		attributes.paginationType,
		attributes.showNavigation,
		attributes.showPagination,
		attributes.showCaseCount,
		attributes.showThumbsNav,
		attributes.thumbStripSize,
		deviceType,
		settings,
		keys,
	] );

	useLayoutEffect( () => {
		const element = swiperRef.current;
		const wrapper = element?.parentElement;
		const SwiperClass =
			window.Swiper || element?.ownerDocument.defaultView?.Swiper;
		if ( ! element || ! wrapper || ! SwiperClass ) {
			return undefined;
		}

		// As the start-up of the page has it, but for the drag.
		const strip = wrapper.querySelector< HTMLElement >(
			'.gslider-post-thumbs'
		);
		const thumbs = strip
			? new SwiperClass( strip, {
					slidesPerView: 'auto',
					spaceBetween: 10,
					watchSlidesProgress: true,
					slideToClickedSlide: true,
					a11y: THUMBS_A11Y,
					// A drag would keep the press from selecting the block.
					allowTouchMove: false,
			  } )
			: null;

		const { slidesPerView, spaceBetween, slidesPerGroup } = settings;
		const options: SwiperOptions = {
			...settings,
			initialSlide: latest.current.selectedCase,
			...( thumbs && { thumbs: { swiper: thumbs } } ),
			// One for every width. The shared code fits its columns to the canvas.
			breakpoints: {
				0: {
					slidesPerView,
					spaceBetween,
					...( slidesPerGroup && { slidesPerGroup } ),
				},
			},
		};
		resolveControls( options, wrapper );
		applyPaginationStyle( options );
		applyReducedMotionSwiperSettings( options );
		const swiper = createFittedSwiper(
			SwiperClass,
			element,
			options,
			deviceType === 'Mobile' ? Infinity : 0
		);
		bindThumbStrip( swiper, thumbs );
		bindScrollbar( swiper );
		bindCaseCount( wrapper );
		swiperInstance.current = swiper;
		swiper.on( 'slideChange', () => {
			// Swiper also goes to a case that gets the focus. That one is
			// selected already.
			if ( ! isMoving.current && ! hasFocusInSlide( element ) ) {
				latest.current.onShowCase( swiper.activeIndex );
			}
		} );

		return () => {
			swiperInstance.current = null;
			swiper.destroy( true, true );
			thumbs?.destroy( true, true );
			// Swiper leaves its classes and what it has drawn, and the next
			// device can have the arrows, or no dots.
			const controls = [ ...wrapper.querySelectorAll( CONTROLS ) ];
			[ element, ...controls ].forEach( ( { classList } ) =>
				classList.remove( ...DISABLED )
			);
			controls.forEach( ( control ) => control.replaceChildren() );
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ restartKey ] );

	useLayoutEffect( () => {
		const swiper = swiperInstance.current;
		const slide = swiper?.slides[ selectedCase ];
		if ( swiper && slide && ! isInView( slide, swiper.el ) ) {
			isMoving.current = true;
			// At once for the Tab key: the field with the focus must be seen.
			swiper.slideTo(
				selectedCase,
				hasFocusInSlide( swiper.el ) ? 0 : undefined
			);
			isMoving.current = false;
		}
	}, [ selectedCase, restartKey ] );

	// A case gets its picture later than its slide.
	const pictures = attributes.items
		.map( ( item ) => ( item?.beforeUrl && item?.afterUrl ? 1 : 0 ) )
		.join();
	useLayoutEffect( () => {
		const wrapper = swiperRef.current?.parentElement;
		return wrapper ? alignArrows( wrapper ) : undefined;
	}, [ swiperRef, restartKey, pictures ] );
};

export default useEditorSlider;
