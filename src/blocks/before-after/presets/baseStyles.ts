import type { Responsive } from '@Utils/types';
import type { BeforeAfterAttributes } from '../types';

/**
 * The same value for Desktop, Tablet and Mobile.
 *
 * @param value Value.
 * @return Responsive value.
 */
export const allDevices = < Value >( value: Value ): Responsive< Value > => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

/** No value on any device: the theme or the stylesheet decides. */
const unset = allDevices( '' );

/**
 * A spacing box with the same value on every side.
 *
 * @param value Value in the units of the box.
 * @return Spacing box.
 */
export const box = ( value: string ) => ( {
	top: value,
	right: value,
	bottom: value,
	left: value,
} );

/** An empty spacing box. */
export const emptyBox = box( '' );

/**
 * The values each preset and layout starts from: those of a new block. All of
 * them set exactly these keys, so one after another leaves nothing of the first
 * behind.
 *
 * An issue that adds an attribute puts it here when it is look or layout, with
 * its default. When it is the author's own, it goes into the list in
 * `test/presets.js`, which fails until the attribute is in one of the two. No key
 * ends in `CssStyle`: those strings are made from the spacing boxes.
 */
export const baseStyles = {
	/* Comparison */
	compareType: 'wipe',
	switchMode: 'buttons',
	diagonalAngle: allDevices( 15 ),
	curveShape: 'wave',
	orientation: { Desktop: 'horizontal', Tablet: '', Mobile: '' },
	startPosition: { Desktop: 50, Tablet: '', Mobile: '' },
	moveOn: 'drag',
	hoverReturn: false,
	sideGap: { Desktop: 16, Tablet: 12, Mobile: 8 },
	sideStack: true,
	spotlightSize: { Desktop: 220, Tablet: 180, Mobile: 140 },
	filterEffect: 'grayscale',
	filterAmount: allDevices( 100 ),
	showExpandButton: false,

	/* Labels */
	showLabels: true,
	labelVisibility: 'always',
	labelPosition: 'end',
	labelColor: '',
	labelBackgroundColor: '',
	labelFontFamily: '',
	labelFontSize: unset,
	labelFontSizeUnits: allDevices( 'px' ),
	labelFontWeight: '',
	labelFontStyle: '',
	labelTextTransform: '',
	labelTextDecoration: '',
	labelLineHeight: unset,
	labelLineHeightUnits: allDevices( 'px' ),
	labelLetterSpacing: unset,
	labelLetterSpacingUnits: allDevices( 'px' ),
	labelWordSpacing: unset,
	labelWordSpacingUnits: allDevices( 'px' ),

	/* Handle and divider */
	handleShape: 'circle',
	handleIcon: '',
	handleSize: unset,
	handleColor: '',
	handleBackgroundColor: '',
	handleBorderColor: '',
	showDivider: true,
	dividerWidth: unset,
	dividerColor: '',

	/* Images */
	aspectRatio: unset,
	imageFit: 'cover',

	/* Frame */
	frameMaxWidth: unset,
	frameMaxWidthUnits: allDevices( 'px' ),
	frameBorderRadiusUnits: allDevices( 'px' ),
	frameBorderRadiusDesktop: emptyBox,
	frameBorderRadiusTablet: emptyBox,
	frameBorderRadiusMobile: emptyBox,
	frameBorder: 'none',
	frameBorderColor: '',
	frameBorderUnits: allDevices( 'px' ),
	frameBorderDesktop: emptyBox,
	frameBorderTablet: emptyBox,
	frameBorderMobile: emptyBox,
	frameBoxShadowValues: [],
	frameBoxShadowCssValue: '',

	/* Caption */
	captionColor: '',
	creditColor: '',
	captionAlign: unset,
	captionFontFamily: '',
	captionFontSize: unset,
	captionFontSizeUnits: allDevices( 'px' ),
	captionFontWeight: '',
	captionFontStyle: '',
	captionTextTransform: '',
	captionTextDecoration: '',
	captionLineHeight: unset,
	captionLineHeightUnits: allDevices( 'px' ),
	captionLetterSpacing: unset,
	captionLetterSpacingUnits: allDevices( 'px' ),
	captionWordSpacing: unset,
	captionWordSpacingUnits: allDevices( 'px' ),

	/* Motion */
	hintOnView: false,
	moveWithScroll: false,
	autoSweep: false,
	autoSweepFrom: 0,
	autoSweepTo: 100,
	autoSweepSpeed: allDevices( 4 ),
	showPauseButton: true,

	/* Case */
	contentLayout: 'plain',
	splitReverse: false,
	splitMediaWidth: unset,
	splitGap: unset,
	splitVerticalAlign: 'center',
	heroContentPosition: 'bottom-start',
	heroContentWidth: unset,
	heroOverlay: 'gradient',
	heroOverlayColor: '',
	heroContentPaddingUnits: allDevices( 'px' ),
	heroContentPaddingDesktop: emptyBox,
	heroContentPaddingTablet: emptyBox,
	heroContentPaddingMobile: emptyBox,

	/* Several cases */
	collectionLayout: 'stack',
	gridColumns: unset,
	gridPhoneRow: false,
	casesGap: unset,

	/* Carousel of the cases, as far as a preset sets it */
	carouselPerColumn: allDevices( 1 ),
	carouselPerColumnGap: { Desktop: 24, Tablet: 24, Mobile: 16 },
	infiniteLoop: false,
	speed: allDevices( 800 ),
	showNavigation: { Desktop: true, Tablet: true, Mobile: false },
	showPagination: allDevices( true ),
	showCaseCount: false,

	/* Its arrows */
	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'center',
	navigationArrowPositionOutsidePadding: {
		Desktop: '56',
		Tablet: '56',
		Mobile: '40',
	},
	navigationArrowPositionOutsidePaddingUnits: allDevices( 'px' ),
	navigationArrowWidth: { Desktop: '46', Tablet: '46', Mobile: '32' },
	navigationArrowWidthUnits: allDevices( 'px' ),
	navigationArrowHeight: { Desktop: '46', Tablet: '46', Mobile: '32' },
	navigationArrowHeightUnits: allDevices( 'px' ),
	navigationArrowSize: { Desktop: '16', Tablet: '16', Mobile: '14' },
	navigationArrowSizeUnits: allDevices( 'px' ),
	navigationArrowColor: '#333333',
	navigationArrowNormalClassicColor: '#d2d2d2c7',
	navigationArrowHoverClassicColor: '#787878b8',

	/* Its pagination */
	paginationType: 'bullets',
	paginationPositionType: 'outside',
	paginationNormalDotsBgColor: '#333333',
	paginationActiveDotsBgColor: '',
	paginationNormalDotsWidth: unset,
	paginationNormalDotsWidthUnits: allDevices( 'px' ),
	paginationNormalDotsHeight: unset,
	paginationNormalDotsHeightUnits: allDevices( 'px' ),
	paginationActiveDotsWidth: unset,
	paginationActiveDotsWidthUnits: allDevices( 'px' ),
	paginationActiveDotsHeight: unset,
	paginationActiveDotsHeightUnits: allDevices( 'px' ),

	/* Buttons of the categories */
	showCategoryFilter: false,
	filterAlign: unset,
	filterButtonColor: '',
	filterButtonBackgroundColor: '',
	filterButtonActiveColor: '',
	filterButtonActiveBackgroundColor: '',
	filterButtonFontFamily: '',
	filterButtonFontSize: unset,
	filterButtonFontSizeUnits: allDevices( 'px' ),
	filterButtonFontWeight: '',
	filterButtonFontStyle: '',
	filterButtonTextTransform: '',
	filterButtonTextDecoration: '',
	filterButtonLineHeight: unset,
	filterButtonLineHeightUnits: allDevices( 'px' ),
	filterButtonLetterSpacing: unset,
	filterButtonLetterSpacingUnits: allDevices( 'px' ),
	filterButtonWordSpacing: unset,
	filterButtonWordSpacingUnits: allDevices( 'px' ),

	/* Card of the case */
	caseCardBackgroundColor: '',
	caseCardPaddingUnits: allDevices( 'px' ),
	caseCardPaddingDesktop: emptyBox,
	caseCardPaddingTablet: emptyBox,
	caseCardPaddingMobile: emptyBox,

	/* Texts of the case */
	caseContentAlign: unset,
	caseTitleColor: '',
	caseTitleFontFamily: '',
	caseTitleFontSize: unset,
	caseTitleFontSizeUnits: allDevices( 'px' ),
	caseTitleFontWeight: '',
	caseTitleFontStyle: '',
	caseTitleTextTransform: '',
	caseTitleTextDecoration: '',
	caseTitleLineHeight: unset,
	caseTitleLineHeightUnits: allDevices( 'px' ),
	caseTitleLetterSpacing: unset,
	caseTitleLetterSpacingUnits: allDevices( 'px' ),
	caseTitleWordSpacing: unset,
	caseTitleWordSpacingUnits: allDevices( 'px' ),
	caseTextColor: '',
	caseTextFontFamily: '',
	caseTextFontSize: unset,
	caseTextFontSizeUnits: allDevices( 'px' ),
	caseTextFontWeight: '',
	caseTextFontStyle: '',
	caseTextTextTransform: '',
	caseTextTextDecoration: '',
	caseTextLineHeight: unset,
	caseTextLineHeightUnits: allDevices( 'px' ),
	caseTextLetterSpacing: unset,
	caseTextLetterSpacingUnits: allDevices( 'px' ),
	caseTextWordSpacing: unset,
	caseTextWordSpacingUnits: allDevices( 'px' ),
	caseDetailsColor: '',
	caseDetailsFontFamily: '',
	caseDetailsFontSize: unset,
	caseDetailsFontSizeUnits: allDevices( 'px' ),
	caseDetailsFontWeight: '',
	caseDetailsFontStyle: '',
	caseDetailsTextTransform: '',
	caseDetailsTextDecoration: '',
	caseDetailsLineHeight: unset,
	caseDetailsLineHeightUnits: allDevices( 'px' ),
	caseDetailsLetterSpacing: unset,
	caseDetailsLetterSpacingUnits: allDevices( 'px' ),
	caseDetailsWordSpacing: unset,
	caseDetailsWordSpacingUnits: allDevices( 'px' ),

	/* Button of the case */
	caseButtonColor: '',
	caseButtonColorHover: '',
	caseButtonBackgroundColor: '',
	caseButtonBackgroundColorHover: '',
	caseButtonFontFamily: '',
	caseButtonFontSize: unset,
	caseButtonFontSizeUnits: allDevices( 'px' ),
	caseButtonFontWeight: '',
	caseButtonFontStyle: '',
	caseButtonTextTransform: '',
	caseButtonTextDecoration: '',
	caseButtonLineHeight: unset,
	caseButtonLineHeightUnits: allDevices( 'px' ),
	caseButtonLetterSpacing: unset,
	caseButtonLetterSpacingUnits: allDevices( 'px' ),
	caseButtonWordSpacing: unset,
	caseButtonWordSpacingUnits: allDevices( 'px' ),
	caseButtonPaddingUnits: allDevices( 'px' ),
	caseButtonPaddingDesktop: emptyBox,
	caseButtonPaddingTablet: emptyBox,
	caseButtonPaddingMobile: emptyBox,
} satisfies Partial< BeforeAfterAttributes >;

/** The values of a layout: all of the keys above, and its two names. */
export type PresetStyles = Pick<
	BeforeAfterAttributes,
	keyof typeof baseStyles | 'presetStyle' | 'presetLayout'
>;

/** One look of a preset. */
export interface PresetLayout {
	/** It never changes: posts save it. A preset with one layout names it `standard`. */
	value: string;
	label: string;
	styles: PresetStyles;
}

/** What the picker shows, and the values it sets. */
export interface Preset {
	/** It never changes: posts save it. */
	value: string;
	label: string;
	description: string;
	preview: JSX.Element;
	isDefault?: boolean;
	/** The preset sets the first one. */
	layouts: PresetLayout[];
	/** The values of the first layout. */
	styles: PresetStyles;
	/** The same values, as the picker reads them. */
	attributes: { label: string; value: unknown }[];
}

/**
 * The values of a preset, as the picker reads them.
 *
 * @param styles Values of the preset.
 * @return One entry per attribute.
 */
export const presetAttributes = ( styles: PresetStyles ) =>
	Object.entries( styles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) );
