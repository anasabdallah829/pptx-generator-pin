import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { Upload, AlertCircle, CheckCircle, Loader2, Download, FolderOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';

interface ImageUploadProps {
  placeholdersConfig: any;
  slideAnalysis: any;
  onProcessingStart: (status: any) => void;
  onProcessingComplete: (status: any) => void;
  onError: (error: string) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ 
  placeholdersConfig, 
  slideAnalysis,
  onProcessingStart, 
  onProcessingComplete, 
  onError 
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && file.type === 'application/zip') {
      setFile(file);
      setErrorMessage(null);
      setProcessingStatus('idle');
      setDownloadUrl(null);
    } else {
      setErrorMessage('Please select a valid ZIP file (.zip)');
      setProcessingStatus('error');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/zip': ['.zip']
    },
    multiple: false
  });

  const handleProcess = async () => {
    if (!file || !slideAnalysis) {
      onError('Please upload a template first and then a ZIP file with images.');
      return;
    }

    setIsProcessing(true);
    setProcessingProgress(0);
    setProcessingStatus('processing');
    setErrorMessage(null);

    onProcessingStart({
      message: 'Processing images and generating presentation...',
      progress: 0
    });

    let progressInterval: number | null = null;

    try {
      const formData = new FormData();
      formData.append('zip_file', file);
      
      // Add placeholder configuration if available
      if (Object.keys(placeholdersConfig).length > 0) {
        Object.entries(placeholdersConfig).forEach(([key, value]) => {
          formData.append(key, String(value));
        });
      }

      // Simulate progress
      progressInterval = setInterval(() => {
        setProcessingProgress(prev => {
          if (prev >= 85) {
            if (progressInterval) clearInterval(progressInterval);
            return 85;
          }
          return prev + 5;
        });
      }, 300);

      const response = await axios.post('http://localhost:5000/api/process_files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'blob',
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setProcessingProgress(Math.min(85, progress));
          }
        }
      });

      if (progressInterval) clearInterval(progressInterval);
      setProcessingProgress(100);
      setProcessingStatus('success');

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      setDownloadUrl(url);

      onProcessingComplete({
        message: 'Presentation generated successfully!',
        progress: 100,
        details: [
          { message: 'Images processed and inserted into template', type: 'success' },
          { message: 'New slides created for each folder', type: 'success' },
          { message: 'Ready for download', type: 'success' }
        ]
      });

    } catch (error: any) {
      if (progressInterval) clearInterval(progressInterval);
      setProcessingStatus('error');
      const errorMsg = error.response?.data?.error || 'Failed to process images. Please try again.';
      setErrorMessage(errorMsg);
      onError(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `PowerPoint_Updated_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.pptx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const removeFile = () => {
    setFile(null);
    setProcessingStatus('idle');
    setProcessingProgress(0);
    setErrorMessage(null);
    setDownloadUrl(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isReadyToProcess = file && slideAnalysis;

  return (
    <div className="space-y-4">
      {/* Requirements Check */}
      {!slideAnalysis && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            Please upload a PowerPoint template first to analyze placeholders.
          </AlertDescription>
        </Alert>
      )}

      {/* File Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer hover:border-blue-400 hover:bg-blue-50 ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        } ${isDragReject ? 'border-red-500 bg-red-50' : ''} ${
          !slideAnalysis ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        onClick={!slideAnalysis ? undefined : undefined}
      >
        <input {...getInputProps()} disabled={!slideAnalysis} />
        
        {!file ? (
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              {isDragActive ? (
                <Upload className="w-8 h-8 text-blue-500" />
              ) : (
                <FolderOpen className="w-8 h-8 text-gray-400" />
              )}
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragActive ? 'Drop your ZIP file here' : 'Drag & drop ZIP file with image folders'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                or click to browse files
              </p>
              <p className="text-xs text-gray-400 mt-2">
                ZIP should contain folders, each with images for a slide
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900">{file.name}</p>
              <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
              <Badge variant="secondary" className="mt-2">
                ZIP Archive
              </Badge>
            </div>
          </div>
        )}
      </div>

      {/* Error Display */}
      {errorMessage && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {errorMessage}
          </AlertDescription>
        </Alert>
      )}

      {/* File Actions */}
      {file && (
        <div className="space-y-3">
          <Button
            onClick={handleProcess}
            disabled={isProcessing || !isReadyToProcess}
            className="w-full"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing Images...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Process Images & Generate Presentation
              </>
            )}
          </Button>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={removeFile}
              disabled={isProcessing}
              className="flex-1"
            >
              Remove
            </Button>
            
            {downloadUrl && (
              <Button
                onClick={handleDownload}
                className="flex-1"
                variant="default"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PPTX
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Progress Bar */}
      {isProcessing && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Processing...</span>
            <span>{processingProgress}%</span>
          </div>
          <Progress value={processingProgress} className="w-full" />
        </div>
      )}

      {/* Success Message */}
      {processingStatus === 'success' && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Presentation generated successfully! Click the download button to get your file.
          </AlertDescription>
        </Alert>
      )}

      {/* Instructions */}
      <div className="text-xs text-gray-500 space-y-1">
        <p><strong>Instructions:</strong></p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Create a ZIP file containing folders</li>
          <li>Each folder should contain images for one slide</li>
          <li>Images will be automatically inserted into placeholders</li>
          <li>Folder names will become slide titles</li>
        </ul>
      </div>
    </div>
  );
};

export default ImageUpload;
