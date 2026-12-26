interface Preset {
	value: string;
	styles?: Record< string, unknown >;
}

/** Four sides of a spacing box, or a value for each device. */
type Values = Record< string, string | number | null | undefined >;

/**
 * Build the attribute updates that apply a preset: its values plus the
 * `*CssStyle` strings derived from its spacing boxes.
 *
 * @param presetSlug Preset to apply.
 * @param attributes Current block attributes (source of the units).
 * @param presets    The block's presets: `{ value, styles }` objects.
 * @return Attribute updates, or null for an unknown preset.
 */
const buildPresetUpdates = (
	presetSlug: string,
	attributes: Record< string, unknown >,
	presets: Preset[]
) => {
	const preset = presets.find( ( p ) => p.value === presetSlug );
	if ( ! preset ) {
		return null;
	}

	const sides = [ 'top', 'right', 'bottom', 'left' ];
	const merged: Record< string, unknown > = {
		...attributes,
		...( preset.styles || {} ),
	};
	const updates: Record< string, unknown > = {
		presetStyle: presetSlug,
		...( preset.styles || {} ),
	};

	Object.entries( preset.styles || {} ).forEach( ( [ key, value ] ) => {
		const deviceMatch = key.match( /(Desktop|Tablet|Mobile)/ );
		if ( ! deviceMatch ) {
			return;
		}
		const device = deviceMatch[ 1 ];
		if (
			! value ||
			typeof value !== 'object' ||
			Array.isArray( value ) ||
			! sides.every( ( s ) => s in value )
		) {
			return;
		}
		const units =
			(
				merged?.[ `${ key.replace( device, '' ) }Units` ] as
					| Values
					| undefined
			 )?.[ device ] || 'px';
		const fmt = ( v: Values[ string ] ) =>
			v === '' || v === undefined || v === null
				? '0'
				: `${ v }${ units }`;
		const hasAny = sides.some(
			( s ) =>
				( value as Values )[ s ] !== '' &&
				( value as Values )[ s ] !== undefined &&
				( value as Values )[ s ] !== null
		);
		updates[ `${ key }CssStyle` ] = hasAny
			? sides.map( ( s ) => fmt( ( value as Values )[ s ] ) ).join( ' ' )
			: '';
	} );

	return updates;
};

export default buildPresetUpdates;
