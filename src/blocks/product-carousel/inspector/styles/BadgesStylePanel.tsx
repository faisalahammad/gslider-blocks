/* eslint-disable import/no-unresolved */
import { __, sprintf } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { Fragment } from '@wordpress/element';
import ColorControl from '@Components/color-control';
import BADGES, { badgePrefix } from '../../attributes/badgeKeys';
import { LABELS, isOn } from '../badges';
import type { PanelProps } from '../../types';

/**
 * Style panel for the badges that are on: text and background colours.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.isOpen        Whether the panel is open.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel.
 */
const BadgesStylePanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => {
	const shown = BADGES.filter( ( { name } ) =>
		isOn( attributes[ `show${ name }` ] )
	);
	return (
		<PanelBody
			title={ __( 'Product Badges', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			{ ! shown.length && (
				<p className="components-base-control__help">
					{ __(
						'Turn a badge on in the Product Badges settings to style it.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ shown.map( ( { key, name, background } ) => {
				const prefix = badgePrefix( name );
				return (
					<Fragment key={ key }>
						<ColorControl
							label={ sprintf(
								/* translators: %s: badge name, such as "New Badge". */
								__( '%s: Text Color', 'gslider-blocks' ),
								LABELS[ key ].title
							) }
							color={ attributes[ `${ prefix }Color` ] }
							onChangeColor={ ( value ) =>
								setAttributes( {
									[ `${ prefix }Color` ]: value,
								} )
							}
							defaultColor="#ffffff"
						/>
						<ColorControl
							label={ sprintf(
								/* translators: %s: badge name, such as "New Badge". */
								__( '%s: Background Color', 'gslider-blocks' ),
								LABELS[ key ].title
							) }
							color={ attributes[ `${ prefix }BackgroundColor` ] }
							onChangeColor={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BackgroundColor` ]: value,
								} )
							}
							defaultColor={ background }
						/>
					</Fragment>
				);
			} ) }
		</PanelBody>
	);
};

export default BadgesStylePanel;
