/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { PAGINATION_TYPE, PAGINATION_POSITION_TYPE } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import SelectControls from '@Components/select-controls';
import { canHaveNames, NAMES } from '../../names';
import { isVertical } from '../../vertical';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel that sets the type and the place of the pagination.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const PaginationPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const { paginationType, dynamicBullets, paginationPositionType } =
		attributes;
	const hasNames = paginationType === NAMES && canHaveNames( attributes );
	// A slider that shows several slides at once has no list of names.
	const types =
		paginationType === NAMES || canHaveNames( attributes )
			? [
					...PAGINATION_TYPE,
					{ label: __( 'Names', 'gslider-blocks' ), value: NAMES },
			  ]
			: PAGINATION_TYPE;

	return (
		<PanelBody
			title={ __( 'Pagination', 'gslider-blocks' ) }
			opened={ openPanels.general === 'pagination' }
			onToggle={ () => togglePanel( 'general', 'pagination' ) }
		>
			{ ! hasNames && (
				<SwitcherControl
					label={ __( 'Position', 'gslider-blocks' ) }
					options={ PAGINATION_POSITION_TYPE }
					value={ paginationPositionType }
					onChange={ ( value ) =>
						setAttributes( { paginationPositionType: value } )
					}
				/>
			) }

			<SelectControls
				label={ __( 'Type', 'gslider-blocks' ) }
				options={ types }
				value={ paginationType }
				onChange={ ( value ) =>
					setAttributes( { paginationType: value } )
				}
			/>

			{ paginationType === 'bullets' && ! isVertical( attributes ) && (
				<ToggleControl
					label={ __( 'Dynamic Bullets', 'gslider-blocks' ) }
					checked={ dynamicBullets }
					onChange={ ( value ) =>
						setAttributes( { dynamicBullets: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default PaginationPanel;
