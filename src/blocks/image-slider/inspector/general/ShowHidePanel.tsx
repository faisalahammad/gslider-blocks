import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import { isMarquee } from '../../marquee';
import { slideRows } from '../../rows';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel that shows or hides the parts of the slider on each device.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const ShowHidePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		showCaption,
		showNavigation,
		showPagination,
		enableimageLinks,
		enableSlideButtons,
		enableLightbox,
		showTooltip,
		showThumbnails,
		enableCursorFollower,
	} = attributes;
	const rowCount = slideRows( attributes )?.[ deviceType ] ?? 1;

	return (
		<PanelBody
			title={ __( 'Show / Hide Elements', 'gslider-blocks' ) }
			opened={ openPanels.general === 'show-hide-elements' }
			onToggle={ () => togglePanel( 'general', 'show-hide-elements' ) }
		>
			<ResponsiveToggleControl
				label={ __( 'Show Caption', 'gslider-blocks' ) }
				toggleValue={ showCaption }
				setToggleValue={ ( value ) =>
					setAttributes( { showCaption: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Show Navigation', 'gslider-blocks' ) }
				toggleValue={ showNavigation }
				setToggleValue={ ( value ) =>
					setAttributes( { showNavigation: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Show Pagination', 'gslider-blocks' ) }
				toggleValue={ showPagination }
				setToggleValue={ ( value ) =>
					setAttributes( { showPagination: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ToggleControl
				label={ __( 'Enable image Links', 'gslider-blocks' ) }
				help={ __(
					'Allow images to be clickable with custom URLs',
					'gslider-blocks'
				) }
				checked={ enableimageLinks }
				onChange={ ( value ) =>
					setAttributes( { enableimageLinks: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Enable Slide Buttons', 'gslider-blocks' ) }
				help={ __(
					'Give each slide a button with its own text and link. It is shown with the caption.',
					'gslider-blocks'
				) }
				checked={ enableSlideButtons }
				onChange={ ( value ) =>
					setAttributes( { enableSlideButtons: value } )
				}
			/>
			<ResponsiveToggleControl
				label={ __( 'Enable Lightbox', 'gslider-blocks' ) }
				toggleValue={ enableLightbox }
				setToggleValue={ ( value ) =>
					setAttributes( { enableLightbox: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ToggleControl
				label={ __( 'Enable Tooltip', 'gslider-blocks' ) }
				help={ __(
					'Show custom tooltip text when hovering over images',
					'gslider-blocks'
				) }
				checked={ showTooltip }
				onChange={ ( value ) =>
					setAttributes( { showTooltip: value } )
				}
			/>
			{ ! isMarquee( attributes ) && rowCount === 1 && (
				<ResponsiveToggleControl
					label={ __( 'Show Thumbnails', 'gslider-blocks' ) }
					toggleValue={ showThumbnails }
					setToggleValue={ ( value ) =>
						setAttributes( { showThumbnails: value } )
					}
					deviceType={ deviceType }
					setAttributes={ setAttributes }
				/>
			) }
			{ ! isMarquee( attributes ) && (
				<>
					<ResponsiveToggleControl
						label={ __( 'Cursor Follower', 'gslider-blocks' ) }
						toggleValue={ enableCursorFollower }
						setToggleValue={ ( value ) =>
							setAttributes( { enableCursorFollower: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
					{ Object.values( enableCursorFollower || {} ).some(
						Boolean
					) && (
						<p className="components-base-control__help">
							{ __(
								'Active on the frontend for site visitors.',
								'gslider-blocks'
							) }
						</p>
					) }
				</>
			) }
		</PanelBody>
	);
};

export default ShowHidePanel;
