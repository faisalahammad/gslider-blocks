/**
 * Thumbnail strip of a carousel in the editor (the active-thumbnail sync is
 * in thumbStrip.js).
 *
 * Mirrors GSlider\Carousel\ThumbStripBuilder: each item carries an image, a
 * label and an optional line of meta text, so any carousel block can show
 * a strip without knowing about posts. Here `image` is an image URL; in PHP
 * it is ready image markup.
 */

/**
 * Placeholder shown when an item has no image.
 *
 * @return {JSX.Element} Placeholder SVG.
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
 * @param {Object}   props               Component props.
 * @param {Array}    props.items         Items `{ key, image, label, meta }` in slide order.
 * @param {string}   props.className     Classes of the strip element.
 * @param {string}   props.label         Accessible name of the strip.
 * @param {Object}   props.stripRef      React ref for the strip's Swiper container.
 * @param {number}   props.activeIndex   Index of the active item, or -1 for none.
 * @param {Function} props.onSelectIndex Called with the index of the chosen item.
 * @return {JSX.Element|null} Rendered aside element, or null without items.
 */
export default function ThumbnailStrip( {
	items,
	className,
	label,
	stripRef,
	activeIndex = 0,
	onSelectIndex,
} ) {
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
