require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const imageRoutes = require('./routes/imageRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure temp directory exists
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
  console.log('📁 Created temp directory');
}

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/images', imageRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Image AI Processing Server',
    version: '1.0.0',
    endpoints: {
      upload: 'POST /api/images/upload',
      health: 'GET /api/images/health'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size too large. Maximum size is 10MB'
      });
    }
  }

  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 Server is running');
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  - POST http://localhost:${PORT}/api/images/upload`);
  console.log(`  - GET  http://localhost:${PORT}/api/images/health`);
  console.log('');
  console.log('⚠️  Make sure to configure your .env file with:');
  console.log('  - GEMINI_API_KEY');
  console.log('  - BUNNY_STORAGE_ZONE');
  console.log('  - BUNNY_ACCESS_KEY');
  console.log('  - BUNNY_CDN_HOSTNAME');
});

module.exports = app;
