/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import savedText from '@Carousel/savedText';
import { usesFeature } from '../compareTypes/features';
import type { CompareType } from '../compareTypes/features';
import type { LibraryImages } from '../imageOf';
import { CENTER } from '../items';
import shownComparisons from '../shownComparisons';
import startPositions from '../startPosition';
import videosOf from '../videosOf';
import type { BeforeAfterAttributes, Focus, ImageSide } from '../types';
import withoutHidden from '../withoutHidden';
import type { TextSwitches } from '../withoutHidden';
import Caption from './Caption';
import { ExpandButton, ExpandDialog } from './Expand';
import type { Place } from './Expand';
import FadeStage from './stages/FadeStage';
import SideBySideStage from './stages/SideBySideStage';
import SpotlightStage from './stages/SpotlightStage';
import SwitchStage from './stages/SwitchStage';
import ThreeStage from './stages/ThreeStage';
import WipeStage from './stages/WipeStage';
import type { StageProps } from './stages/types';
import SideVideo, { PlayButton } from './SideVideo';
import Watermark from './Watermark';
import type { WatermarkAttributes } from './Watermark';

/** What each type prints in the figure. */
const STAGES: Record< CompareType, ComponentType< StageProps > > = {
	wipe: WipeStage,
	fade: FadeStage,
	switch: SwitchStage,
	diagonal: WipeStage,
	curve: WipeStage,
	three: ThreeStage,
	sideBySide: SideBySideStage,
	spotlight: SpotlightStage,
	// The filter is in the stylesheet.
	filter: WipeStage,
};

export interface ComparisonProps {
	attributes: Pick< BeforeAfterAttributes, 'items' | 'startPosition' > &
		Partial<
			Pick<
				BeforeAfterAttributes,
				| 'compareType'
				| 'switchMode'
				| 'showLabels'
				| 'beforeLabel'
				| 'middleLabel'
				| 'afterLabel'
				| 'handleShape'
				| 'handleIcon'
				| 'imageSize'
				| 'autoSweep'
				| 'autoSweepFrom'
				| 'autoSweepTo'
				| 'showPauseButton'
				| 'moveWithScroll'
				| 'showExpandButton'
				| 'videoAutoplay'
				| 'videoLoop'
				| 'blockId'
				| 'collectionLayout'
			>
		> &
		WatermarkAttributes &
		TextSwitches;
	media?: LibraryImages;
	/** What stands over the picture. A stage holds the two, also while it is empty. */
	overlay?: ReactNode;
	/** What `caseName()` gives. Only with several cases. */
	caseName?: string;
	/** Only with several cases. */
	place?: Place;
}

/**
 * The comparison of the first item that has both images, as the page shows it.
 * BeforeAfterRenderer prints the page, and the markup cases check that both
 * print the same. It has no hook, so that a test can print it.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.media      What the media library knows about the images.
 * @param props.overlay    What stands over the picture.
 * @param props.caseName   Its name, when it is one of several cases.
 * @param props.place      Its place then.
 * @return The figure, or nothing without a complete item.
 */
const Comparison = ( {
	attributes,
	media = {},
	overlay,
	caseName,
	place,
}: ComparisonProps ) => {
	const [ shown ] = shownComparisons( attributes, media );
	if ( ! shown ) {
		return null;
	}
	const { item, images, compareType } = shown;
	const isThree = compareType === 'three';
	const shownTexts = withoutHidden( item, attributes );

	// The script puts in the value of a smaller screen.
	const { desktop } = startPositions( attributes.startPosition );
	const {
		showLabels,
		beforeLabel = '',
		middleLabel = '',
		afterLabel = '',
	} = attributes;
	const typedLabels = {
		before: savedText( beforeLabel ).trim(),
		middle: savedText( middleLabel ).trim(),
		after: savedText( afterLabel ).trim(),
	};
	const words = {
		before: typedLabels.before || __( 'Before', 'gslider-blocks' ),
		middle: typedLabels.middle || __( 'During', 'gslider-blocks' ),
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
	const videos = videosOf( item, compareType );
	const image = ( side: ImageSide ) =>
		videos && side !== 'middle' ? (
			<SideVideo
				side={ side }
				file={ videos[ side ] }
				poster={ images[ side ] }
				style={ focusStyle( item[ `${ side }Focus` ] ) }
			/>
		) : (
			<img
				{ ...images[ side ] }
				alt={ images[ side ].alt }
				className={ `gslider-before-after-image is-${ side }` }
				loading="lazy"
				decoding="async"
				draggable={ false }
				style={ focusStyle( item[ `${ side }Focus` ] ) }
			/>
		);

	const isExpandable =
		usesFeature( compareType, 'expand' ) &&
		attributes.showExpandButton === true;
	const expandButton = isExpandable && <ExpandButton caseName={ caseName } />;
	const Stage = STAGES[ compareType ];

	const picture = (
		<Stage
			images={
				<>
					{ image( 'before' ) }
					{ isThree && image( 'middle' ) }
					{ image( 'after' ) }
					{ videos && <PlayButton caseName={ caseName } /> }
					{ expandButton }
				</>
			}
			expandButton={ expandButton }
			image={ image }
			ratio={
				images.after.width && images.after.height
					? `${ images.after.width } / ${ images.after.height }`
					: ''
			}
			labels={ showLabels !== false ? words : null }
			frameData={ {
				'data-video-autoplay':
					videos && attributes.videoAutoplay === true
						? ''
						: undefined,
				'data-video-loop':
					videos && attributes.videoLoop === true ? '' : undefined,
			} }
			words={ words }
			watermark={
				<Watermark attributes={ attributes } media={ media } />
			}
			typedLabels={ typedLabels }
			caseName={ caseName }
			start={ desktop }
			valueText={ valueText }
			attributes={ attributes }
		/>
	);

	return (
		<figure className="gslider-before-after">
			{ overlay ? (
				<div className="gslider-before-after-stage">
					{ picture }
					{ overlay }
				</div>
			) : (
				picture
			) }
			{ isExpandable && (
				<ExpandDialog
					item={ shownTexts }
					attributes={ attributes }
					place={ place }
				/>
			) }
			<Caption
				item={ shownTexts }
				typedLabels={ typedLabels }
				hasMiddle={ isThree }
			/>
		</figure>
	);
};

export default Comparison;
