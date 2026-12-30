/**
 * The address of a picture for the inserter preview of a block. The bundled
 * patterns use the same pictures.
 *
 * @param name File name in `assets/images/patterns/`, without `.svg`.
 * @return The address.
 */
export const samplePicture = ( name: string ) =>
	`${
		window.GSliderBlocksData?.pluginUrl ?? ''
	}assets/images/patterns/${ name }.svg`;

/**
 * One value for the three devices.
 *
 * @param value The value.
 * @return A responsive attribute.
 */
export const allDevices = < T >( value: T ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );
