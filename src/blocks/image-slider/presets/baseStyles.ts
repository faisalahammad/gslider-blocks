import type { ImageSliderAttributes, Responsive } from '../types';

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

/**
 * A spacing box with the same value on every side. The sides are in the order
 * of the attribute defaults: a post leaves out a value only when it reads the
 * same as the default.
 *
 * @param value Value in the units of the box.
 * @return Spacing box.
 */
export const box = ( value: string ) => ( {
	top: value,
	bottom: value,
	left: value,
	right: value,
} );

/** An empty spacing box: the theme or the stylesheet decides. */
export const emptyBox = box( '' );

/**
 * The values the presets start from: those of a new slider. Every preset sets
 * exactly these keys and its slug, so one preset after another leaves nothing
 * of the first behind.
 *
 * - A switch that changes the layout, or that puts something in place of a
 *   value here, is in the list as soon as the block has it.
 * - A setting that shows only while such a switch is on is added by the first
 *   preset that needs it.
 * - Every setting of the look is in the list, also one no preset uses: else it
 *   stays from the slider before. `test/preset.js` names those that may stay.
 * - Each value is the default of its attribute, also in its type. An attribute
 *   without a default is `undefined` here, which clears it.
 * - No key ends in `CssStyle`: the picker writes those strings itself.
 */
