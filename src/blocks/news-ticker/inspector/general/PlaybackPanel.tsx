/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import type { PanelProps } from '../../types';

const STYLE_OPTIONS = [
	{ label: __( 'Step', 'gslider-blocks' ), value: 'step' },
	{ label: __( 'Marquee', 'gslider-blocks' ), value: 'marquee' },
	{ label: __( 'Vertical', 'gslider-blocks' ), value: 'vertical' },
	{ label: __( 'Typewriter', 'gslider-blocks' ), value: 'typewriter' },
];

const STYLE_HELP: Record< string, string > = {
	step: __( 'One headline at a time, sliding or fading.', 'gslider-blocks' ),
	marquee: __(
		'All headlines run as one continuous line. Hovering, keyboard focus and the play/pause button stop it.',
		'gslider-blocks'
	),
	vertical: __( 'One headline at a time, rolling up.', 'gslider-blocks' ),
	typewriter: __(
		'Each headline is typed out, held, then replaced by the next. Screen readers get the whole headline.',
		'gslider-blocks'
	),
};

const EFFECT_OPTIONS = [
	{ label: __( 'Slide', 'gslider-blocks' ), value: 'slide' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
];

const PLAY_PAUSE_HELP = __(
	'Lets visitors stop the ticker with the keyboard, mouse or touch. Keep it on: headlines that change on their own need a way to pause them.',
	'gslider-blocks'
);

/**
 * General tab: how the headlines change and what a visitor can control.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const PlaybackPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const {
		tickerEffect,
		autoplay,
		autoplayDelay,
		speed,
		pauseOnHover,
		showPlayPause,
		showNavigation,
		allowTouchMove,
		tickerStyle,
		marqueeSpeed,
		typeSpeed,
	} = attributes;
	const style = [ 'marquee', 'vertical', 'typewriter' ].includes(
		tickerStyle
	)
		? tickerStyle
		: 'step';
	const isMarquee = style === 'marquee';
	const isTypewriter = style === 'typewriter';
	// The marquee and the typewriter always move.
	const moves = isMarquee || isTypewriter || autoplay !== false;

	return (
		<PanelBody
			title={ __( 'Playback', 'gslider-blocks' ) }
			opened={ openPanel === 'playback' }
			onToggle={ () => onTogglePanel( 'playback' ) }
		>
			<SwitcherControl
				label={ __( 'Ticker Style', 'gslider-blocks' ) }
				options={ STYLE_OPTIONS }
				value={ style }
				onChange={ ( value ) =>
					setAttributes( { tickerStyle: value } )
				}
				help={ STYLE_HELP[ style ] }
			/>
			{ style === 'step' && (
				<SwitcherControl
					label={ __( 'Transition Effect', 'gslider-blocks' ) }
					options={ EFFECT_OPTIONS }
					value={ tickerEffect || 'slide' }
					onChange={ ( value ) =>
						setAttributes( { tickerEffect: value } )
					}
				/>
			) }
			{ isMarquee ? (
				<ResponsiveRangeControl
					min={ 10 }
					max={ 400 }
					step={ 5 }
					label={ __(
						'Speed (pixels per second)',
						'gslider-blocks'
					) }
					rangeValue={ marqueeSpeed }
					onChangeValue={ ( value ) =>
						setAttributes( { marqueeSpeed: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '60' }
					isRangeUnit={ false }
				/>
			) : null }
			{ isTypewriter && (
				<ResponsiveRangeControl
					min={ 10 }
					max={ 300 }
					step={ 5 }
					label={ __(
						'Typing Speed (ms per letter)',
						'gslider-blocks'
					) }
					rangeValue={ typeSpeed }
					onChangeValue={ ( value ) =>
						setAttributes( { typeSpeed: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '50' }
					isRangeUnit={ false }
				/>
			) }
			{ ! isMarquee && ! isTypewriter && (
				<ToggleControl
					label={ __( 'Autoplay', 'gslider-blocks' ) }
					checked={ autoplay !== false }
					onChange={ ( value ) =>
						setAttributes( { autoplay: value } )
					}
				/>
			) }
			{ ! isMarquee && moves && (
				<ResponsiveRangeControl
					min={ 1000 }
					max={ 30000 }
					step={ 500 }
					label={ __( 'Delay (ms)', 'gslider-blocks' ) }
					rangeValue={ autoplayDelay }
					onChangeValue={ ( value ) =>
						setAttributes( { autoplayDelay: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '4000' }
					isRangeUnit={ false }
				/>
			) }
			{ moves && (
				<>
					<ToggleControl
						label={ __( 'Pause on Hover', 'gslider-blocks' ) }
						checked={ pauseOnHover !== false }
						onChange={ ( value ) =>
							setAttributes( { pauseOnHover: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Play/Pause Button', 'gslider-blocks' ) }
						help={ PLAY_PAUSE_HELP }
						checked={ showPlayPause !== false }
						onChange={ ( value ) =>
							setAttributes( { showPlayPause: value } )
						}
					/>
				</>
			) }
			{ ! isMarquee && ! isTypewriter && (
				<ResponsiveRangeControl
					min={ 0 }
					max={ 5000 }
					step={ 50 }
					label={ __( 'Transition Speed (ms)', 'gslider-blocks' ) }
					rangeValue={ speed }
					onChangeValue={ ( value ) =>
						setAttributes( { speed: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '600' }
					isRangeUnit={ false }
				/>
			) }
			{ ! isMarquee && (
				<ToggleControl
					label={ __(
						'Previous and Next Buttons',
						'gslider-blocks'
					) }
					checked={ showNavigation !== false }
					onChange={ ( value ) =>
						setAttributes( { showNavigation: value } )
					}
				/>
			) }
			{ ! isMarquee && ! isTypewriter && (
				<ToggleControl
					label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
					checked={ allowTouchMove !== false }
					onChange={ ( value ) =>
						setAttributes( { allowTouchMove: value } )
					}
				/>
			) }
		</PanelBody>
	);
};

export default PlaybackPanel;
