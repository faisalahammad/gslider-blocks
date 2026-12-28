/**
 * Attribute sets for the tests that freeze the CSS a block generates, made from
 * the attribute definitions of the block.
 */

export const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * One value for each device.
 *
 * @param {Function} valueOf Gets the device.
 * @return {Object} Values by device.
 */
export const perDevice = ( valueOf ) =>
	Object.fromEntries(
		DEVICES.map( ( device ) => [ device, valueOf( device ) ] )
	);

/**
 * A switch that is on for some devices.
 *
 * @param {...string} devices Devices it is on for.
 * @return {Object} Switch by device.
 */
export const onDevices = ( ...devices ) =>
	perDevice( ( device ) => devices.includes( device ) );

const hasDevices = ( { type, default: value } ) =>
	type === 'object' && DEVICES.every( ( device ) => device in value );

const isSwitch = ( definition ) =>
	hasDevices( definition ) && typeof definition.default.Desktop === 'boolean';

/**
 * The attribute sets of a block.
 *
 * In the set `shown` each text names its attribute, and its device as `d-`, `t-`
 * or `m-`. So a rule that reads another attribute, or the tablet value in the
 * mobile part, gives another text. An attribute with a closed list of values, or
 * one the style code calculates with, needs a value in `fixed`.
 *
 * @param {Object} definitions Attribute definitions of the block.
 * @param {string} blockId     Block ID of every set.
 * @param {Object} fixed       Values of the set `shown` that are not a name.
 * @return {Object} The sets, and functions that change a part of `shown`.
 */
export const attributeSets = ( definitions, blockId, fixed ) => {
	const entries = Object.entries( definitions );
	const setOf = ( valueOf ) => ( {
		...Object.fromEntries(
			entries.map( ( [ name, definition ] ) => [
				name,
				valueOf( name, definition ),
			] )
		),
		blockId,
	} );

	const shown = {
		...setOf( ( name, definition ) => {
			if ( definition.type === 'string' ) {
				return `s-${ name }`;
			}
			if ( definition.type === 'boolean' ) {
				return true;
			}
			if ( isSwitch( definition ) ) {
				return onDevices( ...DEVICES );
			}
			return hasDevices( definition )
				? perDevice(
						( device ) => `${ device[ 0 ].toLowerCase() }-${ name }`
				  )
				: definition.default;
		} ),
		// The style code multiplies these by 100, so a name would print NaN.
		globalNormalBackgroundImagePosition: {
			Desktop: { x: 0.11, y: 0.12 },
			Tablet: { x: 0.21, y: 0.22 },
			Mobile: { x: 0.31, y: 0.32 },
		},
		globalHoverBackgroundImagePosition: {
			Desktop: { x: 0.41, y: 0.42 },
			Tablet: { x: 0.51, y: 0.52 },
			Mobile: { x: 0.61, y: 0.62 },
		},
		...fixed,
	};

	/**
	 * The attributes with a value for each device, with other values.
	 *
	 * @param {Function} valueOf Gets the name and the definition.
	 * @return {Object} Attributes.
	 */
	const responsive = ( valueOf ) =>
		Object.fromEntries(
			entries
				.filter( ( [ , definition ] ) => hasDevices( definition ) )
				.map( ( [ name, definition ] ) => [
					name,
					valueOf( name, definition ),
				] )
		);

	return {
		defaults: setOf( ( name, definition ) => definition.default ),
		shown,

		/** Nothing is set, as after clearing every field. */
		empty: setOf( ( name, definition ) => {
			if ( definition.type === 'string' ) {
				return '';
			}
			if ( definition.type === 'boolean' ) {
				return false;
			}
			if ( ! hasDevices( definition ) ) {
				return definition.default;
			}
			return isSwitch( definition ) ? onDevices() : perDevice( () => '' );
		} ),

		/** Responsive attributes that hold no device, as a partial value can. */
		withoutDevices: responsive( () => ( {} ) ),

		/** Zero in every responsive number, which is not the same as nothing. */
		zeros: responsive( ( name, { default: value } ) =>
			value.Desktop !== '' && Number.isFinite( Number( value.Desktop ) )
				? perDevice( () => 0 )
				: value
		),

		/**
		 * Every value that belongs to a device, on one device alone. Some
		 * attributes have the device in their name.
		 *
		 * @param {string} device The device that keeps its values.
		 * @return {Object} Attributes.
		 */
		onlyOn: ( device ) => ( {
			...responsive( ( name, definition ) =>
				perDevice( ( each ) => {
					if ( each === device ) {
						return shown[ name ][ each ];
					}
					return isSwitch( definition ) ? false : '';
				} )
			),
			...Object.fromEntries(
				entries
					.filter(
						( [ name, { type } ] ) =>
							type === 'string' &&
							DEVICES.some(
								( other ) =>
									other !== device && name.includes( other )
							)
					)
					.map( ( [ name ] ) => [ name, '' ] )
			),
		} ),

		/**
		 * The values of `shown` for some attributes.
		 *
		 * @param {RegExp} pattern Matches their names.
		 * @return {Object} Attributes.
		 */
		partOfShown: ( pattern ) =>
			Object.fromEntries(
				Object.entries( shown ).filter( ( [ name ] ) =>
					pattern.test( name )
				)
			),

		/**
		 * Attributes of all backgrounds at once.
		 *
		 * @param {Object} values Values by the end of the attribute name.
		 * @return {Object} Attributes.
		 */
		everyBackground: ( values ) =>
			Object.fromEntries(
				entries.flatMap( ( [ name ] ) => {
					const [ , prefix, end ] =
						name.match( /^(.+(?:Normal|Hover))(.+)$/ ) || [];
					return end in values &&
						`${ prefix }BackgroundType` in definitions
						? [ [ name, values[ end ] ] ]
						: [];
				} )
			),
	};
};

/** What a gradient falls back to: its own text, the picked one, the color, nothing. */
export const GRADIENTS = {
	'gradient-custom': { BackgroundType: 'gradient' },
	'gradient-picked': {
		BackgroundType: 'gradient',
		CustomGradientSwitcher: false,
	},
	'gradient-custom-empty': {
		BackgroundType: 'gradient',
		CustomGradientInputValue: '',
	},
	'gradient-color': {
		BackgroundType: 'gradient',
		CustomGradientSwitcher: false,
		GradientColor: '',
	},
	'gradient-nothing': {
		BackgroundType: 'gradient',
		CustomGradientSwitcher: false,
		GradientColor: '',
		ClassicColor: '',
	},
};

/**
 * An image behind the whole block on some devices, with nothing else set.
 *
 * @param {...string} devices Devices with an image of their own.
 * @return {Object} Attributes.
 */
export const plainBackgroundImages = ( ...devices ) =>
	Object.fromEntries(
		[ 'globalNormal', 'globalHover' ].flatMap( ( prefix ) => [
			[ `${ prefix }ClassicColor`, `s-${ prefix }ClassicColor` ],
			[
				`${ prefix }BackgroundImageUrl`,
				perDevice( ( device ) =>
					devices.includes( device )
						? `https://example.com/${ prefix }-${ device }.jpg`
						: ''
				),
			],
			// Without one of its own the image is in the middle.
			[
				`${ prefix }BackgroundImagePosition`,
				perDevice( () => undefined ),
			],
			...[ 'Attachment', 'Repeat', 'Size' ].map( ( end ) => [
				`${ prefix }BackgroundImage${ end }`,
				perDevice( () => '' ),
			] ),
		] )
	);
