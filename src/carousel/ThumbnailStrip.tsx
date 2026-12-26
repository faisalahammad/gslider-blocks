/**
 * Thumbnail strip of a carousel in the editor (the active-thumbnail sync is
 * in thumbStrip.ts).
 *
 * Mirrors GSlider\Carousel\ThumbStripBuilder: each item carries an image, a
 * label and an optional line of meta text, so any carousel block can show
 * a strip without knowing about posts. Here `image` is an image URL; in PHP
 * it is ready image markup.
 */

import type { Key, Ref } from 'react';

interface ThumbnailItem {
	key: Key;
	/** Image URL. */
	image?: string | null;
	label: string;
	meta?: string;
}

interface Props {
	/** Items in slide order. */
	items: ThumbnailItem[];
	className?: string;
	/** Accessible name of the strip. */
	label?: string;
	/** For the strip's Swiper container. */
	stripRef?: Ref< HTMLElement >;
	/** Index of the active item, or -1 for none. */
	activeIndex?: number;
	onSelectIndex?: ( index: number ) => void;
}

/**
 * Placeholder shown when an item has no image.
 *
 * @return Placeholder SVG.
 */
const Placeholder = () => (
	<svg
		className="gslider-queue-placeholder-svg"
		viewBox="0 0 64 48"
		width="64"
		height="48"
		aria-hidden="true"
		focusable="false"
	>
		<rect width="64" height="48" fill="#e2e8f0" />
		<circle cx="32" cy="24" r="8" fill="#94a3b8" />
	</svg>
);

/**
 * Thumbnail strip.
 *
 * @param props               Component props.
 * @param props.items         Items `{ key, image, label, meta }` in slide order.
 * @param props.className     Classes of the strip element.
 * @param props.label         Accessible name of the strip.
 * @param props.stripRef      React ref for the strip's Swiper container.
 * @param props.activeIndex   Index of the active item, or -1 for none.
 * @param props.onSelectIndex Called with the index of the chosen item.
 * @return Rendered aside element, or null without items.
 */
export default function ThumbnailStrip( {
	items,
	className,
	label,
	stripRef,
	activeIndex = 0,
	onSelectIndex,
}: Props ) {
	if ( ! items || items.length === 0 ) {
		return null;
	}

	return (
		<aside className={ className } ref={ stripRef } aria-label={ label }>
			<div className="swiper-wrapper">
				{ items.map( ( item, index ) => (
					<div
						key={ item.key }
						className={ `swiper-slide gslider-newsroom-queue-item${
							activeIndex === index
								? ' swiper-slide-thumb-active'
								: ''
						}` }
						role="button"
						tabIndex={ 0 }
						onClick={ () => onSelectIndex?.( index ) }
						onKeyDown={ ( e ) => {
							if ( e.key === 'Enter' || e.key === ' ' ) {
								e.preventDefault();
								onSelectIndex?.( index );
							}
						} }
					>
						<div
							className="gslider-queue-active-indicator"
							aria-hidden="true"
						/>
						<div className="gslider-queue-thumb">
							{ item.image ? (
								// Decorative: the label below names the item.
								<img src={ item.image } alt="" loading="lazy" />
							) : (
								<Placeholder />
							) }
						</div>
						<div className="gslider-queue-content">
							<h4 className="gslider-queue-title">
								{ item.label }
							</h4>
							{ item.meta && (
								<span className="gslider-queue-meta">
									{ item.meta }
								</span>
							) }
						</div>
					</div>
				) ) }
			</div>
		</aside>
	);
}
