import {
	frameDeclarations,
	resolveByDevice,
} from '@Carousel/styling/mediaFrame';
import type { CSSProperties } from 'react';
import { contentClasses } from './caseLayout';
import { carouselControls, cleanName, isCarousel } from './carouselSettings';
import type { LayoutAttributes } from './caseLayout';
import { isGrid, isGridRow } from './casesGrid';
import { typeClass, compareTypeOf, usesFeature } from './compareTypes/features';
import presetName from './presetName';
import { startProperties } from './startPosition';
import sweepPath from './sweepPath';
import verticalClasses from './verticalClasses';
import { handleShape as shapeOf } from './handleShape';
import type { BeforeAfterAttributes } from './types';

/**
 * The classes that tell the script how the divider moves.
 *
 * @param moveOn      `hover` or `click`. Anything else is a drag, without a class.
 * @param hoverReturn Whether the divider goes back after a hover.
 * @return Class names.
 */
const moveClasses = ( moveOn: string, hoverReturn: boolean ) => {
	if ( moveOn === 'hover' ) {
		return hoverReturn
			? [ 'is-move-hover', 'is-hover-return' ]
			: [ 'is-move-hover' ];
	}
	return moveOn === 'click' ? [ 'is-move-click' ] : [];
};

/**
 * The class of the seam of a curve.
 *
 * @param compareType Type of the comparison.
 * @param curveShape  `arc`; anything else is a wave.
 * @return Class name, empty for every other type.
 */
const curveClass = ( compareType: string, curveShape: string ) => {
	if ( compareTypeOf( compareType ) !== 'curve' ) {
		return '';
	}
	return curveShape === 'arc' ? 'is-curve-arc' : 'is-curve-wave';
};

/**
 * The classes that tell when and where the labels show. The defaults have none.
 *
 * @param attributes                 Block attributes.
 * @param attributes.labelVisibility `hover`; anything else is always.
 * @param attributes.labelPosition   `start` or `center`; anything else is the end.
 * @return Class names.
 */
const labelClasses = ( {
	labelVisibility,
	labelPosition,
}: Pick< BeforeAfterAttributes, 'labelVisibility' | 'labelPosition' > ) => [
	labelVisibility === 'hover' ? 'has-labels-on-hover' : '',
	labelPosition === 'start' || labelPosition === 'center'
		? `is-labels-${ labelPosition }`
		: '',
];

/** What carouselControls() reads for a class. */
type CarouselClassAttributes = Pick<
	BeforeAfterAttributes,
	| 'collectionLayout'
	| 'gridPhoneRow'
	| 'showNavigation'
	| 'showPagination'
	| 'navigationArrowPosition'
	| 'navigationArrowPositionType'
	| 'navigationArrowVisibility'
	| 'showCaseCount'
	| 'showThumbsNav'
	| 'thumbStripSize'
>;

/**
 * The attributes of the wrapper, as BeforeAfterRenderer::wrapper_attributes()
 * prints them. WordPress adds the class of the block itself.
 *
 * @param attributes                  Block attributes.
 * @param attributes.blockId          ID of the block.
 * @param attributes.globalClass      Custom classes.
 * @param attributes.globalID         Custom HTML ID.
 * @param attributes.presetStyle      Name of the preset.
 * @param attributes.presetLayout     Name of its layout.
 * @param attributes.compareType      Type of the comparison.
 * @param attributes.curveShape       `wave` or `arc`.
 * @param attributes.swapSides        Whether the after image stands at the start.
 * @param attributes.moveOn           `drag`, `hover` or `click`.
 * @param attributes.hoverReturn      Whether the divider goes back after a hover.
 * @param attributes.startPosition    Share of the before image at first, per device.
 * @param attributes.orientation      `horizontal` or `vertical`, per device.
 * @param attributes.labelVisibility  `always` or `hover`.
 * @param attributes.labelPosition    `start`, `center` or `end`.
 * @param attributes.handleShape      Shape of the handle.
 * @param attributes.showDivider      Whether the line shows.
 * @param attributes.sideStack        Whether two images side by side are stacked on a phone.
 * @param attributes.aspectRatio      Ratio of the frame for each device.
 * @param attributes.imageFit         `cover` or `contain`.
 * @param attributes.hintOnView       Whether the divider moves a little when it comes into view.
 * @param attributes.autoSweep        Whether the divider travels by itself.
 * @param attributes.autoSweepFrom    One end of its path.
 * @param attributes.autoSweepTo      The other end.
 * @param attributes.moveWithScroll   Whether the page scroll moves the divider.
 * @param attributes.layoutAttributes What contentClasses() and carouselControls() read.
 * @param count                       How many cases the block shows.
 * @return Class names, style and, when there are any, the path and the ID.
 */
