/* eslint-disable import/no-unresolved */
import savedText from '@Carousel/savedText';
import ThumbnailStrip from '@Carousel/ThumbnailStrip';
import { Children } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import generateSvgIcon from '@Utils/generateSvgIcon';
import type { ReactNode, Ref } from 'react';
import {
	carouselControls,
	cleanName,
	PAGINATION_CLASS,
	SCROLLBAR_CLASS,
} from '../carouselSettings';
import { firstOf } from '../caseCount';
import imageOf, { cleanAddress } from '../imageOf';
import type { LibraryImages } from '../imageOf';
import type { BeforeAfterAttributes, ComparisonItem } from '../types';

interface CaseCarouselProps {
	attributes: BeforeAfterAttributes;
	/** Gets the element that Swiper starts on. */
	swiperRef?: Ref< HTMLDivElement >;
	/** The comparison of each slide, with every key. */
	items: ComparisonItem[];
	media?: LibraryImages;
	/** Gets the place of the case whose thumbnail is chosen. */
	onSelectCase?: ( place: number ) => void;
	children: ReactNode;
}

interface ArrowProps {
	name: 'prev' | 'next';
	label: string;
	/** What stands in it instead of the arrow of Swiper. */
	icon?: { as: string; name: string; url: string | null; alt: string };
}

/**
 * One arrow, as NavigationBuilder::render_arrow_button() prints it. The icon is
 * drawn from the library: its saved markup is for PHP, which cleans it.
 *
 * @param props       Component properties.
 * @param props.name  Which one.
 * @param props.label Name for assistive technology.
 * @param props.icon  Own icon or image.
 */
const Arrow = ( { name, label, icon }: ArrowProps ) => {
	const button = {
		className: `swiper-button-${ name }`,
		role: 'button',
		tabIndex: 0,
		'aria-label': label,
	};
	if ( icon?.as === 'icon' ) {
		return (
			<div
				{ ...button }
				dangerouslySetInnerHTML={ {
					__html: generateSvgIcon( icon.name ),
				} }
			/>
		);
	}
	return (
		<div { ...button }>
			{ icon?.as === 'image' && icon.url && (
				<img src={ cleanAddress( icon.url ) } alt={ icon.alt } />
			) }
		</div>
	);
};

/**
 * The arrows, as NavigationBuilder::render_navigation() prints them.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.side       `inside` or `outside` of the slider.
 * @param props.position   Where they stand, such as `center`.
 */
const Arrows = ( {
	attributes,
	side,
	position,
}: {
	attributes: BeforeAfterAttributes;
	side: string;
	position: string;
} ) => {
	const hasOwnIcons = attributes.navigationArrowsIconSwitcher === true;
	const left = {
		as: attributes.navigationArrowsIconLeftAlign,
		name: attributes.navigationArrowsIconLeft,
		url: attributes.navigationArrowsIconLeftImageUrl,
		alt:
			attributes.navigationArrowsIconLeftImageAlt ??
			__( 'Left Arrow', 'gslider-blocks' ),
	};
	const right = {
		as: attributes.navigationArrowsIconRightAlign,
		name: attributes.navigationArrowsIconRight,
		url: attributes.navigationArrowsIconRightImageUrl,
		alt:
			attributes.navigationArrowsIconRightImageAlt ??
			__( 'Right Arrow', 'gslider-blocks' ),
	};
	const kind = hasOwnIcons ? 'custom' : 'default';
	return (
		<div
			className={ `gslider-navigation-${ kind }-icon-wrapper ${ side } ${ position }` }
		>
			<Arrow
				name="prev"
				label={ __( 'Previous case', 'gslider-blocks' ) }
				icon={ hasOwnIcons ? left : undefined }
			/>
			<Arrow
				name="next"
				label={ __( 'Next case', 'gslider-blocks' ) }
				icon={ hasOwnIcons ? right : undefined }
			/>
		</div>
	);
};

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
 * The thumbnails, as BeforeAfterRenderer::render_thumb_strip() prints them.
 *
 * @param props              Component properties.
 * @param props.items        The comparison of each slide.
 * @param props.media        What the media library knows about the images.
 * @param props.onSelectCase Selects a case.
 */
const Thumbnails = ( {
	items,
	media = {},
	onSelectCase,
}: Pick< CaseCarouselProps, 'items' | 'media' | 'onSelectCase' > ) => (
	<ThumbnailStrip
		className="gslider-post-thumbs gslider-before-after-thumbs swiper"
		label={ __( 'Case thumbnails', 'gslider-blocks' ) }
		items={ items.map( ( item, index ) => ( {
			key: index,
			image: imageOf( item, 'after', media, 'thumbnail' ).src,
			label:
				savedText( item.title ).trim() ||
				sprintf(
					/* translators: %d: the place of a comparison in a list. */
					__( 'Case %d', 'gslider-blocks' ),
					index + 1
				),
		} ) ) }
		onSelectIndex={ onSelectCase }
	/>
);

/**
 * Several cases in a carousel, as BeforeAfterRenderer::render_carousel() prints
 * it.
 *
 * @param props              Component properties.
 * @param props.attributes   Block attributes.
 * @param props.swiperRef    Gets the element of the slider.
 * @param props.items        The comparison of each slide.
 * @param props.media        What the media library knows about the images.
 * @param props.onSelectCase Selects a case.
 * @param props.children     The slides.
 */
const CaseCarousel = ( {
	attributes,
	swiperRef,
	items,
	media,
	onSelectCase,
	children,
}: CaseCarouselProps ) => {
	const count = Children.count( children );
	const controls = carouselControls( attributes, count );
	const { arrowSide, paginationSide, paginationType: type } = controls;
	const arrows = controls.hasArrows && (
		<Arrows
			attributes={ attributes }
			side={ arrowSide }
			position={ controls.arrowPosition }
		/>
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
			{ controls.hasThumbs && (
				<Thumbnails
					items={ items }
					media={ media }
					onSelectCase={ onSelectCase }
				/>
			) }
			{ controls.hasCount && (
				<span
					className="gslider-before-after-count"
					aria-hidden="true"
					dir="ltr"
				>
					{ firstOf( count ) }
				</span>
			) }
			{ arrowSide === 'outside' && arrows }
			{ paginationSide === 'outside' && pagination }
		</>
	);
};

export default CaseCarousel;
