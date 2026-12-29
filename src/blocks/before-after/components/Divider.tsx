/* eslint-disable import/no-unresolved */
import generateSvgIcon from '@Utils/generateSvgIcon';
import { hasHandleIcon } from '../handleShape';
import type { StageProps } from './stages/types';

interface DividerProps {
	attributes: StageProps[ 'attributes' ];
	/** Whether it is the second divider of three images. */
	isSecond?: boolean;
}

/**
 * The line with its handle. The control before it does the work.
 *
 * @param props            Component properties.
 * @param props.attributes Block attributes.
 * @param props.isSecond   Whether it is the second divider of three images.
 * @return The divider.
 */
const Divider = ( { attributes, isSecond }: DividerProps ) => {
	// Drawn from the icon library of the plugin. The saved markup of the icon is
	// for PHP, which cleans it: in the editor it could hold a script.
	const icon = hasHandleIcon( attributes.handleShape )
		? generateSvgIcon( attributes.handleIcon )
		: '';

	return (
		<div
			className={ `gslider-before-after-divider${
				isSecond ? ' is-second' : ''
			}` }
			aria-hidden="true"
		>
			<span className="gslider-before-after-handle">
				{ icon && (
					<span
						className="gslider-before-after-handle-icon"
						dangerouslySetInnerHTML={ { __html: icon } }
					/>
				) }
			</span>
		</div>
	);
};

export default Divider;
