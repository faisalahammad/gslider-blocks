const defaultConfig = require( '@wordpress/scripts/config/jest-unit.config' );
const defaultPreset = require( '@wordpress/jest-preset-default/jest-preset' );

module.exports = {
	...defaultConfig,
	transform: {
		'\\.m?[jt]sx?$': require.resolve(
			'@wordpress/scripts/config/babel-transform'
		),
	},
	// These packages ship modules only, which Jest cannot load as they are.
	transformIgnorePatterns: [
		'/node_modules/(?!(.*/)?(uuid|marked|@wordpress/theme|parsel-js)/)',
	],
	moduleNameMapper: {
		// A mapper in this file replaces the one of the preset.
		...defaultPreset.moduleNameMapper,
		// The aliases of webpack.config.js whose folder exists.
		'^@Components/(.*)$': '<rootDir>/src/components/$1',
		'^@Utils/(.*)$': '<rootDir>/src/utils/$1',
		'^@Constants$': '<rootDir>/src/constants',
		'^@Constants/(.*)$': '<rootDir>/src/constants/$1',
		'^@Blocks/(.*)$': '<rootDir>/src/blocks/$1',
		'^@Store$': '<rootDir>/src/store',
		'^@Store/(.*)$': '<rootDir>/src/store/$1',
		'^@Carousel/(.*)$': '<rootDir>/src/carousel/$1',
	},
};
