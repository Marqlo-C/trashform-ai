import React, { useState } from 'react';
import { Header } from './components/Header';
import { ImageUpload } from './components/ImageUpload';
import { RecyclingInfo } from './components/RecyclingInfo';
import { HowItWorks } from './components/HowItWorks';
import { Leaf, Heart, Recycle } from 'lucide-react';

function App() {
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleImageUpload = (file) => {
    setUploadedFile(file);
    // Here you would typically send the file to your backend
    console.log('File uploaded:', file.name);
    
    // Simulate API call to backend for image recognition
    // In production, you would make an actual API call here
    setTimeout(() => {
      console.log('Image processed by AI backend');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-700 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-blue-500/20"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-20 right-20 w-48 h-48 bg-cyan-300/20 rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-blue-300/30 rounded-full blur-lg"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
                <Leaf className="w-8 h-8 text-cyan-200" />
              </div>
              <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent">
                Trashform
              </h1>
              <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
                <Leaf className="w-8 h-8 text-cyan-200" />
              </div>
            </div>
            <p className="text-xl md:text-2xl text-cyan-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Revolutionizing recycling with artificial intelligence. 
              Identify materials, get recycling guidance, and make a positive environmental impact.
            </p>

          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="py-16 bg-gradient-to-r from-white via-cyan-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ImageUpload onImageUpload={handleImageUpload} />
        </div>
      </section>

      <HowItWorks />
      <RecyclingInfo />

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-800 via-gray-800 to-slate-900 text-white py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/20 to-blue-900/20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full shadow-lg">
                <Recycle className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Trashform
              </h3>
            </div>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Building a sustainable future through intelligent waste management and recycling solutions.
            </p>

          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;