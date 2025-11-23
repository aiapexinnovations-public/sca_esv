<?php
/**
 * Admin Page
 *
 * @package Swiss_Tryon
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}
?>

<div class="wrap">
    <h1><?php _e('Swiss Tryon - AI Virtual Try-On', 'swiss-tryon'); ?></h1>

    <div class="card">
        <h2><?php _e('Welcome to Swiss Tryon', 'swiss-tryon'); ?></h2>
        <p><?php _e('AI-powered virtual try-on solution for WooCommerce. This plugin allows you to upload images, process them with AI, and display enhanced results.', 'swiss-tryon'); ?></p>
    </div>

    <div class="card">
        <h2><?php _e('How It Works', 'swiss-tryon'); ?></h2>
        <ol>
            <li><?php _e('User uploads an image through the frontend form', 'swiss-tryon'); ?></li>
            <li><?php _e('Image is sent to your Express.js backend server', 'swiss-tryon'); ?></li>
            <li><?php _e('Backend saves image to /temp folder', 'swiss-tryon'); ?></li>
            <li><?php _e('Image is processed with Gemini Pro AI', 'swiss-tryon'); ?></li>
            <li><?php _e('AI-generated image is uploaded to BunnyCDN storage', 'swiss-tryon'); ?></li>
            <li><?php _e('CDN URL is returned to WordPress', 'swiss-tryon'); ?></li>
            <li><?php _e('Enhanced image is displayed to the user', 'swiss-tryon'); ?></li>
        </ol>
    </div>

    <div class="card">
        <h2><?php _e('Quick Start', 'swiss-tryon'); ?></h2>
        <ol>
            <li><?php _e('Configure your backend server URL in Settings', 'swiss-tryon'); ?></li>
            <li><?php _e('Set up your Express.js backend with required API keys', 'swiss-tryon'); ?></li>
            <li><?php _e('Add the shortcode to any page or post:', 'swiss-tryon'); ?>
                <code>[swiss_tryon_upload]</code>
            </li>
            <li><?php _e('Optional: Customize with parameters:', 'swiss-tryon'); ?>
                <code>[swiss_tryon_upload operation="enhance" prompt="Custom AI prompt"]</code>
            </li>
        </ol>
    </div>

    <div class="card">
        <h2><?php _e('Available Operations', 'swiss-tryon'); ?></h2>
        <ul>
            <li><strong>enhance</strong> - <?php _e('Enhance image for virtual try-on', 'swiss-tryon'); ?></li>
            <li><strong>background-remove</strong> - <?php _e('Remove background from product images', 'swiss-tryon'); ?></li>
            <li><strong>color-adjust</strong> - <?php _e('Adjust colors for better presentation', 'swiss-tryon'); ?></li>
            <li><strong>resize</strong> - <?php _e('Optimize dimensions for e-commerce', 'swiss-tryon'); ?></li>
        </ul>
    </div>

    <div class="card">
        <h2><?php _e('Need Help?', 'swiss-tryon'); ?></h2>
        <p><?php _e('Check the documentation or contact support for assistance.', 'swiss-tryon'); ?></p>
        <p>
            <a href="<?php echo admin_url('admin.php?page=swiss-tryon-settings'); ?>" class="button button-primary">
                <?php _e('Go to Settings', 'swiss-tryon'); ?>
            </a>
        </p>
    </div>
</div>

<style>
.card {
    background: #fff;
    border: 1px solid #ccd0d4;
    border-radius: 4px;
    padding: 20px;
    margin: 20px 0;
    box-shadow: 0 1px 1px rgba(0,0,0,.04);
}

.card h2 {
    margin-top: 0;
}

.card code {
    background: #f0f0f1;
    padding: 3px 6px;
    border-radius: 3px;
    font-family: monospace;
}
</style>
