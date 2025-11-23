# Swiss Tryon - AI Virtual Try-On System

Complete image upload and AI processing system with WordPress/WooCommerce frontend and Express.js backend.

## 🎯 Overview

Swiss Tryon is an AI-powered virtual try-on solution that allows users to upload images, process them with Google Gemini Pro AI, and automatically upload the results to BunnyCDN storage.

## 🔄 Request-Response Flow

```
1. User uploads image → WordPress Frontend
2. Image sent to Express Backend → Saved to /temp folder
3. Express sends image → Gemini Pro AI for processing
4. AI returns processed image → Express Backend
5. Express uploads image → BunnyCDN Storage
6. BunnyCDN returns CDN URL → Express Backend
7. Express returns URL → WordPress Frontend
8. WordPress displays → AI-generated image to user
```

## 📁 Project Structure

```
sca_esv/
├── backend/                    # Express.js Backend
│   ├── services/
│   │   ├── gemini.js          # Gemini AI integration
│   │   └── bunnycdn.js        # BunnyCDN upload service
│   ├── temp/                   # Temporary image storage
│   ├── server.js              # Main Express server
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
└── wordpress-plugin/           # WordPress Plugin
    └── swiss-tryon/
        ├── assets/
        │   ├── css/
        │   │   ├── style.css
        │   │   └── admin-style.css
        │   └── js/
        │       └── swiss-tryon.js
        ├── includes/
        │   ├── admin/
        │   │   ├── admin-page.php
        │   │   └── settings-page.php
        │   └── templates/
        │       └── upload-form.php
        └── swiss-tryon.php
```

## 🚀 Installation

### Backend Setup (Express.js)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file with your credentials:**
   ```env
   PORT=3000
   NODE_ENV=development

   # Get from Google AI Studio: https://makersuite.google.com/app/apikey
   GEMINI_API_KEY=your_gemini_api_key_here

   # BunnyCDN credentials
   BUNNYCDN_STORAGE_ZONE_NAME=your_storage_zone_name
   BUNNYCDN_ACCESS_KEY=your_bunnycdn_access_key
   BUNNYCDN_STORAGE_ZONE_REGION=de
   BUNNYCDN_CDN_HOSTNAME=your-custom-cdn-hostname.b-cdn.net

   # Add your WordPress site URL
   ALLOWED_ORIGINS=http://localhost:8080,https://yourdomain.com
   ```

5. **Start the server:**
   ```bash
   npm start

   # For development with auto-reload:
   npm run dev
   ```

### WordPress Plugin Setup

1. **Copy plugin to WordPress:**
   ```bash
   cp -r wordpress-plugin/swiss-tryon /path/to/wordpress/wp-content/plugins/
   ```

2. **Activate the plugin:**
   - Go to WordPress Admin → Plugins
   - Find "Swiss Tryon" and click "Activate"

3. **Configure plugin settings:**
   - Go to WordPress Admin → Swiss Tryon → Settings
   - Enter your Express.js backend URL (e.g., `http://localhost:3000`)
   - Test the connection
   - Save settings

4. **Add to your pages:**
   - Add shortcode to any page or post:
     ```
     [swiss_tryon_upload]
     ```

   - With custom options:
     ```
     [swiss_tryon_upload operation="enhance" prompt="Enhance this image for virtual try-on"]
     ```

## 🔑 API Keys Setup

### Google Gemini Pro API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add it to your `.env` file

### BunnyCDN Setup

