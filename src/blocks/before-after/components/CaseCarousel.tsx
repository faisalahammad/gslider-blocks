import { __ } from '@wordpress/i18n';
import type { ReactNode, Ref } from 'react';
import {
	carouselControls,
	cleanName,
	PAGINATION_CLASS,
	SCROLLBAR_CLASS,
} from '../carouselSettings';
import type { BeforeAfterAttributes } from '../types';

interface CaseCarouselProps {
	attributes: BeforeAfterAttributes;
	/** Gets the element that Swiper starts on. */
	swiperRef?: Ref< HTMLDivElement >;
	children: ReactNode;
}

/**
 * The arrows, as NavigationBuilder::render_navigation() prints them.
 *
 * @param props          Component properties.
 * @param props.side     `inside` or `outside` of the slider.
 * @param props.position Where they stand, such as `center`.
 */
const Arrows = ( { side, position }: { side: string; position: string } ) => (
	<div
		className={ `gslider-navigation-default-icon-wrapper ${ side } ${ position }` }
	>
		<div
			className="swiper-button-prev"
			role="button"
			tabIndex={ 0 }
			aria-label={ __( 'Previous case', 'gslider-blocks' ) }
		/>
		<div
			className="swiper-button-next"
			role="button"
			tabIndex={ 0 }
			aria-label={ __( 'Next case', 'gslider-blocks' ) }
		/>
	</div>
);

/**
 * What Swiper fills, as NavigationBuilder::render_pagination() prints it.
 *
 * @param props         Component properties.
 * @param props.side    `inside` or `outside` of the slider.
 * @param props.type    Stored type.
 * @param props.blockId ID of the block.
 */
const Pagination = ( {
	side,
	type,
	blockId,
}: {
	side: string;
	type: string;
	blockId: string;
} ) => {
	if ( type === 'scrollbar' ) {
		return (
			<div
				className={ `swiper-scrollbar ${ SCROLLBAR_CLASS } is-${ side }` }
				data-label={ __( 'Carousel position', 'gslider-blocks' ) }
				data-value-text={
					/* translators: 1: current slide number, 2: number of slides. */
					__( 'Slide %1$s of %2$s', 'gslider-blocks' )
				}
			/>
		);
	}
	const names = [
		`swiper-pagination ${ PAGINATION_CLASS }`,
		side === 'outside' && `swiper-pagination-${ cleanName( blockId ) }`,
		( type === 'numbers' || type === 'lines' ) && `is-${ type }`,
	];
	return (
		<div
			className={ names.filter( Boolean ).join( ' ' ) }
			aria-label={ __( 'Carousel pagination', 'gslider-blocks' ) }
		/>
	);
};

/**
 * Several cases in a carousel, as BeforeAfterRenderer::render_carousel() prints
 * it. The arrows are the default ones.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.swiperRef  Gets the element of the slider.
 * @param props.children   The slides.
 */
const CaseCarousel = ( {
	attributes,
	swiperRef,
	children,
}: CaseCarouselProps ) => {
	const controls = carouselControls( attributes );
	const { arrowSide, paginationSide, paginationType: type } = controls;
	const arrows = controls.hasArrows && (
		<Arrows side={ arrowSide } position={ controls.arrowPosition } />
	);
	const pagination = controls.hasPagination && (
		// Swiper fills it: another type gets a new element.
		<Pagination
			key={ type }
			side={ paginationSide }
			type={ type }
			blockId={ attributes.blockId }
		/>
	);
	return (
		<>
			<div
				ref={ swiperRef }
				className="swiper"
				role="region"
				aria-label={ __( 'Before and after cases', 'gslider-blocks' ) }
			>
				<div className="swiper-wrapper">{ children }</div>
				{ arrowSide === 'inside' && arrows }
				{ paginationSide === 'inside' && pagination }
			</div>
			{ arrowSide === 'outside' && arrows }
			{ paginationSide === 'outside' && pagination }
		</>
	);
};

export default CaseCarousel;
