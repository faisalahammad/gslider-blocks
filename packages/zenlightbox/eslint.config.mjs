/**
 * Lint of the package. In src/ it fails on what DESIGN.md lists under
 * "Forbidden code"; scripts/check-build.mjs searches the built files for the
 * same names. A comment in src/ cannot switch a rule off.
 */
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import ts from 'typescript-eslint';
import { ADDRESS, NAMES, PLUGIN_NAME, WORDS } from './scripts/check-build.mjs';

/**
 * Selects names and texts. A selector cannot hold a slash.
 *
 * @param {string} names Regular expression for a name, or empty.
 * @param {string} texts Regular expression for a text.
 * @param {string} flags Its flags.
 */
const selects = ( names, texts, flags = '' ) =>
	[
		names &&
			`:matches(Identifier, PrivateIdentifier)[name=/${ names }/${ flags }]`,
		`Literal[value=/${ texts }/${ flags }]`,
		`TemplateElement[value.cooked=/${ texts }/${ flags }]`,
	]
		.filter( Boolean )
		.join( ', ' )
		.replaceAll( '\\/', '\\x2F' );

/** An argument that is the given text, plain or as a template. */
const argument = ( /** @type {string} */ text ) =>
	`:matches(Literal[value=/${ text }/i], TemplateLiteral[quasis.0.value.cooked=/${ text }/i])`;

const method = ( /** @type {string} */ name ) =>
	`:matches(CallExpression[callee.name=/${ name }/], CallExpression[callee.property.name=/${ name }/], CallExpression[callee.property.value=/${ name }/])`;

const PACKAGE_IMPORT = {
	regex: '^(swiper|@wordpress|@[A-Z]\\w*)(/|$)',
	caseSensitive: true,
	message: 'The library imports only its own files.',
};

/**
 * The rule for imports, for one part of src/. It replaces the one before it, so
 * the packages are named each time.
 *
 * @param {string} regex   Paths that this part cannot import.
 * @param {string} message
 * @return {import('eslint').Linter.RulesRecord} The rule.
 */
const noImport = ( regex, message ) => ( {
	'no-restricted-imports': [
		'error',
		{ patterns: [ PACKAGE_IMPORT, { regex, message } ] },
	],
} );

const LOCATION =
	':matches([name="location"], MemberExpression[property.name="location"])';

