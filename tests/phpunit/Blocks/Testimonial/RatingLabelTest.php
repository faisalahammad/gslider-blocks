<?php
/**
 * Unit tests for GSlider\Blocks\Testimonial\RatingLabel.
 *
 * Verifies that:
 * 1. RatingLabel implements Registrable and SingletonTrait, is a plugin service, and filters the Testimonial render.
 * 2. Icon ratings get one label with the rating read from the stars, including the partly filled star.
 * 3. Whole and two-decimal ratings are formatted without stray decimals.
 * 4. Image ratings get one label and empty alt text on the repeated star images.
 * 5. Each slide gets its own label, in order.
 * 6. Hidden ratings, already labelled ratings and markup without a rating are left as they are.
 * 7. Images and icons that follow the stars, such as the author photo, are never changed.
 * 8. The bundled testimonial pattern, as saved by the block, gets a label per slide.
 *
 * @package GSlider\Tests\Blocks\Testimonial
 */

if ( ! function_exists( 'number_format_i18n' ) ) {
	/**
	 * Formats a number like WordPress does for the en_US locale.
	 *
	 * @param float|int $number   Number.
	 * @param int       $decimals Decimals.
	 * @return string
	 */
	function number_format_i18n( $number, $decimals = 0 ) {
		return number_format( (float) $number, (int) $decimals );
	}
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Blocks/Testimonial/RatingLabel.php';

use GSlider\Blocks\Testimonial\RatingLabel;
use GSlider\Interfaces\Registrable;
use GSlider\Plugin;

/**
 * Test class for GSlider\Blocks\Testimonial\RatingLabel.
 */
class RatingLabelTest {

	const STAR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 49.23 48.44" class="gslider-testimonial-rating-star-svg"><path d="M1,1h2" transform="translate(-0.39 -0.78)"></path></svg>';

	/**
	 * Assert a condition is true.
	 *
	 * @param bool   $condition Condition.
	 * @param string $message   Message.
	 * @return void
	 */
	private function assert_true( bool $condition, string $message ): void {
		if ( ! $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Assert two values are identical.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message} (Expected: " . var_export( $expected, true ) . ', Got: ' . var_export( $actual, true ) . ")\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Builds the rating markup save() writes in icon mode.
	 *
	 * @param float $rating      Rating between 0 and 5.
	 * @param bool  $show_number Whether the "(4.5)" number is shown.
	 * @return string
	 */
	private function icon_rating( float $rating, bool $show_number = false ): string {
		$full     = (int) floor( $rating );
		$fraction = $rating - $full;
		$empty    = 5 - $full - ( $fraction > 0 ? 1 : 0 );
		$html     = str_repeat( '<div class="gslider-testimonial-rating-icon">' . self::STAR . '</div>', $full );
		if ( $fraction > 0 ) {
			// Same number formatting as JavaScript's `${ fraction * 100 }%`.
			$width = rtrim( rtrim( sprintf( '%.15f', $fraction * 100 ), '0' ), '.' );
			$html .= '<div class="gslider-testimonial-rating-icon gslider-testimonial-star-partial-wrap"><div class="gslider-testimonial-star-partial-container">' . self::STAR
				. '<div class="gslider-testimonial-star-partial-fill" style="width:' . $width . '%">' . self::STAR . '</div></div></div>';
		}
		$html .= str_repeat( '<div class="gslider-testimonial-rating-icon empty">' . self::STAR . '</div>', max( 0, $empty ) );
		return $this->wrap( $html, $show_number ? '(' . $rating . ')' : null );
	}

	/**
	 * Wraps star markup the way save() does.
	 *
	 * @param string      $stars  Star markup.
	 * @param string|null $number Visible number, or null when it is hidden.
	 * @return string
	 */
	private function wrap( string $stars, ?string $number = null ): string {
		return '<div class="gslider-testimonial-rating-wrapper"><div class="gslider-testimonial-rating-inner"><div class="gslider-testimonial-rating-wrap">' . $stars . '</div>'
			. ( null !== $number ? '<div class="gslider-testimonial-rating-number">' . $number . '</div>' : '' ) . '</div></div>';
	}

	/**
	 * Builds a slide around a rating, with an author photo after it.
	 *
	 * @param string $rating Rating markup.
	 * @return string
	 */
	private function slide( string $rating ): string {
		return '<div class="swiper-slide"><div class="gslider-testimonial-content"><p>Great work</p></div>' . $rating
			. '<div class="gslider-testimonial-author-image-wrapper"><img src="https://example.com/a.jpg" alt="Jane Doe" class="gslider-testimonial-author-image"/></div></div>';
	}

	/**
	 * Runs the filter.
	 *
	 * @param mixed $html Block markup.
	 * @return mixed
	 */
	private function render( $html ) {
		return RatingLabel::getInstance()->add_labels( $html, [ 'blockName' => 'gslider-blocks/testimonial' ] );
	}

	/**
	 * Returns the attributes of every tag that has the class, in order.
	 *
	 * @param string $html  Markup.
	 * @param string $class Class name.
	 * @param string $tag   Tag name, or empty for any.
	 * @return array<int, array<string, string>>
	 */
	private function tags( string $html, string $class = '', string $tag = '' ): array {
		$found = [];
		preg_match_all( '/<([a-z]+)\b([^>]*)>/i', $html, $matches, PREG_SET_ORDER );
		foreach ( $matches as $match ) {
			if ( '' !== $tag && strtolower( $tag ) !== strtolower( $match[1] ) ) {
				continue;
			}
			preg_match_all( '/([a-z-]+)="([^"]*)"/i', $match[2], $attrs );
			$attributes = array_combine( $attrs[1], $attrs[2] );
			if ( '' !== $class && ! in_array( $class, preg_split( '/\s+/', $attributes['class'] ?? '' ), true ) ) {
				continue;
			}
			$found[] = $attributes;
		}
		return $found;
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider Testimonial RatingLabel Unit Tests ===\n\n";

		$this->test_class_contract_and_service();
		$this->test_icon_rating_gets_one_label();
		$this->test_label_formats_whole_and_decimal_ratings();
		$this->test_image_rating_gets_one_label();
		$this->test_each_slide_gets_its_own_label();
		$this->test_leaves_unlabelled_cases_alone();
		$this->test_never_changes_images_after_the_stars();
		$this->test_bundled_pattern_gets_labels();

		echo "\nAll Testimonial RatingLabel unit tests passed successfully!\n";
	}

	/**
	 * Test 1: Registrable, singleton, plugin service and render filter.
	 *
	 * @return void
	 */
	public function test_class_contract_and_service(): void {
		global $wp_filters;
		$label = RatingLabel::getInstance();
		$this->assert_true( $label instanceof Registrable, 'RatingLabel implements Registrable' );
		$this->assert_true( $label === RatingLabel::getInstance(), 'RatingLabel getInstance() returns the same instance' );

		$plugin_source = (string) file_get_contents( ABSPATH . 'includes/Plugin.php' );
		$this->assert_true( false !== strpos( $plugin_source, 'RatingLabel::class' ), 'Plugin services include RatingLabel' );

		$label->register();
		$callbacks = array_column( $wp_filters['render_block_gslider-blocks/testimonial'] ?? [], 'callback' );
		$this->assert_true( in_array( [ $label, 'add_labels' ], $callbacks, true ), 'register() filters the rendered Testimonial block' );
	}

	/**
	 * Test 2: an icon rating gets one label, and its stars and number are hidden.
	 *
	 * @return void
	 */
	public function test_icon_rating_gets_one_label(): void {
		$html = $this->render( $this->slide( $this->icon_rating( 4.5, true ) ) );

		$wraps = $this->tags( $html, 'gslider-testimonial-rating-wrap' );
		$this->assert_same( 'img', $wraps[0]['role'] ?? null, 'The rating wrapper gets role="img"' );
		$this->assert_same( 'Rated 4.5 out of 5', $wraps[0]['aria-label'] ?? null, 'The rating wrapper is labelled with the rating read from the stars' );

		$stars = $this->tags( $html, 'gslider-testimonial-rating-star-svg', 'svg' );
		$this->assert_same( 6, count( $stars ), 'The 4.5 rating has six star SVGs (four full, two in the partial star)' );
		$hidden = array_filter(
			$stars,
			static function ( $attrs ) {
				return 'true' === ( $attrs['aria-hidden'] ?? '' ) && 'false' === ( $attrs['focusable'] ?? '' );
			}
		);
		$this->assert_same( 6, count( $hidden ), 'Every star SVG is hidden from assistive technology and not focusable' );

		$number = $this->tags( $html, 'gslider-testimonial-rating-number' );
		$this->assert_same( 'true', $number[0]['aria-hidden'] ?? null, 'The visible (4.5) number is hidden, so the rating is read once' );
		$this->assert_true( false !== strpos( $html, '>(4.5)</div>' ), 'The visible number itself is unchanged' );
	}

	/**
	 * Test 3: whole and two-decimal ratings are formatted without stray decimals.
	 *
	 * @return void
	 */
	public function test_label_formats_whole_and_decimal_ratings(): void {
		$cases = [
			'5'    => 5.0,
			'3'    => 3.0,
			'1'    => 1.0,
			'4.3'  => 4.3,
			'0.5'  => 0.5,
			'2.25' => 2.25,
		];
		foreach ( $cases as $expected => $rating ) {
			$wraps = $this->tags( $this->render( $this->icon_rating( $rating ) ), 'gslider-testimonial-rating-wrap' );
			$this->assert_same( "Rated {$expected} out of 5", $wraps[0]['aria-label'] ?? null, "A rating of {$rating} is labelled \"Rated {$expected} out of 5\"" );
		}
	}

	/**
	 * Test 4: an image rating gets one label and empty alt text on the repeated images.
	 *
	 * @return void
	 */
	public function test_image_rating_gets_one_label(): void {
		$stars = str_repeat( '<div class="gslider-testimonial-rating-icon"><img src="https://example.com/star.png" alt="star"/></div>', 4 );
		$html  = $this->render( $this->slide( $this->wrap( $stars ) ) );

		$wraps = $this->tags( $html, 'gslider-testimonial-rating-wrap' );
		$this->assert_same( 'Rated 4 out of 5', $wraps[0]['aria-label'] ?? null, 'An image rating is labelled with the number of star images' );

		$images = $this->tags( $html, '', 'img' );
		$this->assert_same( 5, count( $images ), 'The slide has four star images and the author photo' );
		$this->assert_same( [ '', '', '', '' ], array_column( array_slice( $images, 0, 4 ), 'alt' ), 'Each star image gets empty alt text instead of "star"' );
		$this->assert_same( 'Jane Doe', $images[4]['alt'] ?? null, 'The author photo keeps its alt text' );
	}

	/**
	 * Test 5: each slide gets its own label, in order.
	 *
	 * @return void
	 */
	public function test_each_slide_gets_its_own_label(): void {
		$html   = $this->render( $this->slide( $this->icon_rating( 5 ) ) . $this->slide( $this->icon_rating( 3.5 ) ) . $this->slide( $this->icon_rating( 1 ) ) );
		$labels = array_column( $this->tags( $html, 'gslider-testimonial-rating-wrap' ), 'aria-label' );
		$this->assert_same( [ 'Rated 5 out of 5', 'Rated 3.5 out of 5', 'Rated 1 out of 5' ], $labels, 'Three slides get three labels in slide order' );
	}

	/**
	 * Test 6: hidden, already labelled and missing ratings are left alone.
	 *
	 * @return void
	 */
	public function test_leaves_unlabelled_cases_alone(): void {
		// Rating 0, or icon set to none: save() writes an empty wrapper.
		$empty = $this->slide( $this->wrap( '' ) );
		$this->assert_same( $empty, $this->render( $empty ), 'An empty rating wrapper is left unchanged' );

		$labelled = str_replace( 'class="gslider-testimonial-rating-wrap"', 'class="gslider-testimonial-rating-wrap" aria-label="Five stars"', $this->icon_rating( 5 ) );
		$this->assert_same( $labelled, $this->render( $labelled ), 'A rating that already has a label is left unchanged' );

		$plain = '<div class="swiper-slide"><p>No rating here</p><svg class="icon"><path d="M0 0"></path></svg></div>';
		$this->assert_same( $plain, $this->render( $plain ), 'Markup without a rating is returned unchanged' );
		$this->assert_same( null, $this->render( null ), 'A null block content is returned as it is' );
		$this->assert_same( '', $this->render( '' ), 'An empty block content is returned as it is' );

		// A labelled rating next to an empty one keeps the order right.
		$html   = $this->render( $this->slide( $this->wrap( '' ) ) . $this->slide( $this->icon_rating( 2 ) ) );
		$labels = array_column( $this->tags( $html, 'gslider-testimonial-rating-wrap' ), 'aria-label' );
		$this->assert_same( [ 'Rated 2 out of 5' ], $labels, 'An empty rating does not shift the label of the next slide' );
	}

	/**
	 * Test 7: images and icons that follow the stars are never changed.
	 *
	 * @return void
	 */
	public function test_never_changes_images_after_the_stars(): void {
		// An image or a plain SVG right after the stars, without a wrapper of its own.
		$after = '<img src="https://example.com/logo.png" alt="Company logo"/><svg class="quote" aria-label="Quote"><path d="M0 0"></path></svg>';
		$html  = $this->render( $this->icon_rating( 3 ) . $after );
		$this->assert_true( false !== strpos( $html, $after ), 'An image and an icon that follow the stars keep their markup' );

		$image_after = $this->render( $this->wrap( '<div class="gslider-testimonial-rating-icon"><img src="s.png" alt="star"/></div>' ) . '<img src="p.jpg" alt="Photo"/>' );
		$this->assert_true( false !== strpos( $image_after, '<img src="p.jpg" alt="Photo"/>' ), 'An image right after an image rating keeps its alt text' );
	}

	/**
	 * Test 8: the bundled testimonial pattern, as saved by the block, gets a label per slide.
	 *
	 * @return void
	 */
	public function test_bundled_pattern_gets_labels(): void {
		ob_start();
		$pattern = include ABSPATH . 'patterns/social-proof-testimonial-cards.php';
		$markup  = (string) ob_get_clean();
		if ( is_array( $pattern ) && isset( $pattern['content'] ) ) {
			$markup = (string) $pattern['content'];
		}
		$this->assert_true( false !== strpos( $markup, 'gslider-testimonial-rating-wrap' ), 'The bundled pattern has star ratings' );

		$html   = $this->render( $markup );
		$labels = array_column( $this->tags( $html, 'gslider-testimonial-rating-wrap' ), 'aria-label' );
		$this->assert_same( [ 'Rated 5 out of 5', 'Rated 5 out of 5', 'Rated 5 out of 5', 'Rated 5 out of 5' ], $labels, 'Each of the four pattern slides is labelled "Rated 5 out of 5"' );

		$unhidden = array_filter(
			$this->tags( $html, 'gslider-testimonial-rating-star-svg', 'svg' ),
			static function ( $attrs ) {
				return 'true' !== ( $attrs['aria-hidden'] ?? '' );
			}
		);
		$this->assert_same( 0, count( $unhidden ), 'No star SVG in the pattern is left visible to assistive technology' );
		$this->assert_same( strlen( $markup ) + 4 * strlen( ' role="img" aria-label="Rated 5 out of 5"' ) + 20 * strlen( ' aria-hidden="true" focusable="false"' ), strlen( $html ), 'Nothing but the new attributes is added to the pattern markup' );
	}
}

( new RatingLabelTest() )->run_all_tests();
