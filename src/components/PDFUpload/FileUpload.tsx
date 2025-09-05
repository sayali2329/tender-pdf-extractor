import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export default function FileUpload({ onFileSelect, isProcessing }: FileUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Please upload a PDF file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('File size must be less than 10MB');
        return;
      }
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    disabled: isProcessing
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
          ${isDragActive && !isDragReject 
            ? 'border-blue-400 bg-blue-50' 
            : isDragReject 
            ? 'border-red-400 bg-red-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-4">
          {isDragReject ? (
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto" />
          ) : (
            <div className="relative">
              <Upload className="w-16 h-16 text-gray-400 mx-auto" />
              {isDragActive && (
                <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-20" />
              )}
            </div>
          )}
          
          <div>
            <p className="text-xl font-semibold text-gray-900 mb-2">
              {isDragActive 
                ? isDragReject 
                  ? 'Only PDF files are allowed'
                  : 'Drop your PDF here'
                : 'Upload PDF Document'
              }
            </p>
            <p className="text-gray-600">
              {isProcessing 
                ? 'Processing your document...'
                : 'Drag and drop your PDF file here, or click to browse'
              }
            </p>
          </div>

          <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <FileText className="w-4 h-4" />
              <span>PDF only</span>
            </div>
            <div className="w-1 h-1 bg-gray-400 rounded-full" />
            <span>Max 10MB</span>
          </div>
        </div>
        
        {isProcessing && (
          <div className="absolute inset-0 bg-white bg-opacity-80 rounded-2xl flex items-center justify-center">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
              <span className="text-lg font-medium text-gray-900">Processing...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}