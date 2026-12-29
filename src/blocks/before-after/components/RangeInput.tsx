import { __ } from '@wordpress/i18n';

interface RangeInputProps {
	className: string;
	/** Start position on the desktop, in percent. */
	start: number;
	/** Value text with `{value}` in it. */
	valueText: string;
	/** Name for a screen reader. The only control of a comparison needs none. */
	name?: string;
	/** Limits, in percent. */
	min?: number;
	max?: number;
}

/**
 * A control of a comparison: the share of the before image, or how far the
 * middle one of three goes.
 *
 * @param props           Component properties.
 * @param props.className Class names.
 * @param props.start     Start position on the desktop, in percent.
 * @param props.valueText Value text with `{value}` in it.
 * @param props.name      Name for a screen reader.
 * @param props.min       Lowest value.
 * @param props.max       Highest value.
 * @return The range input.
 */
const RangeInput = ( {
	className,
	start,
	valueText,
	name,
	min = 0,
	max = 100,
}: RangeInputProps ) => (
	<input
		type="range"
		className={ className }
		min={ min }
		max={ max }
		step="1"
		// A browser would put the old value back, but not the divider.
		autoComplete="off"
		// Not `value`: the script moves the input, React does not.
		defaultValue={ start }
		aria-label={
			name ?? __( 'Compare before and after', 'gslider-blocks' )
		}
		aria-valuetext={ valueText.split( '{value}' ).join( String( start ) ) }
		data-value-text={ valueText }
	/>
);

export default RangeInput;