const wrapperProps = (
	{
		blockId,
		globalClass = '',
		globalID,
		presetStyle,
		presetLayout,
		compareType,
		curveShape,
		swapSides,
		moveOn,
		hoverReturn,
		startPosition,
		orientation,
		labelVisibility,
		labelPosition,
		handleShape,
		showDivider,
		sideStack,
		aspectRatio,
		imageFit,
		hintOnView,
		autoSweep,
		autoSweepFrom,
		autoSweepTo,
		moveWithScroll,
		...layoutAttributes
	}: Omit< LayoutAttributes, 'compareType' > &
		Partial< CarouselClassAttributes > &
		Pick<
			BeforeAfterAttributes,
			| 'blockId'
			| 'globalClass'
			| 'globalID'
			| 'presetStyle'
			| 'presetLayout'
			| 'compareType'
			| 'curveShape'
			| 'swapSides'
			| 'moveOn'
			| 'hoverReturn'
			| 'startPosition'
			| 'orientation'
			| 'labelVisibility'
			| 'labelPosition'
			| 'handleShape'
			| 'showDivider'
			| 'sideStack'
			| 'aspectRatio'
			| 'imageFit'
			| 'hintOnView'
			| 'autoSweep'
			| 'autoSweepFrom'
			| 'autoSweepTo'
			| 'moveWithScroll'
		>,
	count = 1
) => {
	const isList = count > 1;
	const uses = ( feature: Parameters< typeof usesFeature >[ 1 ] ) =>
		usesFeature( compareType, feature );
	const hasHandle = uses( 'handle' );
	const shape = hasHandle ? shapeOf( handleShape ) : 'circle';
	const id = cleanName( globalID );
	const start = startProperties( compareType, startPosition );
	const path = sweepPath( {
		compareType,
		autoSweep,
		autoSweepFrom,
		autoSweepTo,
		moveWithScroll,
	} );
	const scrolls = uses( 'movement' ) && moveWithScroll === true;
	const { preset, layout } = presetName( { presetStyle, presetLayout } );
	const ratios = resolveByDevice( aspectRatio );
	const controls =
		isList && isCarousel( layoutAttributes )
			? carouselControls( layoutAttributes, count )
			: null;

	return {
		className: [
			'gslider-before-after-wrapper',
			cleanName( blockId ),
			`is-preset-${ preset }`,
			`has-layout-${ layout }`,
			typeClass( compareTypeOf( compareType ) ),
			curveClass( compareType, curveShape ),
			uses( 'swapSides' ) && swapSides === true ? 'is-swapped' : '',
			...( uses( 'direction' ) ? verticalClasses( orientation ) : [] ),
			...( uses( 'moveOn' )
				? moveClasses(
						uses( 'hover' ) || moveOn !== 'hover' ? moveOn : 'drag',
						hoverReturn
				  )
				: [] ),
			...( uses( 'labelPlace' )
				? labelClasses( { labelVisibility, labelPosition } )
				: [] ),
			shape === 'circle' ? '' : `is-handle-${ shape }`,
			hasHandle && showDivider === false ? 'has-no-divider' : '',
			compareTypeOf( compareType ) === 'sideBySide' && sideStack === false
				? 'is-side-row'
				: '',
			frameDeclarations( ratios.Desktop ) && 'has-ratio-desktop',
			frameDeclarations( ratios.Tablet ) && 'has-ratio-tablet',
			frameDeclarations( ratios.Mobile ) && 'has-ratio-mobile',
			imageFit === 'contain' ? 'is-fit-contain' : '',
			scrolls ? 'has-scroll-move' : '',
			path ? 'has-auto-sweep' : '',
			// A divider that moves needs no hint.
			uses( 'movement' ) && hintOnView === true && ! path && ! scrolls
				? 'has-hint'
				: '',
			...contentClasses( { compareType, ...layoutAttributes } ),
			// An unknown value is a stack.
			isList && ! controls
				? `is-cases-${ isGrid( layoutAttributes ) ? 'grid' : 'stack' }`
				: '',
			isGridRow( layoutAttributes, count ) ? 'is-grid-row' : '',
			...( controls
				? [
						'is-cases-carousel',
						'is-mode-carousel',
						controls.arrowSide,
						controls.arrowPosition,
				  ]
				: [] ),
			// Only the white space PHP splits at: a no-break space is no gap.
			...globalClass.split( /[ \t\n\v\f\r]+/ ).map( cleanName ),
			controls?.hasArrows && controls.isOnHover
				? 'has-arrows-on-hover'
				: '',
			controls?.hasThumbs ? 'has-thumb-strip' : '',
			controls?.isThumbsFill ? 'is-thumbs-fill' : '',
			controls?.hasPagination ? 'has-pagination' : '',
		]
			// PHP takes a class named 0 for an empty one.
			.filter( ( name ) => name && name !== '0' )
			.join( ' ' ),
		...( start && { style: start as CSSProperties } ),
		...( path && {
			'data-sweep-from': String( path.from ),
			'data-sweep-to': String( path.to ),
		} ),
		...( id && { id } ),
	};
};

export default wrapperProps;
