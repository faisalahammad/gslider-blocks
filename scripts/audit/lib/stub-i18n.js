// Stand-in for @wordpress/i18n when block modules are bundled for Node.
// Preview pages need the attribute values, not their translations.
export const __ = ( text ) => text;
export const _x = ( text ) => text;
export const _n = ( single, plural, number ) =>
	number === 1 ? single : plural;
export const sprintf = ( format ) => format;