export const baseStyles = {
	/* Layout */
	presetLayout: '',
	carouselMode: 'carousel',
	marqueeSpeed: allDevices( 6000 ),
	marqueePauseOnHover: true,
	carouselDirection: 'horizontal',
	carouselPerColumn: allDevices( 1 ),
	carouselPerColumnGap: allDevices( 0 ),
	carouselRows: allDevices( 1 ),
	carouselAutoWidth: allDevices( false ),
	centeredSlides: false,
	centerFewSlides: false,
	slidesPerStep: allDevices( 1 ),
	carouselVerticalDevices: allDevices( true ),
	carouselVerticalHeight: allDevices( '' ),
	carouselVerticalHeightUnits: allDevices( 'px' ),
	unfoldDoors: { Desktop: 6, Tablet: 5, Mobile: 6 },
	unfoldClosedSize: { Desktop: 86, Tablet: 66, Mobile: 58 },

	/* Movement */
	carouselEffect: 'slide',
	creativeTransitionStyle: 'push',
	cardsSlideShadows: true,
	kenBurnsEffect: 'none',
	kenBurnsScale: allDevices( 1.15 ),
	textEntrance: 'none',
	textEntranceSpeed: 'normal',
	fillLoop: false,
	infiniteLoop: true,
	rewind: false,
	allowTouchMove: true,
	freeMode: false,
	autoplay: false,
	showPlayPause: undefined,
	showAutoplayProgress: false,
	autoplayProgressPosition: 'bottom',
	autoplayProgressColor: '#007cba',
	autoplayProgressHeight: allDevices( 3 ),
	autoplayDelay: allDevices( 1000 ),
	speed: allDevices( 800 ),
	pauseOnHover: false,
	stopOnLastSlide: false,
	reverseDirection: false,
	keyboardNavigation: false,

	/* What shows. The texts, links and buttons of the slides stay stored. */
	showCaption: allDevices( false ),
	enableSlideButtons: false,
	showImageOverlay: allDevices( false ),
	enableLightbox: allDevices( false ),
	showNavigation: allDevices( true ),
	showPagination: allDevices( true ),
	showThumbnails: allDevices( false ),

	/* Thumbnails */
	thumbnailPosition: allDevices( 'below' ),
	thumbnailsPerView: { Desktop: 6, Tablet: 5, Mobile: 4 },
	thumbnailGap: { Desktop: 10, Tablet: 10, Mobile: 8 },
	thumbnailHeight: { Desktop: 72, Tablet: 64, Mobile: 48 },
	thumbnailSideWidth: { Desktop: 96, Tablet: 80, Mobile: 72 },
	thumbnailBorderRadius: allDevices( 8 ),
	thumbnailInactiveOpacity: allDevices( 0.6 ),
	thumbnailActiveBorderColor: '',

	/* Dots, numbers and progress bar */
	paginationType: 'bullets',
	dynamicBullets: false,
	paginationPositionType: 'outside',
	paginationProgressbarPosition: allDevices( '' ),
	paginationProgressbarPositionUnits: allDevices( '%' ),
	paginationOutsideOffset: allDevices( '30' ),
	paginationOutsideOffsetUnits: allDevices( 'px' ),
	paginationDotsPosition: allDevices( '' ),
	paginationDotsPositionUnits: allDevices( '%' ),
	paginationProgressbarBGColor: '',
	paginationProgressbarBGActiveColor: undefined,
	paginationProgressbarHeight: allDevices( '' ),
	paginationProgressbarHeightUnits: allDevices( 'px' ),
	paginationFractionColor: '',
	paginationFractionColorHover: '',
	paginationFractionFontFamily: '',
	paginationFractionFontSize: allDevices( '' ),
	paginationFractionFontSizeUnits: allDevices( 'px' ),
	paginationFractionFontWeight: '',
	paginationFractionFontStyle: '',
	paginationFractionTextTransform: '',
	paginationFractionTextDecoration: '',
	paginationFractionLineHeight: allDevices( '' ),
	paginationFractionLineHeightUnits: allDevices( 'px' ),
	paginationFractionLetterSpacing: allDevices( '' ),
	paginationFractionLetterSpacingUnits: allDevices( 'px' ),
	paginationFractionWordSpacing: allDevices( '' ),
	paginationFractionWordSpacingUnits: allDevices( 'px' ),

	paginationNormalDotsBgColor: '#333333',
	paginationActiveDotsBgColor: '',
	paginationNormalDotsWidth: allDevices( '8' ),
	paginationNormalDotsWidthUnits: allDevices( 'px' ),
	paginationNormalDotsHeight: allDevices( '8' ),
	paginationNormalDotsHeightUnits: allDevices( 'px' ),
	paginationNormalDotsBorderRadiusUnits: allDevices( 'px' ),
	paginationNormalDotsDesktopBorderRadius: box( '50' ),
	paginationNormalDotsTabletBorderRadius: box( '50' ),
	paginationNormalDotsMobileBorderRadius: box( '50' ),
	paginationNormalDotsBorder: 'none',
	paginationNormalDotsBorderColor: '',
	paginationNormalDotsBorderHoverColor: undefined,
	paginationActiveDotsWidth: allDevices( '' ),
	paginationActiveDotsWidthUnits: allDevices( 'px' ),
	paginationActiveDotsHeight: allDevices( '' ),
	paginationActiveDotsHeightUnits: allDevices( 'px' ),
	paginationActiveDotsBorderRadiusUnits: allDevices( 'px' ),
	paginationActiveDotsDesktopBorderRadius: emptyBox,
	paginationActiveDotsTabletBorderRadius: emptyBox,
	paginationActiveDotsMobileBorderRadius: emptyBox,
	paginationActiveDotsBorder: 'none',
	paginationActiveDotsBorderColor: '',
	paginationActiveDotsBorderHoverColor: undefined,

	/* Arrows */
	navigationArrowPositionType: 'inside',
	navigationArrowDirection: 'row',
	navigationArrowPosition: 'center',
	navigationArrowPositionTopOffset: allDevices( '' ),
	navigationArrowPositionTopOffsetUnits: allDevices( '%' ),
	navigationArrowPositionRightOffset: allDevices( '' ),
	navigationArrowPositionRightOffsetUnits: allDevices( '%' ),
	navigationArrowPositionBottomOffset: allDevices( '' ),
	navigationArrowPositionBottomOffsetUnits: allDevices( '%' ),
	navigationArrowPositionLeftOffset: allDevices( '' ),
	navigationArrowPositionLeftOffsetUnits: allDevices( '%' ),
	navigationArrowPositionOutsidePadding: {
		Desktop: '60',
		Tablet: '60',
		Mobile: '45',
	},
	navigationArrowPositionOutsidePaddingUnits: allDevices( 'px' ),
	navigationArrowGap: allDevices( '10' ),
	navigationArrowGapUnits: allDevices( 'px' ),
	navigationArrowsIconSwitcher: false,
	navigationArrowsIconLeft: 'arrow-left',
	navigationArrowsIconRight: 'arrow-right',
	navigationArrowsIconLeftAlign: 'icon',
	navigationArrowsIconRightAlign: 'icon',
	navigationArrowSize: { Desktop: '16', Tablet: '16', Mobile: '14' },
	navigationArrowSizeUnits: allDevices( 'px' ),
	navigationArrowWidth: { Desktop: '46', Tablet: '46', Mobile: '32' },
	navigationArrowWidthUnits: allDevices( 'px' ),
	navigationArrowHeight: { Desktop: '46', Tablet: '46', Mobile: '32' },
	navigationArrowHeightUnits: allDevices( 'px' ),
	navigationArrowColor: '#333333',
	navigationArrowColorHover: '',
	navigationArrowNormalBackgroundType: 'classic',
	navigationArrowNormalClassicColor: '#d2d2d2c7',
	navigationArrowHoverBackgroundType: 'classic',
	navigationArrowHoverClassicColor: '#787878b8',
	navigationArrowBorder: 'none',
	navigationArrowBorderColor: '',
	navigationArrowBorderHoverColor: '',
	navigationArrowBorderRadiusUnits: allDevices( 'px' ),
	navigationArrowDesktopBorderRadius: box( '50' ),
	navigationArrowTabletBorderRadius: box( '50' ),
	navigationArrowMobileBorderRadius: box( '50' ),
	navigationArrowBoxShadowValues: [],
	navigationArrowBoxShadowCssValue: '',
	navigationArrowBoxShadowHoverValues: [],
	navigationArrowBoxShadowHoverCssValue: '',

	/* Slide */
	layoutHeight: allDevices( '' ),
	layoutHeightUnits: allDevices( 'px' ),
	verticalAlign: allDevices( 'center' ),
	imageAspectRatio: allDevices( '' ),
	imageFit: allDevices( '' ),
	imageMaxWidth: allDevices( '' ),
	imageMaxWidthUnits: allDevices( '%' ),
	imagePaddingUnits: allDevices( 'px' ),
	imagePaddingDesktop: emptyBox,
	imagePaddingTablet: emptyBox,
	imagePaddingMobile: emptyBox,
	imageNormalBackgroundType: 'classic',
	imageNormalClassicColor: '',
	imageHoverBackgroundType: 'classic',
	imageHoverClassicColor: '',
	imageBorder: 'none',
	imageBorderColor: undefined,
	imageBorderHoverColor: undefined,
	imageBorderRadiusUnits: allDevices( 'px' ),
	imageBorderRadiusDesktop: emptyBox,
	imageBorderRadiusTablet: emptyBox,
	imageBorderRadiusMobile: emptyBox,
	imageBoxShadowValues: [],
	imageBoxShadowCssValue: '',
	imageBoxShadowHoverValues: [],
	imageBoxShadowHoverCssValue: '',
	imageLinkHoverEffect: 'none',
	imageLinkHoverScale: allDevices( 1.05 ),
	imageLinkTransitionDuration: allDevices( 300 ),

	/* Caption */
	imageCaptionPosition: '',
	imageCaptionGradient: false,
	imageCaptionSplitImageSide: '',
	imageCaptionSplitStack: '',
	imageCaptionSplitWidth: allDevices( 50 ),
	imageCaptionColor: '#ffffff',
	imageCaptionColorHover: '',
	imageCaptionNormalBackgroundType: 'classic',
	imageCaptionNormalClassicColor: '#00000075',
	imageCaptionNormalGradientColor: '',
	imageCaptionHoverBackgroundType: 'classic',
	imageCaptionHoverClassicColor: '',
	imageCaptionBorder: 'none',
	imageCaptionBorderColor: undefined,
	imageCaptionBorderHoverColor: undefined,
	imageCaptionBorderRadiusUnits: allDevices( 'px' ),
	imageCaptionBorderRadiusDesktop: emptyBox,
	imageCaptionBorderRadiusTablet: emptyBox,
	imageCaptionBorderRadiusMobile: emptyBox,
	imageCaptionFontFamily: '',
	imageCaptionFontSize: allDevices( '' ),
	imageCaptionFontSizeUnits: allDevices( 'px' ),
	imageCaptionFontWeight: '',
	imageCaptionFontStyle: '',
	imageCaptionTextTransform: '',
	imageCaptionTextDecoration: '',
	imageCaptionLineHeight: allDevices( '' ),
	imageCaptionLineHeightUnits: allDevices( 'px' ),
	imageCaptionLetterSpacing: allDevices( '' ),
	imageCaptionLetterSpacingUnits: allDevices( 'px' ),
	imageCaptionWordSpacing: allDevices( '' ),
	imageCaptionWordSpacingUnits: allDevices( 'px' ),
	imageCaptionPaddingUnits: allDevices( 'px' ),
	imageCaptionPaddingDesktop: emptyBox,
	imageCaptionPaddingTablet: emptyBox,
	imageCaptionPaddingMobile: emptyBox,

	/* Button of a slide */
	imageButtonFontFamily: '',
	imageButtonFontSize: allDevices( '' ),
	imageButtonFontSizeUnits: allDevices( 'px' ),
	imageButtonFontWeight: '',
	imageButtonFontStyle: '',
	imageButtonTextTransform: '',
	imageButtonTextDecoration: '',
	imageButtonLineHeight: allDevices( '' ),
	imageButtonLineHeightUnits: allDevices( 'px' ),
	imageButtonLetterSpacing: allDevices( '' ),
	imageButtonLetterSpacingUnits: allDevices( 'px' ),
	imageButtonWordSpacing: allDevices( '' ),
	imageButtonWordSpacingUnits: allDevices( 'px' ),
	imageButtonColor: '',
	imageButtonColorHover: '',
	imageButtonBgColor: '',
	imageButtonBgColorHover: '',
	imageButtonPaddingUnits: allDevices( 'px' ),
	imageButtonPaddingDesktop: emptyBox,
	imageButtonPaddingTablet: emptyBox,
	imageButtonPaddingMobile: emptyBox,
	imageButtonBorderRadiusUnits: allDevices( 'px' ),
	imageButtonBorderRadiusDesktop: emptyBox,
	imageButtonBorderRadiusTablet: emptyBox,
	imageButtonBorderRadiusMobile: emptyBox,

	/* Tooltip. Whether it shows stays. */
	imageTooltipFontFamily: '',
	imageTooltipFontSize: allDevices( '' ),
	imageTooltipFontSizeUnits: allDevices( 'px' ),
	imageTooltipFontWeight: '',
	imageTooltipFontStyle: '',
	imageTooltipTextTransform: '',
	imageTooltipTextDecoration: '',
	imageTooltipLineHeight: allDevices( '' ),
	imageTooltipLineHeightUnits: allDevices( 'px' ),
	imageTooltipLetterSpacing: allDevices( '' ),
	imageTooltipLetterSpacingUnits: allDevices( 'px' ),
	imageTooltipWordSpacing: allDevices( '' ),
	imageTooltipWordSpacingUnits: allDevices( 'px' ),
	imageTooltipColor: '#ffffff',
	imageTooltipBgColor: '#00000085',
	imageTooltipBorder: 'none',
	imageTooltipBorderColor: undefined,
	imageTooltipBorderHoverColor: undefined,
	imageTooltipBorderRadiusUnits: allDevices( 'px' ),
	imageTooltipBorderRadiusDesktop: emptyBox,
	imageTooltipBorderRadiusTablet: emptyBox,
	imageTooltipBorderRadiusMobile: emptyBox,
	imageTooltipTopPosition: allDevices( '50' ),
	imageTooltipTopPositionUnits: allDevices( '%' ),
	imageTooltipLeftPosition: allDevices( '50' ),
	imageTooltipLeftPositionUnits: allDevices( '%' ),

	/* Around the slider */
	globalNormalBackgroundType: 'classic',
	globalNormalClassicColor: '',
	globalNormalGradientColor: '',
	globalNormalBackgroundImageUrl: allDevices( '' ),
	globalHoverBackgroundType: 'classic',
	globalHoverClassicColor: '',
	globalHoverBackgroundImageUrl: allDevices( '' ),
	globalBorder: 'none',
	globalBorderColor: undefined,
	globalBorderHoverColor: undefined,
	globalBorderUnits: allDevices( 'px' ),
	globalBorderDesktop: emptyBox,
	globalBorderTablet: emptyBox,
	globalBorderMobile: emptyBox,
	globalPaddingUnits: allDevices( 'px' ),
	globalPaddingDesktop: emptyBox,
	globalPaddingTablet: emptyBox,
	globalPaddingMobile: emptyBox,
	globalBorderRadiusUnits: allDevices( 'px' ),
	globalBorderRadiusDesktop: emptyBox,
	globalBorderRadiusTablet: emptyBox,
	globalBorderRadiusMobile: emptyBox,
	globalBoxShadowValues: [],
	globalBoxShadowCssValue: '',
	globalBoxShadowHoverValues: [],
	globalBoxShadowHoverCssValue: '',
} satisfies Partial< ImageSliderAttributes >;

/** The keys of a preset, all of them, with the slug. */
export type PresetStyles = Pick<
	ImageSliderAttributes,
	keyof typeof baseStyles | 'presetStyle'
>;

/** One look of a preset that has several. */
export interface PresetLayout {
	/** Slug. It never changes: posts save it. */
	value: string;
	label: string;
	styles: PresetStyles;
}

/** What the picker shows, and the values it sets. */
export interface Preset {
	value: string;
	label: string;
	description: string;
	preview: JSX.Element;
	isDefault?: boolean;
	/** The picker sets the first one, and the select below it any other. */
	layouts?: PresetLayout[];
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
