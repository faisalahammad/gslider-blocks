/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import InputControls from '@Components/input-control';
import SwitcherControl from '@Components/switcher-control';
import savedText from '@Carousel/savedText';
import { storedText } from '../../typedText';
import { compareTypeOf, usesFeature } from '../../compareTypes/features';
import type { PanelProps } from '../../types';

/**
 * General tab: the text of the labels, and when and where they show.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const LabelsPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const {
		compareType,
		showLabels,
		beforeLabel,
		middleLabel,
		afterLabel,
		labelVisibility,
		labelPosition,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Labels', 'gslider-blocks' ) }
			opened={ openPanel === 'labels' }
			onToggle={ () => onTogglePanel( 'labels' ) }
		>
			<ToggleControl
				label={ __( 'Show Labels', 'gslider-blocks' ) }
				checked={ showLabels !== false }
				onChange={ ( value ) => setAttributes( { showLabels: value } ) }
			/>
			{ showLabels !== false && (
				<>
					<InputControls
						label={ __( 'Before Label', 'gslider-blocks' ) }
						value={ savedText( beforeLabel ) }
						onChangeValue={ ( value?: string ) =>
							setAttributes( {
								beforeLabel: storedText( value ?? '' ),
							} )
						}
						helpText={ __(
							'Empty shows "Before". Screen readers hear this label too.',
							'gslider-blocks'
						) }
					/>
					{ compareTypeOf( compareType ) === 'three' && (
						<InputControls
							label={ __( 'Middle Label', 'gslider-blocks' ) }
							value={ savedText( middleLabel ) }
							onChangeValue={ ( value?: string ) =>
								setAttributes( {
									middleLabel: storedText( value ?? '' ),
								} )
							}
							helpText={ __(
								'Empty shows "During".',
								'gslider-blocks'
							) }
						/>
					) }
					<InputControls
						label={ __( 'After Label', 'gslider-blocks' ) }
						value={ savedText( afterLabel ) }
						onChangeValue={ ( value?: string ) =>
							setAttributes( {
								afterLabel: storedText( value ?? '' ),
							} )
						}
						helpText={ __(
							'Empty shows "After".',
							'gslider-blocks'
						) }
					/>
					{ usesFeature( compareType, 'labelPlace' ) && (
						<>
							<SwitcherControl
								label={ __( 'Visibility', 'gslider-blocks' ) }
								options={ [
									{
										label: __( 'Always', 'gslider-blocks' ),
										value: 'always',
									},
									{
										label: __(
											'On hover',
											'gslider-blocks'
										),
										value: 'hover',
									},
								] }
								value={
									labelVisibility === 'hover'
										? 'hover'
										: 'always'
								}
								onChange={ ( value: string ) =>
									setAttributes( { labelVisibility: value } )
								}
								help={
									labelVisibility === 'hover'
										? __(
												'On touch screens the labels always show.',
												'gslider-blocks'
										  )
										: ''
								}
							/>
							<SwitcherControl
								label={ __( 'Position', 'gslider-blocks' ) }
								options={ [
									{
										label: __( 'Start', 'gslider-blocks' ),
										value: 'start',
									},
									{
										label: __( 'Center', 'gslider-blocks' ),
										value: 'center',
									},
									{
										label: __( 'End', 'gslider-blocks' ),
										value: 'end',
									},
								] }
								value={
									[ 'start', 'center' ].includes(
										labelPosition
									)
										? labelPosition
										: 'end'
								}
								onChange={ ( value: string ) =>
									setAttributes( { labelPosition: value } )
								}
							/>
						</>
					) }
				</>
			) }
		</PanelBody>
	);
};

export default LabelsPanel;
