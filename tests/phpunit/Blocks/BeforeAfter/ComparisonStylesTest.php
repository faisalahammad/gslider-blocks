<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\ComparisonStyles.
 *
 * A right-to-left site gets the right-to-left stylesheet of the block, and a page
 * without the block gets none.
 *
 * @package GSlider\Tests\Blocks\BeforeAfter
 */

/**
 * Stub for WordPress wp_styles().
 *
 * @return object
 */
function wp_styles() {
	return $GLOBALS['styles_stub'];
}

/**
 * Stub for WordPress wp_style_add_data().
 *
 * @param string $handle Handle.
 * @param string $key    Key.
 * @param mixed  $value  Value.
 * @return void
 */
function wp_style_add_data( $handle, $key, $value ) {
	wp_styles()->registered[ $handle ]->extra[ $key ] = $value;
}

/**
 * Stub for WordPress wp_dequeue_style().
 *
 * @param string $handle Handle.
 * @return void
 */
function wp_dequeue_style( $handle ) {
	wp_styles()->queue = array_values( array_diff( wp_styles()->queue, array( $handle ) ) );
}

/**
 * Stub for WordPress wp_is_rest_endpoint().
 *
 * @return bool
 */
function wp_is_rest_endpoint() {
	return $GLOBALS['is_rest_stub'] ?? false;
}

/**
 * Stub for WordPress wp_should_load_separate_core_block_assets().
 *
 * @return bool
 */
function wp_should_load_separate_core_block_assets() {
	return $GLOBALS['on_demand_stub'] ?? false;
}

/**
 * Stub for WordPress wp_get_sidebars_widgets().
 *
 * @return array
 */
