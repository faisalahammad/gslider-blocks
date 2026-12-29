import { __ } from '@wordpress/i18n';

/** An image size as the settings of the editor list it. */
interface EditorImageSize {
	slug: string;
	name: string;
}

/**
 * Choices of the Image Size control: Full Size, then the other sizes the editor
 * offers. PHP checks the choice against the registered sizes.
 *
 * @param sizes Image sizes of the editor.
 * @return Options.
 */
const imageSizeOptions = ( sizes: EditorImageSize[] = [] ) => [
	{ label: __( 'Full Size', 'gslider-blocks' ), value: 'full' },
	...sizes
		.filter( ( { slug } ) => slug !== 'full' )
		.map( ( { slug, name } ) => ( { label: name || slug, value: slug } ) ),
];

export default imageSizeOptions;
