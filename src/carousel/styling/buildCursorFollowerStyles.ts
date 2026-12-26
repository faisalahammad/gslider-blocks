/**
 * Saved CSS of the cursor follower, added after the CSS of the block. Empty
 * while it is off, so the blockStyle of other sliders does not change. An empty
 * value prints nothing, and the stylesheet default applies.
 */
import { cursorFollowerDevices } from '../CursorFollower';
import type { CursorFollowerAttributes } from '../cursorFollowerTypes';

const buildCursorFollowerStyles = (
	attributes: CursorFollowerAttributes & { blockId: string }
) => {
	const {
		blockId,
		cursorFollowerType,
		cursorFollowerBg,
		cursorFollowerColor,
		cursorFollowerSize,
		cursorFollowerInnerSize,
		cursorFollowerFontWeight,
		cursorFollowerTextTransform,
	} = attributes;

	if ( ! cursorFollowerDevices( attributes ) ) {
		return '';
	}

	const follower = `.${ blockId }[data-cursor-follower] > .swiper > .gslider-cursor-follower`;
	// A text follower is a pill that grows with its text.
	const width = cursorFollowerType === 'text' ? 'min-width' : 'width';
	const declare = ( property: string, value?: string, unit = '' ) =>
		value ? `${ property }: ${ value }${ unit };` : '';

	const sizes = ( device: 'Desktop' | 'Tablet' | 'Mobile' ) => {
		const size = cursorFollowerSize?.[ device ];
		const inner = cursorFollowerInnerSize?.[ device ];
		let css = '';
		if ( size ) {
			css += `${ follower } { ${ width }: ${ size }px; height: ${ size }px; }`;
		}
		if ( inner ) {
			css += `${ follower } .gslider-cursor-icon svg, ${ follower } .gslider-cursor-image { width: ${ inner }px; height: ${ inner }px; } ${ follower } .gslider-cursor-text { font-size: ${ inner }px; }`;
		}
		return css;
	};

	const css = `
		${ follower } {
			${ declare( 'background', cursorFollowerBg ) }
			${ declare( 'color', cursorFollowerColor ) }
		}
		${ follower } .gslider-cursor-text {
			${ declare( 'font-weight', cursorFollowerFontWeight ) }
			${ declare( 'text-transform', cursorFollowerTextTransform ) }
		}
		${ sizes( 'Desktop' ) }
		@media only screen and (max-width: 1024px) { ${ sizes( 'Tablet' ) } }
		@media only screen and (max-width: 767px) { ${ sizes( 'Mobile' ) } }
	`;

	return ` ${ css.replace( /\s+/g, ' ' ).trim() }`;
};

export default buildCursorFollowerStyles;
