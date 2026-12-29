const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const fs = require( 'fs' );
const path = require( 'path' );

const STYLES = 'src/blocks/image-slider/styles/';

/**
 * The stylesheets of the Image Slider that only some sliders load, see
 * SliderStyles.php: the large features, and one for each preset.
 *
 * @return {Object} Entries by the name of their output file.
 */
const imageSliderStyles = () =>
	Object.fromEntries(
		fs
			.readdirSync( path.resolve( __dirname, STYLES ) )
			.filter( ( file ) =>
				/^(features|_preset-[a-z-]+)\.scss$/.test( file )
			)
			.map( ( file ) => [
				`blocks/image-slider/${ file.replace( /^_|\.scss$/g, '' ) }`,
				path.resolve( __dirname, STYLES, file ),
			] )
	);

/** Removes the empty script that webpack makes for an entry without one. */
class RemoveScriptsOfStyles {
	apply( compiler ) {
		const { Compilation } = compiler.webpack;
		compiler.hooks.compilation.tap( 'RemoveScriptsOfStyles', ( made ) =>
			made.hooks.processAssets.tap(
				{
					name: 'RemoveScriptsOfStyles',
					stage: Compilation.PROCESS_ASSETS_STAGE_REPORT,
				},
				() => {
					for ( const name of Object.keys( imageSliderStyles() ) ) {
						made.deleteAsset( `${ name }.js` );
						made.deleteAsset( `${ name }.asset.php` );
					}
				}
			)
		);
	}
}

module.exports = {
	...defaultConfig,
	entry: () => ( {
		...defaultConfig.entry(),
		...imageSliderStyles(),
		// No block.json names it: CarouselAssets.php loads it for one layout.
		'blocks/before-after/carousel': path.resolve(
			__dirname,
			'src/blocks/before-after/carousel.ts'
		),
	} ),
	plugins: [ ...defaultConfig.plugins, new RemoveScriptsOfStyles() ],
	resolve: {
		...defaultConfig.resolve,
		alias: {
			...defaultConfig.resolve.alias,
			'@Controls': path.resolve(
				__dirname,
				'blocks-config/gslider-controls/'
			),
			'@Components': path.resolve( __dirname, 'src/components/' ),
			'@Utils': path.resolve( __dirname, 'src/utils/' ),
			'@Constants': path.resolve( __dirname, 'src/constants/' ),
			'@Blocks': path.resolve( __dirname, 'src/blocks/' ),
			'@Store': path.resolve( __dirname, 'src/store/' ),
			'@Carousel': path.resolve( __dirname, 'src/carousel/' ),
			'@Attributes': path.resolve(
				__dirname,
				'blocks-config/blocks-attributes/'
			),
		},
	},
};
