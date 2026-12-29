/* eslint-disable import/no-unresolved */
import { useEffect, useState } from '@wordpress/element';
import InputControl from '@Components/input-control';

interface AddressFieldProps {
	label: string;
	/** The stored address. */
	value: string;
	/** Gets the typed address, and tells whether it was stored. */
	onCommit: ( address: string ) => boolean;
}

/**
 * A field for the address of an image. The address counts when the field is
 * left, on Enter and before the post is saved with the keyboard: a half typed
 * one is no image.
 *
 * @param props          Component properties.
 * @param props.label    Label of the field.
 * @param props.value    The stored address.
 * @param props.onCommit Stores the typed address.
 * @return The field.
 */
const AddressField = ( { label, value, onCommit }: AddressFieldProps ) => {
	const [ typed, setTyped ] = useState( value );
	useEffect( () => setTyped( value ), [ value ] );

	const commit = () => {
		if ( typed !== value && ! onCommit( typed ) ) {
			setTyped( value );
		}
	};

	return (
		// The control tells only what is typed, so both events are heard here. It
		// prints its label as plain text, so the group has the name.
		// eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
		<div
			role="group"
			aria-label={ label }
			onBlur={ commit }
			onKeyDown={ ( { key, ctrlKey, metaKey } ) => {
				const isSave =
					( ctrlKey || metaKey ) && key.toLowerCase() === 's';
				if ( key === 'Enter' || isSave ) {
					commit();
				}
			} }
		>
			<InputControl
				label={ label }
				value={ typed }
				onChangeValue={ ( address?: string ) =>
					setTyped( address ?? '' )
				}
			/>
		</div>
	);
};

export default AddressField;
