/* eslint-disable jsdoc/require-param, react-hooks/exhaustive-deps */
import { useEffect } from '@wordpress/element';
import LoadGoogleFont from '@Utils/loadGoogleFont';
import type { Sides } from '@Components/responsive-spacing-control';
import { useDeviceType } from '@Utils/displayType';
import type { Device, ImageSliderAttributes, SetAttributes } from '../types';

/**
 * Side effects of the Image Slider inspector: the device type, the border
 * radius strings and the Google fonts.
 *
 * @param attributes    Block attributes.
 * @param setAttributes Attribute setter.
 */
const useInspectorEffects = (
	attributes: ImageSliderAttributes,
	setAttributes: SetAttributes
) => {
	const {
		imageCaptionFontFamily,
		imageTooltipFontFamily,
		imageButtonFontFamily,
		navigationArrowBorderRadiusUnits,
		navigationArrowDesktopBorderRadius,
		navigationArrowTabletBorderRadius,
		navigationArrowMobileBorderRadius,
		paginationNormalDotsBorderRadiusUnits,
		paginationNormalDotsDesktopBorderRadius,
		paginationNormalDotsTabletBorderRadius,
		paginationNormalDotsMobileBorderRadius,
	} = attributes;

	/** Get Current Device Type */
	const currentDeviceType = useDeviceType();

	/** Set Device Type */
	useEffect( () => {
		setAttributes( { deviceType: currentDeviceType as Device } );
	}, [ currentDeviceType ] );

	/** Format Spacing */
	const formatSpacingSide = ( value: string, unit: string ) =>
		value === '' || value === undefined || value === null
			? '0'
			: `${ value }${ unit }`;

	const spacingFormat = ( spacing: Sides, units: string ) => {
		const hasValue = ( v: string ) =>
			v !== '' && v !== undefined && v !== null;
		const hasAny =
			hasValue( spacing?.top ) ||
			hasValue( spacing?.right ) ||
			hasValue( spacing?.bottom ) ||
			hasValue( spacing?.left );

		return hasAny
			? `${ formatSpacingSide(
					spacing.top,
					units
			  ) } ${ formatSpacingSide(
					spacing.right,
					units
			  ) } ${ formatSpacingSide(
					spacing.bottom,
					units
			  ) } ${ formatSpacingSide( spacing.left, units ) }`
			: '';
	};

	/** set the css style if have default padding */
	useEffect( () => {
		setAttributes( {
			navigationArrowDesktopBorderRadiusCssStyle: spacingFormat(
				navigationArrowDesktopBorderRadius,
				navigationArrowBorderRadiusUnits.Desktop
			),
			navigationArrowTabletBorderRadiusCssStyle: spacingFormat(
				navigationArrowTabletBorderRadius,
				navigationArrowBorderRadiusUnits.Tablet
			),
			navigationArrowMobileBorderRadiusCssStyle: spacingFormat(
				navigationArrowMobileBorderRadius,
				navigationArrowBorderRadiusUnits.Mobile
			),

			paginationNormalDotsDesktopBorderRadiusCssStyle: spacingFormat(
				paginationNormalDotsDesktopBorderRadius,
				paginationNormalDotsBorderRadiusUnits.Desktop
			),
			paginationNormalDotsTabletBorderRadiusCssStyle: spacingFormat(
				paginationNormalDotsTabletBorderRadius,
				paginationNormalDotsBorderRadiusUnits.Tablet
			),
			paginationNormalDotsMobileBorderRadiusCssStyle: spacingFormat(
				paginationNormalDotsMobileBorderRadius,
				paginationNormalDotsBorderRadiusUnits.Mobile
			),
		} );
	}, [
		navigationArrowDesktopBorderRadius,
		navigationArrowTabletBorderRadius,
		navigationArrowMobileBorderRadius,
		navigationArrowBorderRadiusUnits,

		paginationNormalDotsDesktopBorderRadius,
		paginationNormalDotsTabletBorderRadius,
		paginationNormalDotsMobileBorderRadius,
		paginationNormalDotsBorderRadiusUnits,
	] );
	/** end if have default padding then set the css style */

	/** Start Load Google Font */
	LoadGoogleFont( imageCaptionFontFamily );
	LoadGoogleFont( imageTooltipFontFamily );
	LoadGoogleFont( imageButtonFontFamily );
	/** End Load Google Font */
};

export default useInspectorEffects;
