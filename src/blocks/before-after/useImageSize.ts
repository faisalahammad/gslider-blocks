import { store as blockEditorStore } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

/**
 * The image size the page loads. A size can be gone since the author chose it,
 * for example with another theme. PHP takes the full image then.
 *
 * @param chosen Name of the chosen size.
 * @return Name of a size the editor offers, or `full`.
 */
const useImageSize = ( chosen: string ) =>
	useSelect(
		( select ) =>
			select( blockEditorStore )
				.getSettings()
				.imageSizes?.some( ( { slug } ) => slug === chosen )
				? chosen
				: 'full',
		[ chosen ]
	);

export default useImageSize;
