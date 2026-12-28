/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { VERTICAL_ALIGN, HTML_TAGS } from '@Constants';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import HtmlTagControl from '@Components/html-tag-control';
import type { PanelProps } from '../../types';

/**
 * Inspector panel for slider layout height, vertical alignment, and title HTML tag.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Layout and content settings panel element.
 */
const LayoutContentPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: PanelProps ) => {
	const {
		layoutHeight,
		layoutHeightUnits,
		verticalAlign,
		postTitleHtmlTag,
		equalHeight,
		enableCardClickableLink,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Card Settings', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<ResponsiveRangeControl
				label={ __( 'Height', 'gslider-blocks' ) }
				rangeValue={ layoutHeight }
				onChangeValue={ ( value ) =>
					setAttributes( { layoutHeight: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( { layoutHeightUnits: value } )
				}
				deviceType={ deviceType }
				units={ layoutHeightUnits }
				resetFallbackValue={ {
					px: '150',
					'%': '50',
					vh: '50',
					vw: '50',
					em: '20',
					rem: '20',
				} }
			/>

			<ResponsiveAlignmentControl
				label={ __( 'Vertical Alignment', 'gslider-blocks' ) }
				options={ VERTICAL_ALIGN }
				alignmentValue={ verticalAlign }
				setAlignmentValue={ ( value ) =>
					setAttributes( { verticalAlign: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
				className="gslider-vertical-alignment"
			/>

			<HtmlTagControl
				label={ __( 'Title Tag', 'gslider-blocks' ) }
				options={ HTML_TAGS }
				value={ postTitleHtmlTag }
				onChange={ ( value ) =>
					setAttributes( { postTitleHtmlTag: value } )
				}
			/>

			<ToggleControl
				label={ __( 'Equal Height Cards', 'gslider-blocks' ) }
				checked={ !! equalHeight }
				onChange={ ( value ) =>
					setAttributes( { equalHeight: value } )
				}
				help={ __(
					'Stretch cards in each row to the same height and align Read More buttons at the bottom.',
					'gslider-blocks'
				) }
			/>

			<ToggleControl
				label={ __( 'Clickable Whole Card', 'gslider-blocks' ) }
				checked={ !! enableCardClickableLink }
				onChange={ ( value ) =>
					setAttributes( { enableCardClickableLink: value } )
				}
				help={ __(
					'Allow clicking anywhere on the card to open the post while keeping taxonomy and action links interactive.',
					'gslider-blocks'
				) }
			/>
		</PanelBody>
	);
};

export default LayoutContentPanel;
