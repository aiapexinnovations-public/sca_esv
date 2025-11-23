const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const geminiService = require('./services/gemini');
const bunnycdnService = require('./services/bunnycdn');

const app = express();
const PORT = process.env.PORT || 3000;

// Create temp directory if it doesn't exist
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// CORS configuration - allow requests from WordPress
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'upload-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Main image upload and processing endpoint
app.post('/api/upload-and-process', upload.single('image'), async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    console.log('Image uploaded to temp folder:', req.file.path);

    // Get additional parameters from request
    const { prompt, operation } = req.body;

    // Step 2: Send image to Gemini Pro AI
    console.log('Sending image to Gemini Pro AI...');
    const aiProcessedImage = await geminiService.processImage(
      req.file.path,
      prompt || 'Enhance this image for virtual try-on',
      operation || 'enhance'
    );

    if (!aiProcessedImage) {
      throw new Error('Failed to process image with Gemini AI');
    }

    console.log('Image processed by Gemini AI');

    // Step 3: Upload AI-generated image to BunnyCDN
    console.log('Uploading to BunnyCDN...');
    const cdnUrl = await bunnycdnService.uploadImage(
      aiProcessedImage.data,
      aiProcessedImage.filename,
      aiProcessedImage.mimeType
    );

    console.log('Image uploaded to BunnyCDN:', cdnUrl);

    // Clean up temporary files
    try {
      fs.unlinkSync(req.file.path);
      if (aiProcessedImage.tempPath && fs.existsSync(aiProcessedImage.tempPath)) {
        fs.unlinkSync(aiProcessedImage.tempPath);
      }
    } catch (cleanupError) {
      console.error('Cleanup error:', cleanupError);
    }

    // Step 4: Return the CDN URL to the original requester
    res.json({
      success: true,
      message: 'Image processed successfully',
      data: {
        originalImage: req.file.originalname,
        cdnUrl: cdnUrl,
        processedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error processing image:', error);

    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process image',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size too large. Maximum size is 10MB'
      });
    }
  }

  res.status(500).json({
    success: false,
    error: error.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Swiss Tryon Backend Server running on port ${PORT}`);
  console.log(`Temp directory: ${tempDir}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
