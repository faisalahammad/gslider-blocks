/**
 * Build the attribute updates that apply a preset: its values plus the
 * `*CssStyle` strings derived from its spacing boxes.
 *
 * @param {string} presetSlug Preset to apply.
 * @param {Object} attributes Current block attributes (source of the units).
 * @param {Array}  presets    The block's presets: `{ value, styles }` objects.
 * @return {Object|null} Attribute updates, or null for an unknown preset.
 */
const buildPresetUpdates = ( presetSlug, attributes, presets ) => {
	const preset = presets.find( ( p ) => p.value === presetSlug );
	if ( ! preset ) {
		return null;
	}

	const sides = [ 'top', 'right', 'bottom', 'left' ];
	const merged = { ...attributes, ...( preset.styles || {} ) };
	const updates = { presetStyle: presetSlug, ...( preset.styles || {} ) };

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
			merged?.[ `${ key.replace( device, '' ) }Units` ]?.[ device ] ||
			'px';
		const fmt = ( v ) =>
			v === '' || v === undefined || v === null
				? '0'
				: `${ v }${ units }`;
		const hasAny = sides.some(
			( s ) =>
				value[ s ] !== '' &&
				value[ s ] !== undefined &&
				value[ s ] !== null
		);
		updates[ `${ key }CssStyle` ] = hasAny
			? sides.map( ( s ) => fmt( value[ s ] ) ).join( ' ' )
			: '';
	} );

	return updates;
};

export default buildPresetUpdates;
