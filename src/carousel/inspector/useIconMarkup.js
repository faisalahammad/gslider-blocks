/* eslint-disable import/no-unresolved */
import { useEffect, useState } from '@wordpress/element';
import fetchSvgIcons from '@Components/icon-picker/components/fetchSvgicons';
import generateSvgIcon from '@Utils/generateSvgIcon';
import useDerivedAttributes from './useDerivedAttributes';

/**
 * Keeps the saved SVG markup of a block's icons in step with the picked icons.
 *
 * Server-rendered blocks print the markup saved in `<icon key>Html`. The icon
 * library is a separate file that a browser loads the first time it is needed,
 * and until then generateSvgIcon() returns an empty string. Nothing is written
 * before the library is there, so a new block is not saved without its icon
 * and a saved icon is not replaced by an empty string.
 *
 * @param {Object}   attributes    Current block attributes.
 * @param {Function} setAttributes Block attribute setter callback.
 * @param {string[]} iconKeys      Attribute names that hold an icon slug.
 * @return {void}
 */
const useIconMarkup = ( attributes, setAttributes, iconKeys ) => {
	const [ isLibraryReady, setIsLibraryReady ] = useState( false );
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);

	useEffect( () => {
		let isMounted = true;
		fetchSvgIcons().then( ( icons ) => {
			// A failed request resolves to an empty object.
			if ( isMounted && icons && Object.keys( icons ).length > 0 ) {
				setIsLibraryReady( true );
			}
		} );
		return () => {
			isMounted = false;
		};
	}, [] );

	const iconNames = iconKeys.map( ( key ) => attributes[ key ] );

	useEffect( () => {
		if ( ! isLibraryReady ) {
			return;
		}
		setDerivedAttributes(
			Object.fromEntries(
				iconKeys.map( ( key, index ) => [
					`${ key }Html`,
					generateSvgIcon( iconNames[ index ] ),
				] )
			)
		);
		// The keys are constant; the icon names are what can change.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ isLibraryReady, setDerivedAttributes, ...iconNames ] );
};

export default useIconMarkup;
