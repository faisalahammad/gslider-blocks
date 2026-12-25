/**
 * What the card layout fixes about a slide, for the shared carousel rules in
 * `@Carousel/carouselEffect`: an Overlay Grid slide is a page of posts, and
 * the Newsroom Stage shows one post beside its headline list. Mirrors
 * PostCarouselRenderer::slide_layout().
 *
 * @param {Object} attributes Block attributes.
 * @return {{paged: boolean, stage: boolean}} Layout of a slide.
 */
const slideLayout = ( attributes = {} ) => ( {
	paged: attributes.postLayoutMode === 'grid',
	stage: attributes.postLayoutMode === 'newsroom',
} );

export default slideLayout;
