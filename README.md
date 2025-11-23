# AI Image Processor with Gemini Pro & BunnyCDN

A full-stack application that processes images using Google's Gemini AI and stores them on BunnyCDN. This application provides a complete request-response cycle for image upload, AI processing, CDN storage, and display.

## Features

- **Image Upload**: Direct upload to Express server with file validation
- **AI Processing**: Integration with Google Gemini Pro for image analysis
- **CDN Storage**: Automatic upload to BunnyCDN for fast global delivery
- **Real-time Preview**: Live image preview before upload
- **Responsive UI**: Beautiful, modern interface built with React
- **Error Handling**: Comprehensive error handling and user feedback

## Technology Stack

### Backend
- **Express.js**: Web server framework
- **Multer**: File upload handling
- **Google Generative AI**: Gemini Pro integration
- **Axios**: HTTP client for BunnyCDN uploads
- **CORS**: Cross-origin resource sharing

### Frontend
- **React**: UI library
- **Vite**: Fast build tool and dev server
- **Axios**: API communication
- **CSS3**: Modern styling with animations

## Request-Response Flow

1. **User uploads image** → Image saved to Express server's `/temp` folder
2. **On new image upload** → Backend sends image to Gemini Pro AI for analysis
3. **When Gemini Pro returns response** → Backend uploads image to BunnyCDN storage
4. **On successful CDN upload** → Backend returns CDN link to the client
5. **On successful response** → Frontend displays the AI-generated analysis and CDN image

## Prerequisites

Before you begin, ensure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Google Gemini API Key** ([Get it here](https://makersuite.google.com/app/apikey))
- **BunnyCDN Account** ([Sign up here](https://bunny.net))

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd sca_esv
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd ../backend
cp .env.example .env
```

Edit the `.env` file with your credentials:

```env
PORT=5000
NODE_ENV=development

# Gemini AI Configuration
GEMINI_API_KEY=your_actual_gemini_api_key

# BunnyCDN Configuration
BUNNY_STORAGE_ZONE=your_storage_zone_name
BUNNY_ACCESS_KEY=your_bunnycdn_access_key
BUNNY_CDN_HOSTNAME=your_pullzone.b-cdn.net
BUNNY_STORAGE_ENDPOINT=storage.bunnycdn.com
```

#### Getting Your Credentials

**Gemini API Key:**
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key to your `.env` file

**BunnyCDN Credentials:**
1. Log in to your [BunnyCDN Panel](https://panel.bunny.net/)
2. Go to **Storage** → Select your storage zone (or create one)
3. Copy the **Storage Zone Name** and **Access Key**
4. Go to **Pull Zones** → Copy your **CDN Hostname**

## Running the Application

### Development Mode

You need to run both the backend and frontend servers:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

### Production Mode

**Build Frontend:**
```bash
cd frontend
npm run build
```

**Start Backend:**
```bash
cd ../backend
npm start
```

## API Endpoints

### POST `/api/images/upload`

Upload and process an image.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: FormData with `image` field

**Response:**
```json
{
  "success": true,
  "message": "Image processed successfully",
  "data": {
    "cdnUrl": "https://your-cdn.b-cdn.net/ai-processed-1234567890.jpg",
    "aiAnalysis": "Detailed AI analysis of the image...",
    "originalFileName": "example.jpg",
    "processedFileName": "ai-processed-1234567890.jpg"
  }
}
```

### GET `/api/images/health`

Health check endpoint.

**Response:**
```json
{
  "success": true,
  "message": "Image processing API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Project Structure

```
sca_esv/
├── backend/
│   ├── controllers/
│   │   └── imageController.js      # Request handling logic
│   ├── routes/
│   │   └── imageRoutes.js          # API routes
│   ├── services/
│   │   ├── geminiAI.js             # Gemini AI integration
│   │   └── bunnyCDN.js             # BunnyCDN integration
│   ├── temp/                       # Temporary file storage
│   ├── .env.example                # Environment variables template
│   ├── package.json
│   └── server.js                   # Express server
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ImageUploader.jsx   # Main upload component
│   │   │   └── ImageUploader.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Click on the upload area or drag and drop an image
3. Supported formats: JPEG, PNG, GIF, WebP (max 10MB)
4. Click "Upload & Process with AI"
5. Wait for the processing to complete
6. View the AI analysis and the CDN-hosted image

## Features in Detail

### File Upload
- Drag-and-drop support
- File type validation
- File size validation (10MB max)
- Real-time preview

### AI Processing
- Powered by Google Gemini Pro Vision
- Detailed image analysis
- Scene understanding
- Object detection

### CDN Storage
- Fast global delivery via BunnyCDN
- Automatic file naming
- Permanent storage
- Direct CDN URLs

### User Interface
- Modern, responsive design
- Loading states and progress indicators
- Error handling and user feedback
- Image preview and result display

## Error Handling

The application handles various error scenarios:

- Invalid file types
- File size exceeding limits
- Network errors
- API failures (Gemini AI or BunnyCDN)
- Missing environment variables

## Security Considerations

- File type validation on both client and server
- File size limits to prevent DoS
- Temporary files cleaned up after processing
- Environment variables for sensitive credentials
- CORS configuration for API security

## Troubleshooting

### Backend won't start
- Ensure all environment variables are set in `.env`
- Check that port 5000 is not in use
- Verify Node.js version (v16+)

### Frontend won't start
- Check that port 3000 is not in use
- Ensure dependencies are installed (`npm install`)

### Upload fails
- Verify file size is under 10MB
- Check file format is supported
- Ensure backend server is running
- Check browser console for errors

### AI processing fails
- Verify Gemini API key is valid
- Check API quota limits
- Review backend logs for errors

### BunnyCDN upload fails
- Verify all BunnyCDN credentials
- Check storage zone exists
- Ensure access key has write permissions

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please open an issue on GitHub.
