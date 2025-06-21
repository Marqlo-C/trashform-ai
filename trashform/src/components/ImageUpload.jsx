import React, { useState, useRef } from 'react';
import { Upload, Camera, Image as ImageIcon, CheckCircle, AlertCircle } from 'lucide-react';

export const ImageUpload = ({ onImageUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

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
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result);
        setIsProcessing(true);
        
        // Simulate processing time
        setTimeout(() => {
          setIsProcessing(false);
          onImageUpload(file);
        }, 2000);
      };
      reader.readAsDataURL(file);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-700 to-blue-700 bg-clip-text text-transparent mb-2">
          Upload Your Item
        </h2>
        <p className="text-gray-600">Take a photo or upload an image to identify the recyclable materials</p>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          dragActive
            ? 'border-cyan-500 bg-gradient-to-br from-cyan-50 to-blue-50 scale-105 shadow-lg'
            : uploadedImage
            ? 'border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50 shadow-md'
            : 'border-gray-300 hover:border-cyan-400 hover:bg-gradient-to-br hover:from-cyan-50 hover:to-blue-50 hover:shadow-md'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />

        {uploadedImage ? (
          <div className="space-y-4">
            <div className="relative inline-block">
              <img
                src={uploadedImage}
                alt="Uploaded item"
                className="max-w-full max-h-64 mx-auto rounded-lg shadow-lg border border-white/50"
              />
              {isProcessing && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                  <div className="bg-white rounded-full p-3 shadow-lg">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
                  </div>
                </div>
              )}
            </div>
            
            {isProcessing ? (
              <div className="flex items-center justify-center space-x-2 text-cyan-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600"></div>
                <span className="font-medium">Analyzing your item...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2 text-cyan-600">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Ready for analysis!</span>
              </div>
            )}
            
            <button
              onClick={onButtonClick}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Different Image
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="p-4 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-full shadow-md">
                <ImageIcon className="w-12 h-12 text-cyan-600" />
              </div>
            </div>
            
            <div>
              <p className="text-xl font-semibold text-gray-700 mb-2">
                Drop your image here, or click to browse
              </p>
              <p className="text-gray-500 mb-4">
                Supports: JPG, PNG, GIF up to 10MB
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onButtonClick}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Upload className="w-5 h-5 mr-2" />
                Choose File
              </button>
              
              <button
                onClick={onButtonClick}
                className="inline-flex items-center px-6 py-3 bg-white text-cyan-600 border-2 border-cyan-600 rounded-lg hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transform hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Camera className="w-5 h-5 mr-2" />
                Take Photo
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 shadow-sm">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Tips for better recognition:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>Ensure good lighting and clear focus</li>
              <li>Center the item in the frame</li>
              <li>Avoid shadows and reflections</li>
              <li>Clean the item surface if possible</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};