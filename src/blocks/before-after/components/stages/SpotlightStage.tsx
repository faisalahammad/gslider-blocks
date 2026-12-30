import { __ } from '@wordpress/i18n';
import { controlName } from '../../caseName';
import type { StageProps } from './types';

/**
 * The type Spotlight: a round lens shows the after image. The two range inputs
 * in it move it by key, the button under the picture shows the whole image.
 *
 * @param props           Component properties.
 * @param props.images    Both images.
 * @param props.watermark The mark over both images.
 * @param props.caseName  Name of the case, one of several.
 * @return The frame and the button.
 */
const SpotlightStage = ( { images, watermark, caseName }: StageProps ) => (
	<>
		<div className="gslider-before-after-frame swiper-no-swiping">
			{ images }
			{ watermark }
			<div className="gslider-before-after-lens">
				<input
					type="range"
					className="gslider-before-after-lens-range is-x"
					dir="ltr"
					min="0"
					max="100"
					step="1"
					autoComplete="off"
					// Not `value`: the script moves the inputs, React does not.
					defaultValue={ 50 }
					aria-label={ controlName(
						__( 'Lens, left to right', 'gslider-blocks' ),
						caseName
					) }
				/>
				<input
					type="range"
					className="gslider-before-after-lens-range is-y"
					dir="ltr"
					min="0"
					max="100"
					step="1"
					autoComplete="off"
					defaultValue={ 50 }
					aria-orientation="vertical"
					aria-label={ controlName(
						__( 'Lens, bottom to top', 'gslider-blocks' ),
						caseName
					) }
				/>
			</div>
		</div>
		<button
			type="button"
			className="gslider-before-after-reveal swiper-no-swiping"
			aria-pressed="false"
			aria-label={
				caseName
					? controlName(
							__( 'Show whole picture', 'gslider-blocks' ),
							caseName
					  )
					: undefined
			}
		>
			{ __( 'Show whole picture', 'gslider-blocks' ) }
		</button>
	</>
);

export default SpotlightStage;
