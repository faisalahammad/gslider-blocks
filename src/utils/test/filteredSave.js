/**
 * WordPress dependencies
 */
import { Fragment, RawHTML, renderToString } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { withNoopener, withoutAttributes } from '../filteredSave';

/**
 * What the copy of a save() prints.
 *
 * @param {*}        output What save() returns.
 * @param {string[]} names  Attributes to leave out.
 * @return {string} HTML.
 */
const printed = ( output, names = [ 'tabIndex' ] ) =>
	renderToString(
		withoutAttributes( [ { save: () => output } ], [ names ] )[ 0 ].save()
	);

describe( 'withoutAttributes', () => {
	it( 'takes a prop off nested elements, fragments and arrays', () => {
		expect(
			printed(
				<div tabIndex="0">
					<>
						<i tabIndex="0">a</i>
					</>
					{ [ 1, 2 ].map( ( n ) => (
						<Fragment key={ n }>
							<b tabIndex="0">{ n }</b>
						</Fragment>
					) ) }
				</div>
			)
		).toBe( '<div><i>a</i><b>1</b><b>2</b></div>' );
	} );

	it( 'keeps other props, text and empty children', () => {
		expect(
			printed(
				<div
					className="x"
					role="button"
					tabIndex="0"
					aria-live="polite"
				>
					text { 0 } { null } { false }
					<img src="a.jpg" alt="" tabIndex="0" />
				</div>
			)
		).toBe(
			'<div class="x" role="button" aria-live="polite">text 0  <img src="a.jpg" alt=""/></div>'
		);
		expect( printed( null ) ).toBe( '' );
	} );

	it( 'takes several props off', () => {
		expect(
			printed( <p tabIndex="0" aria-live="polite" id="a" />, [
				'tabIndex',
				'aria-live',
			] )
		).toBe( '<p id="a"></p>' );
	} );

	it( 'leaves a component as it is', () => {
		const Arrow = () => <i tabIndex="0" />;
		expect(
			printed(
				<div tabIndex="0">
					<Arrow />
					<RawHTML>{ '<u tabindex="0"></u>' }</RawHTML>
				</div>
			)
		).toBe( '<div><i tabindex="0"></i><u tabindex="0"></u></div>' );
	} );

	it( 'does not change what save() returned', () => {
		const output = (
			<div tabIndex="0">
				<i tabIndex="0" />
			</div>
		);
		const before = renderToString( output );
		printed( output );
		expect( renderToString( output ) ).toBe( before );
	} );

	it( 'copies each version once per list, with all it has', () => {
		const migrate = () => {};
		const save = ( { attributes } ) => (
			<i tabIndex="0" aria-live="off">
				{ attributes.text }
			</i>
		);
		const versions = [
			{ save, migrate, supports: { html: false } },
			{ save, attributes: {} },
		];
		const copies = withoutAttributes( versions, [
			[ 'tabIndex' ],
			[ 'tabIndex', 'aria-live' ],
		] );

		expect( copies ).toHaveLength( 4 );
		expect( copies[ 0 ] ).toMatchObject( {
			migrate,
			supports: { html: false },
		} );
		expect( copies[ 3 ] ).toHaveProperty( 'attributes' );
		expect(
			copies.map( ( copy ) =>
				renderToString( copy.save( { attributes: { text: 'a' } } ) )
			)
		).toEqual( [
			'<i aria-live="off">a</i>',
			'<i aria-live="off">a</i>',
			'<i>a</i>',
			'<i>a</i>',
		] );
		expect( versions[ 0 ].save ).toBe( save );
	} );

	it( 'makes no copy for an empty list', () => {
		expect( withoutAttributes( [ { save: () => null } ], [ [] ] ) ).toEqual(
			[]
		);
		expect( withoutAttributes( [ { save: () => null } ], [] ) ).toEqual(
			[]
		);
	} );
} );

describe( 'withNoopener', () => {
	const print = ( output ) =>
		renderToString(
			withNoopener( [ { save: () => output } ] )[ 0 ].save()
		);

	it.each( [
		[ 'nofollow', 'nofollow noopener' ],
		[ '', 'noopener' ],
		[ undefined, 'noopener' ],
		[ 'noopener noreferrer', 'noopener noreferrer' ],
		[ '  nofollow  sponsored nofollow ', 'nofollow sponsored noopener' ],
	] )( 'prints the rel "%s" as "%s"', ( rel, stored ) => {
		expect(
			print(
				<p>
					<a href="/a" target="_self" rel={ rel }>
						a
					</a>
				</p>
			)
		).toContain( `rel="${ stored }"` );
	} );

	it( 'changes only links with a target', () => {
		const output = (
			<div target="_blank" rel="nofollow">
				<a href="/a" rel="nofollow">
					a
				</a>
			</div>
		);
		expect( print( output ) ).toBe( renderToString( output ) );
	} );

	it( 'keeps the rest of each version', () => {
		const migrate = () => {};
		expect(
			withNoopener( [ { save: () => null, migrate } ] )[ 0 ].migrate
		).toBe( migrate );
	} );
} );
