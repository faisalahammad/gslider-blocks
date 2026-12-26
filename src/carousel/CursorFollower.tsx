/**
 * Saved markup of the cursor follower. Nothing is printed while it is off on
 * every device, so content saved without it stays the same.
 */
import renderSVG from '@Utils/savedIcon';
import type { CursorFollowerAttributes } from './cursorFollowerTypes';

/**
 * The devices that have the follower, as the value of `data-cursor-follower`.
 *
 * @param attributes Block attributes.
 * @return Device names separated by a space, empty when off everywhere.
 */
export const cursorFollowerDevices = ( attributes: CursorFollowerAttributes ) =>
	( [ 'Desktop', 'Tablet', 'Mobile' ] as const )
		.filter(
			( device ) => attributes.enableCursorFollower?.[ device ] === true
		)
		.join( ' ' );

/**
 * One side of an icon or image follower. An image that is not set falls back to
 * the icon, so the bubble is never empty.
 *
 * @param side     Which half of the slider shows it.
 * @param icon     Icon slug.
 * @param imageUrl Image address, empty for an icon.
 * @param imageAlt Alternative text of the image.
 * @return The element.
 */
const renderSide = (
	side: 'left' | 'right',
	icon: string,
	imageUrl?: string | null,
	imageAlt?: string | null
) =>
	imageUrl ? (
		<div className={ `gslider-cursor-image gslider-cursor-${ side }` }>
			<img src={ imageUrl } alt={ imageAlt || '' } />
		</div>
	) : (
		<div className={ `gslider-cursor-icon gslider-cursor-${ side }` }>
			{ renderSVG( icon ) }
		</div>
	);

/**
 * The follower element. It is decoration only: keyboard and screen reader users
 * have the arrows of the slider.
 *
 * @param attributes Block attributes.
 * @return The element, or null when off on every device.
 */
const renderCursorFollower = ( attributes: CursorFollowerAttributes ) => {
	if ( ! cursorFollowerDevices( attributes ) ) {
		return null;
	}

	const {
		cursorFollowerType,
		cursorFollowerDirectionalText,
		cursorFollowerText,
		cursorFollowerLeftText,
		cursorFollowerRightText,
	} = attributes;
	const isImage = cursorFollowerType === 'image';

	let content;
	if ( cursorFollowerType !== 'text' ) {
		content = (
			<>
				{ renderSide(
					'left',
					attributes.cursorFollowerLeftIcon || 'arrow-left',
					isImage ? attributes.cursorFollowerLeftImageUrl : '',
					attributes.cursorFollowerLeftImageAlt
				) }
				{ renderSide(
					'right',
					attributes.cursorFollowerRightIcon || 'arrow-right',
					isImage ? attributes.cursorFollowerRightImageUrl : '',
					attributes.cursorFollowerRightImageAlt
				) }
			</>
		);
	} else if ( cursorFollowerDirectionalText ) {
		content = (
			<>
				<span className="gslider-cursor-text gslider-cursor-left">
					{ cursorFollowerLeftText || 'PREV' }
				</span>
				<span className="gslider-cursor-text gslider-cursor-right">
					{ cursorFollowerRightText || 'NEXT' }
				</span>
			</>
		);
	} else {
		content = (
			<span className="gslider-cursor-text">
				{ cursorFollowerText || 'DRAG' }
			</span>
		);
	}

	return (
		<div className="gslider-cursor-follower" aria-hidden="true">
			{ content }
		</div>
	);
};

export default renderCursorFollower;