function wp_get_sidebars_widgets() {
	return $GLOBALS['sidebars_stub'] ?? array();
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/ComparisonStyles.php';

use GSlider\Blocks\BeforeAfter\ComparisonStyles;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\BeforeAfter\ComparisonStyles.
 */
class ComparisonStylesTest {

	/**
	 * Assert two values are the same.
	 *
	 * @param mixed  $expected Expected.
	 * @param mixed  $actual   Actual.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_service();
		$this->test_suffix();
		$this->test_only_where_the_block_is();
		$this->test_leaves_wordpress_alone();
		echo "\nAll ComparisonStyles unit tests passed.\n";
	}

	/**
	 * It is a service that runs after the blocks are registered.
	 *
	 * @return void
	 */
	private function test_service(): void {
		global $wp_actions;
		$service = ComparisonStyles::getInstance();
		$this->assert_same( true, $service instanceof Registrable, 'ComparisonStyles implements Registrable' );
		$service->register();
		$this->assert_same( array( $service, 'find_right_to_left_file' ), $wp_actions['init'][0]['callback'], 'It waits for the init hook' );
		$this->assert_same( true, $wp_actions['init'][0]['priority'] > 10, 'and runs after the blocks are registered' );
		$this->assert_same(
			array( array( $service, 'note_queue' ), 9, array( $service, 'drop_unused' ), 10 ),
			array( $wp_actions['enqueue_block_assets'][0]['callback'], $wp_actions['enqueue_block_assets'][0]['priority'], $wp_actions['enqueue_block_assets'][1]['callback'], $wp_actions['enqueue_block_assets'][1]['priority'] ),
			'It stands around the moment when WordPress adds the styles of all blocks'
		);
		$this->assert_same( 1, substr_count( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'ComparisonStyles::class' ), 'It is a service of the plugin' );
	}

	/**
	 * WordPress gives every block style the suffix `.min`, and then finds no file.
	 *
	 * @return void
	 */
	private function test_suffix(): void {
		$style = static function (): object {
			return (object) array(
				'extra' => array(
					'rtl'    => 'replace',
					'suffix' => '.min',
				),
			);
		};

		$GLOBALS['styles_stub'] = (object) array(
			'registered' => array(
				'gslider-blocks-before-after-style' => $style(),
				'gslider-blocks-other-style'        => $style(),
			),
		);
		ComparisonStyles::getInstance()->find_right_to_left_file();
		$this->assert_same(
			array(
				'rtl'    => 'replace',
				'suffix' => '',
			),
			wp_styles()->registered['gslider-blocks-before-after-style']->extra,
			'WordPress finds the right-to-left file of the block'
		);
		$this->assert_same( '.min', wp_styles()->registered['gslider-blocks-other-style']->extra['suffix'], 'The styles of others stay as they are' );

		wp_styles()->registered = array();
		ComparisonStyles::getInstance()->find_right_to_left_file();
		$this->assert_same( array(), wp_styles()->registered, 'Without the style of the block nothing happens' );
	}

	/**
	 * The queue after WordPress has added the styles of all blocks.
	 *
	 * @param array $contents Contents of the posts of the page.
	 * @param array $before   What is in the queue before.
	 * @param bool  $is_noted Whether the first of the two callbacks runs.
	 * @return string[]
	 */
	private function queue_after( array $contents, array $before = array(), bool $is_noted = true ): array {
		global $wp_mock_posts;
		$posts = array();
		foreach ( $contents as $index => $content ) {
			$post               = new WP_Post();
			$post->ID           = 100 + $index;
			$post->post_content = $content;
			// A query can hold the posts or only their IDs.
			$posts[] = $index % 2 ? $post->ID : $post;

			$wp_mock_posts[ $post->ID ] = $post;
		}
		$GLOBALS['wp_query']    = (object) array( 'posts' => $posts );
		$GLOBALS['styles_stub'] = (object) array(
			'registered' => array(),
			'queue'      => $before,
		);

		$service = ComparisonStyles::getInstance();
		if ( $is_noted ) {
			$service->note_queue();
		}
		wp_styles()->queue = array_values( array_unique( array_merge( $before, array( 'gslider-blocks-before-after-style', 'style-of-another-block' ) ) ) );
		$service->drop_unused();
		return wp_styles()->queue;
	}

	/**
	 * The style is left out only where no post and no widget of the page can have the block.
	 *
	 * @return void
	 */
	private function test_only_where_the_block_is(): void {
		global $wp_mock_posts, $wp_options, $is_admin_mock;
		$is_admin_mock = false;
		$all           = array( 'gslider-blocks-before-after-style', 'style-of-another-block' );
		$without       = array( 'style-of-another-block' );
		$block         = '<!-- wp:gslider-blocks/before-after {"blockId":"a"} /-->';
		foreach ( array(
			7 => '<p>Text</p>',
			8 => $block,
			9 => '<!-- wp:block {"ref":8} /-->',
			// Two patterns that hold each other.
			5 => '<!-- wp:block {"ref":6} /-->',
			6 => '<!-- wp:block {"ref":5} /-->',
		) as $id => $content ) {
			$wp_mock_posts[ $id ]               = new WP_Post();
			$wp_mock_posts[ $id ]->ID           = $id;
			$wp_mock_posts[ $id ]->post_content = $content;
		}

		foreach ( array(
			'no post'                            => array( array(), $without ),
			'a post without blocks'              => array( array( 'before-after' ), $without ),
			'other blocks'                       => array( array( '<!-- wp:gslider-blocks/image-slider /-->' ), $without ),
			'a block with a longer name'         => array( array( '<!-- wp:gslider-blocks/before-after-other /-->' ), $without ),
			'the block'                          => array( array( $block ), $all ),
			'the block without settings'         => array( array( '<!-- wp:gslider-blocks/before-after /-->' ), $all ),
			'the block in the second post'       => array( array( '', $block ), $all ),
			'the block on the second page'       => array( array( 'One<!--nextpage-->' . $block ), $all ),
			'a synced pattern without it'        => array( array( '<!-- wp:block {"ref":7} /-->' ), $without ),
			'a synced pattern with it'           => array( array( '<!-- wp:block {"ref":7} /--><!-- wp:block {"ref":8} /-->' ), $all ),
			'a synced pattern with changed text' => array( array( '<!-- wp:block {"content":{"T":{"content":"A"}},"ref":8} /-->' ), $all ),
			'a synced pattern in another'        => array( array( '<!-- wp:block {"ref":9} /-->' ), $all ),
			'patterns that hold each other'      => array( array( '<!-- wp:block {"ref":5} /-->' ), $without ),
			'a pattern of the theme'             => array( array( '<!-- wp:pattern {"slug":"a/b"} /-->' ), $all ),
		) as $name => list( $contents, $expected ) ) {
			$this->assert_same( $expected, $this->queue_after( $contents ), "Styles for: {$name}" );
		}

		$wp_options['widget_block'] = array(
			2              => array( 'content' => 'Text' ),
			3              => array( 'content' => '<!-- wp:block {"ref":8} /-->' ),
			'_multiwidget' => 1,
		);
		foreach ( array(
			'a widget without it'     => array( array( 'sidebar-1' => array( 'block-2', 'text-3' ) ), $without ),
			'a widget with it'        => array( array( 'sidebar-1' => array( 'block-2', 'block-3' ) ), $all ),
			'a widget that is unused' => array( array( 'wp_inactive_widgets' => array( 'block-3' ) ), $without ),
			'a widget that is gone'   => array( array( 'sidebar-1' => array( 'block-9' ), 'sidebar-2' => null ), $without ),
		) as $name => list( $sidebars, $expected ) ) {
			$GLOBALS['sidebars_stub'] = $sidebars;
			$this->assert_same( $expected, $this->queue_after( array() ), "Styles for: {$name}" );
		}
		unset( $GLOBALS['sidebars_stub'], $wp_options['widget_block'] );
	}

	/**
	 * Nothing happens where WordPress does it right, and where it does not print a page.
	 *
	 * @return void
	 */
	private function test_leaves_wordpress_alone(): void {
		$all = array( 'gslider-blocks-before-after-style', 'style-of-another-block' );
		foreach ( array(
			'on_demand_stub' => 'styles that load on demand',
			'is_admin_mock'  => 'the admin and the editor',
			'is_feed_mock'   => 'a feed',
			'is_rest_stub'   => 'REST',
		) as $flag => $name ) {
			$GLOBALS[ $flag ] = true;
			$this->assert_same( $all, $this->queue_after( array() ), "Untouched: {$name}" );
			$GLOBALS[ $flag ] = false;
		}

		$this->assert_same( $all, $this->queue_after( array(), array( 'gslider-blocks-before-after-style' ) ), 'A style that a theme has queued before stays' );
		$this->queue_after( array() );
		wp_styles()->queue[] = 'gslider-blocks-before-after-style';
		ComparisonStyles::getInstance()->drop_unused();
		$this->assert_same( array( 'style-of-another-block', 'gslider-blocks-before-after-style' ), wp_styles()->queue, 'A style that somebody queues after ours has run stays' );

		$this->assert_same( $all, $this->queue_after( array(), array(), false ), 'The style stays when nobody has looked before' );
		$this->assert_same( array( 'style-of-another-block' ), $this->queue_after( array() ), 'and the next time it goes' );

		ComparisonStyles::getInstance()->note_queue();
		wp_styles()->queue = array();
		ComparisonStyles::getInstance()->drop_unused();
		$this->assert_same( array(), wp_styles()->queue, 'A style that nobody added needs nothing' );
	}
}

( new ComparisonStylesTest() )->run_all_tests();
