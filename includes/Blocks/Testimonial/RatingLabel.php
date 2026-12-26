<?php
/**
 * Gives the Testimonial star rating a text alternative on the frontend.
 *
 * @package GSlider\Blocks\Testimonial
 * @since   1.2.3
 */

namespace GSlider\Blocks\Testimonial;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( RatingLabel::class, false ) ) {

	/**
	 * Labels each star rating once, for example "Rated 4.5 out of 5", and hides the star graphics.
	 *
	 * The saved markup has no text alternative: the stars are bare SVGs, or
	 * the same image repeated with the same alt. A label cannot be added in
	 * save(), because a translated string in saved markup makes the block
	 * invalid for an editor who uses another language. So the label is added
	 * here, when the block is rendered, in the site language. This also fixes
	 * every post saved before, without a deprecation or a re-save.
	 *
	 * The rating is read back from the markup save() writes: full stars,
	 * empty stars and the width of the partly filled star in icon mode, or
	 * the number of images in image mode.
	 *
	 * @since 1.2.3
	 */
	class RatingLabel implements Registrable {

		use SingletonTrait;

		/**
		 * Highest rating the block shows.
		 *
		 * @since 1.2.3
		 *
		 * @var int
		 */
		private const MAX_RATING = 5;

		/**
		 * Registers the render filter.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/testimonial', [ $this, 'add_labels' ], 10, 2 );
		}

		/**
		 * Adds a label to every star rating in the rendered block.
		 *
		 * @since 1.2.3
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @param array       $block         Parsed block. Unused.
		 * @return string|null
		 */
		public function add_labels( $block_content, $block = [] ) {
			unset( $block );

			if ( ! is_string( $block_content ) || false === strpos( $block_content, 'gslider-testimonial-rating-wrap' ) || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
				return $block_content;
			}

			$ratings = $this->read_ratings( $block_content );
			if ( empty( $ratings ) ) {
				return $block_content;
			}

			return $this->apply_labels( $block_content, $ratings );
		}

		/**
		 * Reads the rating shown by each rating group, in document order.
		 *
		 * @since 1.2.3
		 *
		 * @param string $html Block markup.
		 * @return array<int, float|null> One entry per group: the rating, or null when the group should be left alone.
		 */
		private function read_ratings( string $html ): array {
			$processor = new \WP_HTML_Tag_Processor( $html );
			$ratings   = [];
			$current   = null;
			$previous  = '';

			while ( $processor->next_tag() ) {
				$classes = $this->classes( $processor );

				if ( null !== $current ) {
					if ( $this->is_group_member( $processor, $classes, $previous ) ) {
						$previous = $this->member_kind( $processor, $classes );
						$current  = $this->count_star( $processor, $classes, $current );
						continue;
					}
					$ratings[] = $this->finish( $current );
					$current   = null;
				}

				if ( $this->is_rating_wrap( $processor, $classes ) ) {
					$labelled = null !== $processor->get_attribute( 'aria-label' ) || null !== $processor->get_attribute( 'role' );
					$current  = [
						'skip'    => $labelled,
						'full'    => 0,
						'partial' => 0.0,
					];
					$previous = 'wrap';
				}
			}

			if ( null !== $current ) {
				$ratings[] = $this->finish( $current );
			}

			return $ratings;
		}

		/**
		 * Labels each rating group and hides its star graphics and the visible number.
		 *
		 * @since 1.2.3
		 *
		 * @param string                 $html    Block markup.
		 * @param array<int, float|null> $ratings Ratings from read_ratings(), in the same order.
		 * @return string
		 */
		private function apply_labels( string $html, array $ratings ): string {
			$processor = new \WP_HTML_Tag_Processor( $html );
			$index     = -1;
			$in_group  = false;
			$labelled  = false;
			$previous  = '';

			while ( $processor->next_tag() ) {
				$classes = $this->classes( $processor );

				if ( $in_group ) {
					if ( $this->is_group_member( $processor, $classes, $previous ) ) {
						$previous = $this->member_kind( $processor, $classes );
						if ( $labelled ) {
							$this->hide_star( $processor );
						}
						continue;
					}
					$in_group = false;

					// The visible "(4.5)" repeats the label, so screen readers skip it.
					if ( $labelled && 'DIV' === $processor->get_tag() && in_array( 'gslider-testimonial-rating-number', $classes, true ) ) {
						$processor->set_attribute( 'aria-hidden', 'true' );
						continue;
					}
				}

				if ( $this->is_rating_wrap( $processor, $classes ) ) {
					++$index;
					$in_group = true;
					$previous = 'wrap';
					$rating   = $ratings[ $index ] ?? null;
					$labelled = null !== $rating;
					if ( $labelled ) {
						$processor->set_attribute( 'role', 'img' );
						$processor->set_attribute( 'aria-label', $this->label( $rating ) );
					}
				}
			}

			return $processor->get_updated_html();
		}

		/**
		 * Returns the class names of the current tag.
		 *
		 * WP_HTML_Tag_Processor::has_class() came with WordPress 6.4. The copy in the unit tests is older.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag.
		 * @return string[]
		 */
		private function classes( \WP_HTML_Tag_Processor $processor ): array {
			$class = $processor->get_attribute( 'class' );
			return is_string( $class ) ? preg_split( '/\s+/', trim( $class ), -1, PREG_SPLIT_NO_EMPTY ) : [];
		}

