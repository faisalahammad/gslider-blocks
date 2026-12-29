/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import type { ComponentType, CSSProperties } from 'react';
import savedText from '@Carousel/savedText';
import { compareTypeOf } from '../compareTypes/features';
import type { CompareType } from '../compareTypes/features';
import imageOf from '../imageOf';
import type { LibraryImages } from '../imageOf';
import { CENTER, completeItem } from '../items';
import startPositions from '../startPosition';
import type { BeforeAfterAttributes, Focus, Side } from '../types';
import Caption from './Caption';
import FadeStage from './stages/FadeStage';
import SwitchStage from './stages/SwitchStage';
import WipeStage from './stages/WipeStage';
import type { StageProps } from './stages/types';
import Watermark from './Watermark';
import type { WatermarkAttributes } from './Watermark';

/** What each type prints in the figure. */
const STAGES: Record< CompareType, ComponentType< StageProps > > = {
	wipe: WipeStage,
	fade: FadeStage,
	switch: SwitchStage,
	diagonal: WipeStage,
};

interface ComparisonProps {
	attributes: Pick< BeforeAfterAttributes, 'items' | 'startPosition' > &
		Partial<
			Pick<
				BeforeAfterAttributes,
				| 'compareType'
				| 'switchMode'
				| 'showLabels'
				| 'beforeLabel'
				| 'afterLabel'
				| 'handleShape'
				| 'handleIcon'
				| 'imageSize'
				| 'autoSweep'
				| 'autoSweepFrom'
				| 'autoSweepTo'
				| 'showPauseButton'
				| 'moveWithScroll'
			>
		> &
		WatermarkAttributes;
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

	// The script puts in the value of a smaller screen.
	const { desktop } = startPositions( attributes.startPosition );
	const { showLabels, beforeLabel = '', afterLabel = '' } = attributes;
	const typedLabels = {
		before: savedText( beforeLabel ).trim(),
		after: savedText( afterLabel ).trim(),
	};
	const words = {
		before: typedLabels.before || __( 'Before', 'gslider-blocks' ),
		after: typedLabels.after || __( 'After', 'gslider-blocks' ),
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

	const Stage = STAGES[ compareTypeOf( attributes.compareType ) ];

	return (
		<figure className="gslider-before-after">
			<Stage
				images={
					<>
						{ image( 'before' ) }
						{ image( 'after' ) }
					</>
				}
				labels={ showLabels !== false ? words : null }
				words={ words }
				watermark={
					<Watermark attributes={ attributes } media={ media } />
				}
				start={ desktop }
				valueText={ valueText }
				attributes={ attributes }
			/>
			<Caption item={ images.item } typedLabels={ typedLabels } />
		</figure>
	);
};

export default Comparison;
