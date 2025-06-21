import React from 'react';
import { Recycle, TreePine, Droplets, Zap } from 'lucide-react';

export const RecyclingInfo = () => {
  const stats = [
    {
      icon: Recycle,
      title: 'Items Processed',
      value: '2,847',
      description: 'Successfully identified and categorized',
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50'
    },
    {
      icon: TreePine,
      title: 'Trees Saved',
      value: '156',
      description: 'Through proper recycling practices',
      gradient: 'from-cyan-500 to-teal-500',
      bgGradient: 'from-cyan-50 to-teal-50'
    },
    {
      icon: Droplets,
      title: 'Water Conserved',
      value: '12,440L',
      description: 'By reducing waste production',
      gradient: 'from-teal-500 to-emerald-500',
      bgGradient: 'from-teal-50 to-emerald-50'
    },
    {
      icon: Zap,
      title: 'Energy Saved',
      value: '8,920 kWh',
      description: 'Through efficient recycling processes',
      gradient: 'from-emerald-500 to-green-500',
      bgGradient: 'from-emerald-50 to-green-50'
    }
  ];

  return (
    <div className="bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-100 py-16 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-200/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-700 to-blue-700 bg-clip-text text-transparent mb-4">
            Making a Difference Together
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our AI-powered recycling assistant helps identify materials and provides guidance 
            for proper disposal, contributing to a more sustainable future.
          </p>
        </div>


      </div>
    </div>
  );
};