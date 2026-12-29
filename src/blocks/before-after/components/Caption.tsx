import { __, sprintf } from '@wordpress/i18n';
import type { MouseEvent } from 'react';
import savedText from '@Carousel/savedText';
import captionHtml from '../captionHtml';
import type { ComparisonItem, ImageSide } from '../types';

/**
 * A link in the canvas would take the author out of the editor.
 * @param event
 */
const stayInEditor = ( event: MouseEvent< HTMLElement > ) => {
	if ( ( event.target as Element ).closest( 'a' ) ) {
		event.preventDefault();
	}
};

interface CaptionProps {
	item: ComparisonItem;
	typedLabels: Record< ImageSide, string >;
	/** Whether the middle image shows. */
	hasMiddle: boolean;
}

/**
 * The caption and the credits of a comparison, as the page shows them.
 *
 * @param props             Component properties.
 * @param props.item        The comparison, with every key.
 * @param props.typedLabels The labels the author typed, empty for the translated words.
 * @param props.hasMiddle   Whether the middle image shows.
 * @return The caption of the figure, or nothing without a text.
 */
const Caption = ( { item, typedLabels, hasMiddle }: CaptionProps ) => {
	const caption = captionHtml( item.captionHtml );
	const credits = ( [ 'before', 'middle', 'after' ] as const )
		.filter( ( side ) => hasMiddle || side !== 'middle' )
		.map( ( side ) => ( {
			side,
			name: savedText( item[ `${ side }Credit` ] ).trim(),
		} ) )
		.filter( ( { name } ) => name );
	if ( ! caption && ! credits.length ) {
		return null;
	}

	const labels = {
		before: typedLabels.before || __( 'Before', 'gslider-blocks' ),
		middle: typedLabels.middle || __( 'During', 'gslider-blocks' ),
		after: typedLabels.after || __( 'After', 'gslider-blocks' ),
	};
	return (
		// The links in it take the focus and the keys, the caption only listens.
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
		<figcaption
			className="gslider-before-after-caption"
			onClick={ stayInEditor }
		>
			{ caption && (
				<span
					className="gslider-before-after-caption-text"
					dangerouslySetInnerHTML={ { __html: caption } }
				/>
			) }
			{ credits.length > 0 && (
				<span className="gslider-before-after-credits">
					{ credits.map( ( { side, name } ) => (
						<span
							key={ side }
							className={ `gslider-before-after-credit is-${ side }` }
						>
							{ sprintf(
								/* translators: 1: the label of an image, such as Before. 2: who made the image, or where it is from. */
								__( '%1$s: %2$s', 'gslider-blocks' ),
								labels[ side ],
								name
							) }
						</span>
					) ) }
				</span>
			) }
		</figcaption>
	);
};

export default Caption;
