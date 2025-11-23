import React, { useState } from 'react';
import axios from 'axios';
import './ImageUploader.css';

const ImageUploader = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];

    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
      setError(null);
      setResult(null);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Create form data
      const formData = new FormData();
      formData.append('image', selectedFile);

      // Upload to backend
      const response = await axios.post('/api/images/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload progress: ${percentCompleted}%`);
        }
      });

      if (response.data.success) {
        setResult(response.data.data);
        console.log('Upload successful:', response.data.data);
      } else {
        setError(response.data.error || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to upload image');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="image-uploader">
      <div className="upload-card">
        {!result ? (
          <>
            <div className="upload-area">
              {!preview ? (
                <label className="file-input-label">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="file-input"
                  />
                  <div className="upload-placeholder">
                    <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p>Click to select an image</p>
                    <span className="file-info">JPEG, PNG, GIF, or WebP (max 10MB)</span>
                  </div>
                </label>
              ) : (
                <div className="preview-container">
                  <img src={preview} alt="Preview" className="preview-image" />
                  <div className="preview-overlay">
                    <button onClick={handleReset} className="btn btn-secondary">
                      Change Image
                    </button>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {selectedFile && !loading && (
              <div className="file-details">
                <p><strong>File:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!selectedFile || loading}
              className="btn btn-primary"
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Processing...
                </>
              ) : (
                'Upload & Process with AI'
              )}
            </button>
          </>
        ) : (
          <div className="result-container">
            <h2 className="result-title">Processing Complete!</h2>

            <div className="result-image-container">
              <img src={result.cdnUrl} alt="AI Processed" className="result-image" />
            </div>

            <div className="result-details">
              <div className="detail-item">
                <strong>CDN URL:</strong>
                <a href={result.cdnUrl} target="_blank" rel="noopener noreferrer" className="cdn-link">
                  {result.cdnUrl}
                </a>
              </div>

              <div className="detail-item">
                <strong>AI Analysis:</strong>
                <p className="ai-analysis">{result.aiAnalysis}</p>
              </div>

              <div className="detail-item">
                <strong>Original File:</strong> {result.originalFileName}
              </div>

              <div className="detail-item">
                <strong>Processed File:</strong> {result.processedFileName}
              </div>
            </div>

            <button onClick={handleReset} className="btn btn-primary">
              Upload Another Image
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
