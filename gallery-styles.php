<?php
/*
 * Plugin Name: Gallery Styles
 * Plugin URI:  https://github.com/DanielFloeter/gallery-styles
 * Description: Sort gallery images by Exif date, title or filename, plus hover styles, colors and duotone filters for the WordPress gallery block.
 * Version:     1.5.2
 * Author:      TipTopPress
 * Author URI:  https://tiptoppress.com
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: gallery-styles
 *
 */

namespace galleryStyleBlock;

if ( ! defined( 'ABSPATH' ) ) exit;

require_once __DIR__ . '/lightbox.php';

/**
 * Write the color and accessing 
 * css variable "--line-color"
 */
function custom_block_wrapper( $block_content, $block ) {
    if ( $block['blockName'] === 'core/gallery' ) {

        $line_color_styles = (isset( $block['attrs']['lineColor'] ) && $block['attrs']['lineColor'] !== '') ? '--line-color:' . $block['attrs']['lineColor'] : '';
        $foreground_styles = (isset( $block['attrs']['foreground'] ) && $block['attrs']['foreground'] !== '') ? '--foreground:' . $block['attrs']['foreground'] : '';
        $background_styles = (isset( $block['attrs']['background'] ) && $block['attrs']['background'] !== '') ? '--background:' . $block['attrs']['background'] : '';
        $blend_mode_styles = (isset( $block['attrs']['blendMode'] ) && $block['attrs']['blendMode'] !== '') ? '--blend-mode:' . $block['attrs']['blendMode'] : '--blend-mode:multiply';
        $text_blend_mode_styles = (isset( $block['attrs']['textBlendMode'] ) && $block['attrs']['textBlendMode'] !== '') ? '--text-blend-mode:color-dodge' : '--text-blend-mode:normal';
        $font_size = (isset( $block['attrs']['fontSize'] ) && $block['attrs']['fontSize'] !== '') ? '--font-size:' . $block['attrs']['fontSize'] : '';
        $disable_caption = (isset( $block['attrs']['disableCaption'] ) && $block['attrs']['disableCaption'] !== '') ? '--disable-caption:hidden' : '';

        $styles = $line_color_styles . '; ' . $foreground_styles . '; ' . $background_styles . '; ' . $disable_caption . '; ' . $blend_mode_styles . '; ' . $text_blend_mode_styles . '; ' . $font_size;

        $content = '<div style="' . esc_attr($styles) . '">';
        $content .= $block_content;
        $content .= '</div>';
        return $content;
    }
    return $block_content;
}
 
add_filter( 'render_block', __NAMESPACE__ . '\custom_block_wrapper', 10, 2 );

/**
 * Styles that can't be combined, per block. At most one style of a group can
 * be active on a block: adding one in the "Combine styles" panel replaces the
 * others of its group. Styles in no group combine with all others.
 *
 * Animate inside lines and Cross are hover effects that both draw on
 * ::before/::after and move the figcaption. Parallax, Zoom out and Drift all
 * animate the transform of the img while the page scrolls. Hero and Reverse
 * only change the layout, Lift and Fade in move the figure, not the img - they
 * combine with every style.
 *
 * @return array Groups of style names (without `is-style-`), keyed by block name.
 */
function gallery_styles_groups() {
    $groups = apply_filters( 'gallery_styles_groups', array(
        'core/gallery' => array(
            array( 'animate-inside-lines', 'cross' ),
            array( 'parallax', 'zoom-out', 'drift' ),
        ),
    ) );

    return is_array( $groups ) ? $groups : array();
}

/**
 * Enqueue Block Styles Javascript and Styles Stylesheet for editing
 */
function custom_gutenberg_scripts() {

    wp_enqueue_style( 'gallery-styles-editor',
      plugins_url( 'build/index.css', __FILE__ ),
      array(),
      filemtime( plugin_dir_path( __FILE__ ) . 'build/index.css' )
    );

    $asset = include plugin_dir_path( __FILE__ ) . 'build/index.asset.php';

    // wp.blocks is used as a global, so the build does not list it
    wp_enqueue_script(
      'block-styles-script',
      plugins_url( 'build/index.js', __FILE__ ),
      array_unique( array_merge( $asset['dependencies'], array( 'wp-blocks', 'wp-dom-ready', 'wp-edit-post', 'wp-i18n' ) ) ),
      $asset['version']
    );

    wp_set_script_translations( 'block-styles-script', 'gallery-styles' );

    wp_add_inline_script(
      'block-styles-script',
      'window.galleryStylesConfig = ' . wp_json_encode( array(
          'groups'             => gallery_styles_groups(),
          // The gallery block has the link option "Enlarge on click" since 6.8
          'hasGalleryLightbox' => is_wp_version_compatible( '6.8' ),
      ) ) . ';',
      'before'
    );
}
add_action( 'enqueue_block_editor_assets', __NAMESPACE__ . '\custom_gutenberg_scripts' );

/**
 * Enqueue Block Styles Stylesheet for editor and front-end
 */
function custom_gutenberg_styles() {

  wp_enqueue_style( 'style-index-css',
    plugins_url( 'build/style-index.css', __FILE__ ),
    array(),
    filemtime( plugin_dir_path( __FILE__ ) . 'build/style-index.css' )
  );
  
}
add_action( 'enqueue_block_assets', __NAMESPACE__ . '\custom_gutenberg_styles' );

/**
 * Enqueue the view script of the Fade in style, only on pages that render a
 * gallery with that style. It fades the figures in as they enter the viewport;
 * without it they simply stay visible.
 *
 * Printed in the footer: block themes render the content before the head is
 * printed, classic themes after, so the footer works for both.
 */
function enqueue_fade_in_script( $block_content, $block ) {
    $class_name = $block['attrs']['className'] ?? '';
    if ( ! preg_match( '/(^|\s)is-style-fade-in(\s|$)/', $class_name ) ) {
        return $block_content;
    }

    $asset_file = plugin_dir_path( __FILE__ ) . 'build/fade-in.asset.php';
    $asset      = file_exists( $asset_file ) ? include $asset_file : array( 'dependencies' => array(), 'version' => false );

    wp_enqueue_script(
        'gallery-styles-fade-in',
        plugins_url( 'build/fade-in.js', __FILE__ ),
        $asset['dependencies'],
        $asset['version'],
        array( 'in_footer' => true )
    );

    return $block_content;
}
add_filter( 'render_block_core/gallery', __NAMESPACE__ . '\enqueue_fade_in_script', 10, 2 );
