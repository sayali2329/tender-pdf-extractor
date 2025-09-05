import { useState } from 'react';
import FileUpload from './FileUpload';
import ProcessingStatus from './ProcessingStatus';
import { EnhancedPDFExtractor } from '../../services/enhancedPDFExtractor';
import toast from 'react-hot-toast';

interface PDFUploadPageProps {
  user: any;
  onUploadComplete: () => void;
}

export default function PDFUploadPage({ user, onUploadComplete }: PDFUploadPageProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<any>(null);

  const handleFileSelect = async (file: File) => {
    setCurrentFile(file);
    setIsProcessing(true);
    setProgress(0);
    setExtractedData(null);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      const result = await EnhancedPDFExtractor.processFile(file, user.id);
      
      clearInterval(progressInterval);
      setProgress(100);

      if (result.success) {
        setExtractedData(result.data);
        toast.success('PDF processed successfully!');
        setTimeout(() => {
          onUploadComplete();
        }, 2000);
      } else {
        toast.error(result.error || 'Failed to process PDF');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsProcessing(false);
      setCurrentFile(null);
      setTimeout(() => {
        setProgress(0);
        setExtractedData(null);
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Upload PDF Document</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload your tender or bidding document and let our system extract all the relevant information automatically.
          </p>
        </div>

        <div className="space-y-8">
          <FileUpload onFileSelect={handleFileSelect} isProcessing={isProcessing} />
          
          {(isProcessing || progress > 0) && (
            <ProcessingStatus 
              fileName={currentFile?.name || ''}
              progress={progress}
              extractedData={extractedData}
            />
          )}
        </div>
      </div>
    </div>
  );
}