<?php
/**
 * Settings Page
 *
 * @package Swiss_Tryon
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

$backend_url = get_option('swiss_tryon_backend_url', '');
$enabled = get_option('swiss_tryon_enabled', '1');
?>

<div class="wrap">
    <h1><?php _e('Swiss Tryon Settings', 'swiss-tryon'); ?></h1>

    <form method="post" action="">
        <?php wp_nonce_field('swiss_tryon_settings', 'swiss_tryon_settings_nonce'); ?>

        <table class="form-table">
            <tr>
                <th scope="row">
                    <label for="backend_url"><?php _e('Backend Server URL', 'swiss-tryon'); ?></label>
                </th>
                <td>
                    <input type="text" id="backend_url" name="backend_url" value="<?php echo esc_attr($backend_url); ?>" class="regular-text" placeholder="http://localhost:3000">
                    <p class="description"><?php _e('Enter the URL of your Express.js backend server (e.g., http://localhost:3000)', 'swiss-tryon'); ?></p>
                </td>
            </tr>

            <tr>
                <th scope="row">
                    <label for="enabled"><?php _e('Enable Swiss Tryon', 'swiss-tryon'); ?></label>
                </th>
                <td>
                    <input type="checkbox" id="enabled" name="enabled" value="1" <?php checked($enabled, '1'); ?>>
                    <label for="enabled"><?php _e('Enable AI image processing', 'swiss-tryon'); ?></label>
                </td>
            </tr>
        </table>

        <h2><?php _e('Backend Configuration', 'swiss-tryon'); ?></h2>
        <p><?php _e('Make sure your Express.js backend is configured with the following environment variables:', 'swiss-tryon'); ?></p>

        <table class="widefat">
            <thead>
                <tr>
                    <th><?php _e('Variable', 'swiss-tryon'); ?></th>
                    <th><?php _e('Description', 'swiss-tryon'); ?></th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>GEMINI_API_KEY</code></td>
                    <td><?php _e('Your Google Gemini Pro API key', 'swiss-tryon'); ?></td>
                </tr>
                <tr>
                    <td><code>BUNNYCDN_STORAGE_ZONE_NAME</code></td>
                    <td><?php _e('Your BunnyCDN storage zone name', 'swiss-tryon'); ?></td>
                </tr>
                <tr>
                    <td><code>BUNNYCDN_ACCESS_KEY</code></td>
                    <td><?php _e('Your BunnyCDN storage zone access key', 'swiss-tryon'); ?></td>
                </tr>
                <tr>
                    <td><code>BUNNYCDN_STORAGE_ZONE_REGION</code></td>
                    <td><?php _e('BunnyCDN storage zone region (de, ny, la, sg, syd, uk)', 'swiss-tryon'); ?></td>
                </tr>
                <tr>
                    <td><code>BUNNYCDN_CDN_HOSTNAME</code></td>
                    <td><?php _e('Your BunnyCDN custom hostname (optional)', 'swiss-tryon'); ?></td>
                </tr>
                <tr>
                    <td><code>ALLOWED_ORIGINS</code></td>
                    <td><?php _e('Comma-separated list of allowed origins (your WordPress site URL)', 'swiss-tryon'); ?></td>
                </tr>
            </tbody>
        </table>

        <p class="submit">
            <input type="submit" name="swiss_tryon_save_settings" class="button-primary" value="<?php _e('Save Settings', 'swiss-tryon'); ?>">
        </p>
    </form>

    <hr>

    <h2><?php _e('Test Connection', 'swiss-tryon'); ?></h2>
    <p><?php _e('Test the connection to your backend server:', 'swiss-tryon'); ?></p>

    <button type="button" id="test-connection" class="button"><?php _e('Test Connection', 'swiss-tryon'); ?></button>
    <div id="test-result" style="margin-top: 10px;"></div>

    <script>
    jQuery(document).ready(function($) {
        $('#test-connection').on('click', function() {
            var btn = $(this);
            var result = $('#test-result');
            var backendUrl = $('#backend_url').val();

            if (!backendUrl) {
                result.html('<p style="color: red;">Please enter a backend URL first.</p>');
                return;
            }

            btn.prop('disabled', true).text('Testing...');
            result.html('<p>Testing connection...</p>');

            $.ajax({
                url: backendUrl + '/health',
                type: 'GET',
                timeout: 5000,
                success: function(response) {
                    if (response.status === 'ok') {
                        result.html('<p style="color: green;">✓ Connection successful! Server is running.</p>');
                    } else {
                        result.html('<p style="color: orange;">Server responded but with unexpected data.</p>');
                    }
                },
                error: function(xhr, status, error) {
                    result.html('<p style="color: red;">✗ Connection failed: ' + error + '</p>');
                },
                complete: function() {
                    btn.prop('disabled', false).text('Test Connection');
                }
            });
        });
    });
    </script>
</div>
