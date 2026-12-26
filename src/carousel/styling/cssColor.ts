const HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

/** No bracket, quote, semicolon or brace inside, so nothing follows the color. */
const COLOR_FUNCTION = /^(?:rgb|hsl)a?\([\da-z\s.,%/+-]+\)$/i;

const CUSTOM_PROPERTY = /^var\(\s*--[\w-]+\s*\)$/;

/**
 * A color that can stand in generated CSS. Anything else in the attribute, such
 * as a value that closes the rule and starts another one, is dropped.
 *
 * @param value What the attribute holds.
 * @return The color without spaces around it, or an empty string.
 */
export const safeColor = ( value: unknown ): string => {
	const color = typeof value === 'string' ? value.trim() : '';
	return [ HEX, COLOR_FUNCTION, CUSTOM_PROPERTY ].some( ( form ) =>
		form.test( color )
	)
		? color
		: '';
};
