/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import type { CSSProperties } from 'react';
import savedText from '@Carousel/savedText';
import generateSvgIcon from '@Utils/generateSvgIcon';
import { hasHandleIcon } from '../handleShape';
import imageOf from '../imageOf';
import type { LibraryImages } from '../imageOf';
import { CENTER, completeItem } from '../items';
import startPositions from '../startPosition';
import type { BeforeAfterAttributes, Focus, Side } from '../types';
import Caption from './Caption';

interface ComparisonProps {
	attributes: Pick< BeforeAfterAttributes, 'items' | 'startPosition' > &
		Partial<
			Pick<
				BeforeAfterAttributes,
				| 'showLabels'
				| 'beforeLabel'
				| 'afterLabel'
				| 'handleShape'
				| 'handleIcon'
				| 'imageSize'
			>
		>;
	media?: LibraryImages;
}

/**
 * The comparison as the page shows it: the first item that has both images.
 * BeforeAfterRenderer prints the page, and the markup cases check that both
 * print the same. It has no hook, so that a test can print it.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.media      What the media library knows about the images.
 * @return The figure, or nothing without a complete item.
 */
const Comparison = ( { attributes, media = {} }: ComparisonProps ) => {
	const images = attributes.items
		.map( ( stored ) => {
			const item = completeItem( stored );
			return {
				before: imageOf( item, 'before', media, attributes.imageSize ),
				after: imageOf( item, 'after', media, attributes.imageSize ),
				item,
			};
		} )
		.find( ( { before, after } ) => before.src && after.src );
	if ( ! images ) {
		return null;
	}

	// Drawn from the icon library of the plugin. The saved markup of the icon is
	// for PHP, which cleans it: in the editor it could hold a script.
	const icon = hasHandleIcon( attributes.handleShape )
		? generateSvgIcon( attributes.handleIcon )
		: '';

	// The script puts in the value of a smaller screen.
	const { desktop } = startPositions( attributes.startPosition );
	const { showLabels, beforeLabel = '', afterLabel = '' } = attributes;
	const typedLabels = {
		before: savedText( beforeLabel ).trim(),
		after: savedText( afterLabel ).trim(),
	};
	const valueText = typedLabels.before
		? /* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2019. Both stay as they are: how much of this image shows. */
		  __( '{value}% {label}', 'gslider-blocks' )
				.split( '{label}' )
				.join( typedLabels.before )
		: /* translators: {value} is a number from 0 to 100 and stays as it is: how much of the before image shows. */
		  __( '{value}% before', 'gslider-blocks' );
	const focusStyle = ( { x, y }: Focus ) =>
		x === CENTER.x && y === CENTER.y
			? undefined
			: ( { '--gslider-ba-focus': `${ x }% ${ y }%` } as CSSProperties );
	const image = ( side: Side ) => (
		<img
			{ ...images[ side ] }
			alt={ images[ side ].alt }
			className={ `gslider-before-after-image is-${ side }` }
			loading="lazy"
			decoding="async"
			draggable={ false }
			style={ focusStyle( images.item[ `${ side }Focus` ] ) }
		/>
	);

	return (
		<figure className="gslider-before-after">
			{ /* A press in here moves the divider, not the slide around it. */ }
			<div className="gslider-before-after-frame swiper-no-swiping">
				{ image( 'before' ) }
				{ image( 'after' ) }
				{ showLabels !== false && (
					<>
						<span className="gslider-before-after-label is-before">
							{ typedLabels.before ||
								__( 'Before', 'gslider-blocks' ) }
						</span>
						<span className="gslider-before-after-label is-after">
							{ typedLabels.after ||
								__( 'After', 'gslider-blocks' ) }
						</span>
					</>
				) }
				<input
					type="range"
					className="gslider-before-after-range"
					min="0"
					max="100"
					step="1"
					// A browser would put the old value back, but not the divider.
					autoComplete="off"
					// Not `value`: the script moves the input, React does not.
					defaultValue={ desktop }
					aria-label={ __(
						'Compare before and after',
						'gslider-blocks'
					) }
					aria-valuetext={ valueText
						.split( '{value}' )
						.join( String( desktop ) ) }
					data-value-text={ valueText }
				/>
				<div
					className="gslider-before-after-divider"
					aria-hidden="true"
				>
					<span className="gslider-before-after-handle">
						{ icon && (
							<span
								className="gslider-before-after-handle-icon"
								dangerouslySetInnerHTML={ { __html: icon } }
							/>
						) }
					</span>
				</div>
			</div>
			<Caption item={ images.item } typedLabels={ typedLabels } />
		</figure>
	);
};

export default Comparison;
