/**
 * Finds the plugin's source files, which are JavaScript or TypeScript.
 */
import fs from 'fs';

const EXTENSIONS = [ '.ts', '.tsx', '.js' ];

/**
 * @param {string} name File name.
 * @return {boolean} Whether it is a source file.
 */
export const isSourceFile = ( name ) =>
	EXTENSIONS.some( ( extension ) => name.endsWith( extension ) );

/**
 * @param {string} file Path of a source file without its extension.
 * @return {string|undefined} The path with its extension, if the file exists.
 */
export const findSource = ( file ) =>
	EXTENSIONS.map( ( extension ) => file + extension ).find( ( candidate ) =>
		fs.existsSync( candidate )
	);
