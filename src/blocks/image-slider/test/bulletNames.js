/**
 * The names of the bullets when a step moves more than one slide.
 */

/**
 * Internal dependencies
 */
import nameBullets from '../bulletNames';
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';

const MESSAGE = 'Go to slide {{index}}';

const swiperWith = ( params, snapGrid ) => {
	const bullets = snapGrid.map( ( position, index ) => {
		const bullet = document.createElement( 'span' );
		bullet.setAttribute( 'aria-label', `Go to slide ${ index + 1 }` );
		return bullet;
	} );
	const handlers = {};
	return {
		params: { a11y: { paginationBulletMessage: MESSAGE }, ...params },
		// Seven slides, 100 pixels each.
		slidesGrid: [ 0, 100, 200, 300, 400, 500, 600 ],
		snapGrid,
		pagination: { bullets },
		on: ( name, handler ) => ( handlers[ name ] = handler ),
		emit: ( name ) => handlers[ name ](),
	};
};

const namesOf = ( { pagination } ) =>
	pagination.bullets.map( ( bullet ) => bullet.getAttribute( 'aria-label' ) );

describe( 'nameBullets', () => {
	it( 'names the first slide of each step', () => {
		// Two in view: the last step ends at the last slide.
		const swiper = swiperWith(
			{ slidesPerGroup: 2 },
			[ 0, 200, 400, 500 ]
		);
		nameBullets( swiper );
		expect( namesOf( swiper ) ).toEqual( [
			'Go to slide 1',
			'Go to slide 3',
			'Go to slide 5',
			'Go to slide 6',
		] );
	} );

	it( 'names the first whole slide with a part of a slide in view', () => {
		const swiper = swiperWith(
			{ slidesPerGroup: 2 },
			[ 0, 200, 400, 450 ]
		);
		nameBullets( swiper );
		expect( namesOf( swiper )[ 3 ] ).toBe( 'Go to slide 6' );
	} );

	it( 'counts the steps in a loop, where the positions change', () => {
		const swiper = swiperWith(
			{ slidesPerGroup: 2, loop: true },
			[ 200, 400, 600 ]
		);
		nameBullets( swiper );
		expect( namesOf( swiper ) ).toEqual( [
			'Go to slide 1',
			'Go to slide 3',
			'Go to slide 5',
		] );
	} );

	it( 'names them again when Swiper has done so', () => {
		const swiper = swiperWith( { slidesPerGroup: 2 }, [ 0, 200 ] );
		nameBullets( swiper );
		swiper.pagination.bullets[ 1 ].setAttribute(
			'aria-label',
			'Go to slide 2'
		);
		swiper.emit( 'paginationUpdate' );
		expect( namesOf( swiper )[ 1 ] ).toBe( 'Go to slide 3' );
	} );

	it( 'names them again when another width moves the steps', () => {
		// Eight slides: two in view, then three. Both have four steps.
		const swiper = swiperWith(
			{ slidesPerGroup: 2 },
			[ 0, 200, 400, 600 ]
		);
		swiper.slidesGrid.push( 700 );
		nameBullets( swiper );
		expect( namesOf( swiper )[ 3 ] ).toBe( 'Go to slide 7' );
		swiper.snapGrid = [ 0, 200, 400, 500 ];
		swiper.emit( 'slidesUpdated' );
		expect( namesOf( swiper )[ 3 ] ).toBe( 'Go to slide 6' );

		swiper.params.slidesPerGroup = 1;
		swiper.emit( 'slidesUpdated' );
		expect( namesOf( swiper )[ 3 ] ).toBe( 'Go to slide 4' );
	} );

	it( 'leaves the names alone with one slide per step', () => {
		const swiper = swiperWith( { slidesPerGroup: 1 }, [ 100, 300 ] );
		nameBullets( swiper );
		expect( namesOf( swiper ) ).toEqual( [
			'Go to slide 1',
			'Go to slide 2',
		] );
	} );

	it( 'names the first slide of a column with rows', () => {
		const swiper = swiperWith( { grid: { rows: 2 } }, [ 0, 100, 200 ] );
		nameBullets( swiper );
		expect( namesOf( swiper ) ).toEqual( [
			'Go to slide 1',
			'Go to slide 3',
			'Go to slide 5',
		] );
	} );

	it( 'does nothing without bullets', () => {
		const swiper = swiperWith( { slidesPerGroup: 2 }, [] );
		delete swiper.pagination;
		expect( () => nameBullets( swiper ) ).not.toThrow();
	} );

	it( 'names the bullets of an older Swiper', () => {
		const swiper = swiperWith( { slidesPerGroup: 2 }, [ 0, 200 ] );
		const { bullets } = swiper.pagination;
		swiper.pagination.bullets = olderSwiperList( bullets );
		nameBullets( swiper );
		expect( bullets[ 1 ].getAttribute( 'aria-label' ) ).toBe(
			'Go to slide 3'
		);
	} );
} );
