import React from 'react';
import { CheckCircle, Loader, FileText, Calendar, Building, MapPin } from 'lucide-react';

interface ProcessingStatusProps {
  fileName: string;
  progress: number;
  extractedData: any;
}

export default function ProcessingStatus({ fileName, progress, extractedData }: ProcessingStatusProps) {
  const isComplete = progress === 100;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      <div className="flex items-center space-x-3">
        {isComplete ? (
          <CheckCircle className="w-6 h-6 text-green-500" />
        ) : (
          <Loader className="w-6 h-6 text-blue-500 animate-spin" />
        )}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {isComplete ? 'Processing Complete' : 'Processing Document'}
          </h3>
          <p className="text-sm text-gray-600">{fileName}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Progress</span>
          <span className="text-gray-900 font-medium">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Extracted Data Preview */}
      {extractedData && (
        <div className="border-t pt-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Extracted Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {extractedData.bid_number && (
              <div className="flex items-start space-x-3">
                <FileText className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Bid Number</p>
                  <p className="text-gray-600">{extractedData.bid_number}</p>
                </div>
              </div>
            )}
            
            {extractedData.department_name && (
              <div className="flex items-start space-x-3">
                <Building className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Department</p>
                  <p className="text-gray-600">{extractedData.department_name}</p>
                </div>
              </div>
            )}
            
            {extractedData.bid_date && (
              <div className="flex items-start space-x-3">
                <Calendar className="w-5 h-5 text-orange-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Bid Date</p>
                  <p className="text-gray-600">{new Date(extractedData.bid_date).toLocaleDateString()}</p>
                </div>
              </div>
            )}
            
            {extractedData.city && (
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-purple-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">City</p>
                  <p className="text-gray-600">{extractedData.city}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}