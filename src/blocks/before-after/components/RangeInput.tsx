import { __ } from '@wordpress/i18n';

interface RangeInputProps {
	className: string;
	/** Start position on the desktop, in percent. */
	start: number;
	/** Value text with `{value}` in it. */
	valueText: string;
}

/**
 * The control of a comparison: the share of the before image.
 *
 * @param props           Component properties.
 * @param props.className Class names.
 * @param props.start     Start position on the desktop, in percent.
 * @param props.valueText Value text with `{value}` in it.
 * @return The range input.
 */
const RangeInput = ( { className, start, valueText }: RangeInputProps ) => (
	<input
		type="range"
		className={ className }
		min="0"
		max="100"
		step="1"
		// A browser would put the old value back, but not the divider.
		autoComplete="off"
		// Not `value`: the script moves the input, React does not.
		defaultValue={ start }
		aria-label={ __( 'Compare before and after', 'gslider-blocks' ) }
		aria-valuetext={ valueText.split( '{value}' ).join( String( start ) ) }
		data-value-text={ valueText }
	/>
);

export default RangeInput;
