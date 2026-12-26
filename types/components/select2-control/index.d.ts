import type { ReactElement } from 'react';

interface CommonProps< Value extends string | number > {
	label?: string;
	options: { label: string; value: Value }[];
	/** Lets the author empty the field. */
	isClearable?: boolean;
	placeholder?: string;
}

type ValueProps< Value extends string | number > =
	| {
			isMulti?: false;
			value?: Value | null;
			/** Gets an empty string when the field is emptied. */
			onChange: ( value: Value | '' ) => void;
	  }
	| {
			isMulti: true;
			value?: Value[];
			onChange: ( values: Value[] ) => void;
	  };

export default function Select2Control< Value extends string | number >(
	props: CommonProps< Value > & ValueProps< Value >
): ReactElement;
