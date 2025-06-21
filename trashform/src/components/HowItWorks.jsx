import React from 'react';
import { Upload, Search, Recycle, CheckCircle } from 'lucide-react';

export const HowItWorks = () => {
  const steps = [
    {
      icon: Upload,
      title: 'Upload Image',
      description: 'Take a photo or upload an image of the item you want to recycle',
      color: 'bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-600',
      borderColor: 'border-blue-200'
    },
    {
      icon: Search,
      title: 'AI Analysis',
      description: 'Our advanced AI analyzes the image to identify materials and composition',
      color: 'bg-gradient-to-br from-cyan-100 to-teal-100 text-cyan-600',
      borderColor: 'border-cyan-200'
    },
    {
      icon: Recycle,
      title: 'Get Instructions',
      description: 'Receive detailed recycling instructions and nearby facility locations',
      color: 'bg-gradient-to-br from-teal-100 to-emerald-100 text-teal-600',
      borderColor: 'border-teal-200'
    },
    {
      icon: CheckCircle,
      title: 'Make Impact',
      description: 'Follow the guidance and contribute to environmental sustainability',
      color: 'bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-600',
      borderColor: 'border-emerald-200'
    }
  ];

  return (
    <div className="py-16 bg-gradient-to-br from-white via-slate-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-700 to-blue-700 bg-clip-text text-transparent mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our simple 4-step process makes recycling easy and accessible for everyone
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center group">
              <div className="relative mb-6">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${step.color} mb-4 shadow-md group-hover:shadow-lg transition-all duration-300 border ${step.borderColor}`}>
                  <step.icon className="w-8 h-8" />
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-cyan-200 to-blue-200 transform -translate-x-1/2"></div>
                )}
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md">
                  {index + 1}
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};