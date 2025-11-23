import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Image Processor</h1>
        <p>Upload an image to process it with Gemini AI</p>
      </header>
      <main className="App-main">
        <ImageUploader />
      </main>
    </div>
  );
}

export default App;