const forms = [
	...Object.entries( NAMES ).map( ( [ group, names ] ) => ( {
		selector: selects(
			`^(${ names.join( '|' ) })$`,
			`^(${ names.join( '|' ) })$`
		),
		message: `${ group }: this name is forbidden.`,
	} ) ),
	...Object.entries( WORDS ).map( ( [ group, words ] ) => ( {
		selector: `${ selects(
			'',
			`^(${ words.join( '|' ) })$`
		) }, Property > Identifier.key[name=/^(${ words.join( '|' ) })$/]`,
		message: `${ group }: this name is forbidden.`,
	} ) ),
	{
		selector: selects( '', '^srcdoc$', 'i' ),
		message: 'Markup from strings: srcdoc is forbidden.',
	},
	{
		selector: selects( '', 'javascript:\\S|^\\s*javascript:', 'i' ),
		message: 'Code from strings: javascript: is forbidden.',
	},
	{
		selector:
			':matches(CallExpression, NewExpression)[callee.property.name="constructor"][arguments.0.type=/^(Literal|TemplateLiteral|BinaryExpression)$/]',
		message: 'Code from strings: this makes a function from a text.',
	},
	{
		selector: `${ method(
			'^set(Timeout|Interval)$'
		) }[arguments.0.type=/^(Literal|TemplateLiteral|BinaryExpression)$/]`,
		message: 'Code from strings: give a timer a function.',
	},
	{
		selector: `${ method(
			'^((set|toggle)Attribute|createAttribute)$'
		) } > ${ argument( '^on' ) }:first-child, ${ method(
			'^(set|create)AttributeNS$'
		) } > ${ argument( '^on' ) }:nth-child(2)`,
		message: 'Code from strings: add a listener instead of an attribute.',
	},
	{
		// Reading and removing the attribute is allowed.
		selector: `:not(CallExpression[callee.property.name=/^(has|get|remove)Attribute$/]) > ${ argument(
			'^(\\w+:)?style$'
		) }, ${ method( '^createElement(NS)?$' ) } > ${ argument(
			'^(\\w+:)?link$'
		) }`,
		message:
			'Styles from script: no style element, link element or style attribute.',
	},
	{
		selector:
			'AssignmentExpression > MemberExpression.left[property.name="style"], AssignmentExpression > MemberExpression.left[property.value="style"]',
		message: 'Styles from script: this writes the style attribute.',
	},
	{
		selector: selects( '', '^(\\w+:)?script$', 'i' ),
		message: 'Scripts from script: no script element.',
	},
	{
		selector: 'ImportExpression, MetaProperty[meta.name="import"]',
		message: 'Scripts from script: no import() and no import.meta.',
	},
	{
		// The search of the built files cannot tell it from a real import().
		selector: 'TSImportType',
		message: 'Write "import type" at the top of the file.',
	},
	{
		selector: `${ method( '^addEventListener$' ) } > ${ argument(
			'^message(error)?$'
		) }`,
		message: 'Messages and history: no message listener.',
	},
	{
		selector: `MemberExpression[property.name="hash"] > ${ LOCATION }.object, MemberExpression[property.value="hash"] > ${ LOCATION }.object, VariableDeclarator[init.property.name="location"] Property[key.name="hash"], VariableDeclarator[id.type="Identifier"] > ${ LOCATION }.init, AssignmentExpression > ${ LOCATION }.right`,
		message:
			'Messages and history: no location.hash, and no second name for location.',
	},
	{
		selector:
			'MemberExpression[computed=true] > BinaryExpression.property[operator="+"] > Literal[value=/\\D/]',
		message: 'Write the name of a member in one piece.',
	},
	{
		selector: selects( PLUGIN_NAME.source, PLUGIN_NAME.source, 'i' ),
		message: 'Names: the library does not name the plugin or its parts.',
	},
	{
		selector: selects( '', `${ ADDRESS.source }|^\\/\\/[\\w[]`, 'i' ),
		message:
			'Addresses: only the two player origins and the SVG namespace.',
	},
	{
		selector:
			'BinaryExpression[operator="+"] > Literal[value="//"], TemplateLiteral[quasis.0.value.cooked="//"][expressions.0]',
		message: 'Addresses: no address without its scheme.',
	},
];

export default defineConfig(
	// The report of a failed browser run contains scripts.
	globalIgnores( [ 'tests/browser/artifacts/' ] ),
	js.configs.recommended,
	ts.configs.recommended,
	{
		// The type check finds an unknown name here.
		files: [ 'scripts/**' ],
		rules: {
			'no-undef': 'off',
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ ignoreRestSiblings: true },
			],
		},
	},
	{
		files: [ 'demo/**' ],
		languageOptions: {
			globals: { document: 'readonly', window: 'readonly' },
		},
	},
	{
		files: [ 'src/**' ],
		linterOptions: { noInlineConfig: true },
		rules: {
			'no-eval': 'error',
			'no-implied-eval': 'error',
			'no-new-func': 'error',
			'no-script-url': 'error',
			'no-restricted-globals': [
				'error',
				...Object.values( WORDS ).flat(),
				'Function',
			],
			'no-restricted-properties': [
				'error',
				...[ ...Object.values( WORDS ).flat(), 'Function' ].map(
					( property ) => ( { property } )
				),
				{ object: 'location', property: 'hash' },
			],
			'no-restricted-imports': [
				'error',
				{ patterns: [ PACKAGE_IMPORT ] },
			],
			'no-restricted-syntax': [ 'error', ...forms ],
		},
	},
	{
		// A page ships the modules it names. Only the classic script has all.
		files: [ 'src/**' ],
		ignores: [ 'src/modules/**', 'src/global.ts' ],
		rules: noImport(
			'(^|/)modules(/|$)',
			'Only src/global.ts imports from src/modules/.'
		),
	},
	{
		files: [ 'src/modules/**' ],
		ignores: [ 'src/modules/index.ts' ],
		rules: noImport(
			'^\\./|/modules(/|$)|/engines/(?!engine(\\.|$))',
			'A module imports no other module and no engine.'
		),
	}
);
