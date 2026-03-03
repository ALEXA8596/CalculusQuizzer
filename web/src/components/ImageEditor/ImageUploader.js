/**
 * Image Uploader Component
 * Handles drag & drop and file selection for image upload
 */

import React, { useRef, useState } from 'react';
import { fileToBase64 } from '../../utils/imageRenderer';
import './ImageEditor.css';

const ImageUploader = ({ onImageLoad, currentImage }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = async (file) => {
    setError(null);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, GIF, etc.)');
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }
    
    try {
      const base64 = await fileToBase64(file);
      
      // Get image dimensions
      const img = new Image();
      img.onload = () => {
        onImageLoad({
          src: base64,
          width: img.width,
          height: img.height,
          regions: []
        });
      };
      img.src = base64;
    } catch (err) {
      setError('Failed to load image');
      console.error(err);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleClear = () => {
    onImageLoad(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-uploader">
      {!currentImage?.src ? (
        <div 
          className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            style={{ display: 'none' }}
          />
          <div className="upload-icon">📷</div>
          <p className="upload-text">
            Drag & drop an image here, or click to select
          </p>
          <p className="upload-hint">PNG, JPG, GIF up to 5MB</p>
        </div>
      ) : (
        <div className="image-preview-container">
          <img 
            src={currentImage.src} 
            alt="Uploaded" 
            className="uploaded-image-preview"
            style={{ maxWidth: '100%', maxHeight: '300px' }}
          />
          <div className="image-info">
            <span>{currentImage.width} × {currentImage.height}px</span>
            <button className="clear-image-btn" onClick={handleClear}>
              Remove Image
            </button>
          </div>
        </div>
      )}
      
      {error && <p className="upload-error">{error}</p>}
    </div>
  );
};

export default ImageUploader;
