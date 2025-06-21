import React from 'react';
import { Recycle, Leaf } from 'lucide-react';

export const Header = () => {
  return (
    <header className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 shadow-xl relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-teal-500/10 to-blue-500/10"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
              <Recycle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Trashform</h1>
              <p className="text-cyan-200 text-sm">Smart Recycling Assistant</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-cyan-200">
            <Leaf className="w-5 h-5" />
            <span className="text-sm font-medium">Saving the Planet, One Item at a Time</span>
          </div>
        </div>
      </div>
    </header>
  );
};