		/**
		 * Whether the tag is the element that holds one rating's stars.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag.
		 * @param string[]               $classes   Class names of the tag.
		 * @return bool
		 */
		private function is_rating_wrap( \WP_HTML_Tag_Processor $processor, array $classes ): bool {
			return 'DIV' === $processor->get_tag() && in_array( 'gslider-testimonial-rating-wrap', $classes, true );
		}

		/**
		 * Whether the tag is part of the star graphics of the current rating group.
		 *
		 * The tag processor sees opening tags only, so a group is the run of
		 * star elements that follows the wrapper. An SVG, path or image counts
		 * only where save() puts one, so an image or icon that follows the
		 * stars, such as the author photo, is never taken for a star.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag.
		 * @param string[]               $classes   Class names of the tag.
		 * @param string                 $previous  Kind of the previous group element, from member_kind(), or "wrap".
		 * @return bool
		 */
		private function is_group_member( \WP_HTML_Tag_Processor $processor, array $classes, string $previous ): bool {
			switch ( $processor->get_tag() ) {
				case 'DIV':
					return (bool) array_intersect( $classes, [ 'gslider-testimonial-rating-icon', 'gslider-testimonial-star-partial-container', 'gslider-testimonial-star-partial-fill' ] );
				case 'SVG':
					return in_array( 'gslider-testimonial-rating-star-svg', $classes, true ) && in_array( $previous, [ 'icon', 'part', 'path' ], true );
				case 'PATH':
					return in_array( $previous, [ 'svg', 'path' ], true );
				case 'IMG':
					return 'icon' === $previous;
			}
			return false;
		}

		/**
		 * Names the kind of a group element, for the next is_group_member() call.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag inside a group.
		 * @param string[]               $classes   Class names of the tag.
		 * @return string "icon", "part", "svg", "path" or "img".
		 */
		private function member_kind( \WP_HTML_Tag_Processor $processor, array $classes ): string {
			$tag = $processor->get_tag();
			if ( 'DIV' === $tag ) {
				return in_array( 'gslider-testimonial-rating-icon', $classes, true ) && ! in_array( 'gslider-testimonial-star-partial-wrap', $classes, true ) ? 'icon' : 'part';
			}
			return strtolower( (string) $tag );
		}

		/**
		 * Adds one star element to the running count of a group.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag.
		 * @param string[]               $classes   Class names of the tag.
		 * @param array                  $current   Running count.
		 * @return array
		 */
		private function count_star( \WP_HTML_Tag_Processor $processor, array $classes, array $current ): array {
			if ( 'DIV' !== $processor->get_tag() ) {
				return $current;
			}

			if ( in_array( 'gslider-testimonial-rating-icon', $classes, true )
				&& ! in_array( 'empty', $classes, true )
				&& ! in_array( 'gslider-testimonial-star-partial-wrap', $classes, true ) ) {
				++$current['full'];
			}

			if ( in_array( 'gslider-testimonial-star-partial-fill', $classes, true ) ) {
				$style = (string) $processor->get_attribute( 'style' );
				if ( 1 === preg_match( '/width\s*:\s*([0-9]*\.?[0-9]+)%/i', $style, $match ) ) {
					$current['partial'] = max( 0.0, min( 1.0, (float) $match[1] / 100 ) );
				}
			}

			return $current;
		}

		/**
		 * Turns a finished group count into a rating.
		 *
		 * @since 1.2.3
		 *
		 * @param array $current Group count.
		 * @return float|null The rating, or null when nothing is shown or the group already has a label.
		 */
		private function finish( array $current ): ?float {
			if ( $current['skip'] ) {
				return null;
			}

			$rating = round( min( self::MAX_RATING, $current['full'] + $current['partial'] ), 2 );
			return $rating > 0 ? $rating : null;
		}

		/**
		 * Hides one star element from assistive technology.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag inside a labelled group.
		 * @return void
		 */
		private function hide_star( \WP_HTML_Tag_Processor $processor ): void {
			$tag = $processor->get_tag();
			if ( 'SVG' === $tag ) {
				$processor->set_attribute( 'aria-hidden', 'true' );
				$processor->set_attribute( 'focusable', 'false' );
			} elseif ( 'IMG' === $tag ) {
				// The group label names the rating; one alt per star would read "star star star".
				$processor->set_attribute( 'alt', '' );
			}
		}

		/**
		 * Builds the label, for example "Rated 4.5 out of 5".
		 *
		 * @since 1.2.3
		 *
		 * @param float $rating Rating between 0 and 5.
		 * @return string
		 */
		private function label( float $rating ): string {
			$decimals = 0;
			if ( abs( $rating - round( $rating ) ) > 0.001 ) {
				$decimals = abs( $rating * 10 - round( $rating * 10 ) ) > 0.001 ? 2 : 1;
			}

			return sprintf(
				/* translators: 1: Rating, for example 4.5. 2: Highest possible rating. */
				__( 'Rated %1$s out of %2$s', 'gslider-blocks' ),
				number_format_i18n( $rating, $decimals ),
				number_format_i18n( self::MAX_RATING )
			);
		}
	}
}