1. Sign up at [BunnyCDN](https://bunny.net)
2. Create a new Storage Zone:
   - Go to Storage → Add Storage Zone
   - Choose a region (de, ny, la, sg, syd, uk)
   - Copy the Storage Zone Name
3. Get your Access Key:
   - Click on your Storage Zone
   - Copy the Password (this is your Access Key)
4. Optional: Set up a custom CDN hostname for Pull Zone

## 🎨 Usage

### Frontend (User)

1. Navigate to a page with the `[swiss_tryon_upload]` shortcode
2. Drag and drop an image or click to browse
3. Preview the image
4. Click "Upload & Process"
5. Wait for AI processing (usually 5-15 seconds)
6. View the AI-generated image with CDN link

### Available Operations

- **enhance** - Enhance image for virtual try-on
- **background-remove** - Remove background from product images
- **color-adjust** - Adjust colors for better presentation
- **resize** - Optimize dimensions for e-commerce

### Example Shortcodes

```
Basic:
[swiss_tryon_upload]

Enhanced with custom prompt:
[swiss_tryon_upload operation="enhance" prompt="Make this product image more vibrant"]

Background removal:
[swiss_tryon_upload operation="background-remove"]

Color adjustment:
[swiss_tryon_upload operation="color-adjust" prompt="Adjust colors to look natural"]
```

## 🔧 API Endpoints

### Backend API

#### Health Check
```
GET /health
Response: { "status": "ok", "message": "Server is running" }
```

#### Upload and Process Image
```
POST /api/upload-and-process
Content-Type: multipart/form-data

Parameters:
- image (file): Image file to process
- prompt (string, optional): Custom AI prompt
- operation (string, optional): Operation type (enhance, background-remove, etc.)

Response:
{
  "success": true,
  "message": "Image processed successfully",
  "data": {
    "originalImage": "photo.jpg",
    "cdnUrl": "https://your-cdn.b-cdn.net/swiss-tryon/2024/01/15/processed-123456.jpg",
    "processedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## 🛡️ Security Features

- File type validation (JPEG, PNG, GIF, WebP only)
- File size limit (10MB max)
- CORS protection
- WordPress nonce verification
- Automatic cleanup of temporary files
- Sanitized user inputs

## 📊 Performance

- Image upload: ~1-2 seconds
- AI processing: ~5-15 seconds (depends on image size)
- CDN upload: ~1-2 seconds
- Total processing time: ~7-19 seconds

## 🐛 Troubleshooting

### Backend server not responding
- Check if Express server is running
- Verify PORT in `.env` matches your setup
- Check firewall settings
- Test with: `curl http://localhost:3000/health`

### CORS errors
- Add your WordPress URL to `ALLOWED_ORIGINS` in `.env`
- Restart Express server after changing `.env`

### Gemini API errors
- Verify your API key is correct
- Check API quota at Google AI Studio
- Ensure you have billing enabled (if required)

### BunnyCDN upload fails
- Verify Storage Zone Name and Access Key
- Check region setting matches your storage zone
- Ensure storage zone has enough space

### Images not displaying
- Check CDN URL in browser
- Verify BunnyCDN Pull Zone is configured
- Check if CDN hostname is correct

## 📝 Requirements

### Backend
- Node.js 16+
- npm or yarn
- Internet connection for AI and CDN services

### WordPress
- WordPress 5.8+
- PHP 7.4+
- WooCommerce 5.0+ (recommended)

## 🌐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 3000) |
| `NODE_ENV` | No | Environment (development/production) |
| `GEMINI_API_KEY` | Yes | Google Gemini Pro API key |
| `BUNNYCDN_STORAGE_ZONE_NAME` | Yes | BunnyCDN storage zone name |
| `BUNNYCDN_ACCESS_KEY` | Yes | BunnyCDN access key |
| `BUNNYCDN_STORAGE_ZONE_REGION` | No | Region (default: de) |
| `BUNNYCDN_CDN_HOSTNAME` | No | Custom CDN hostname |
| `ALLOWED_ORIGINS` | No | Allowed CORS origins (default: *) |

## 📄 License

This project is licensed under the GPL v2 or later.

## 🤝 Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Contact support

## 🔄 Updates

Check for updates regularly to get the latest features and security improvements.

---

**Built with ❤️ for WordPress and WooCommerce**
