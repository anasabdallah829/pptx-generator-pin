import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { Upload, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';

interface TemplateUploadProps {
  onUpload: (slideAnalysis: any) => void;
  onProcessingStart: (status: any) => void;
  onProcessingComplete: (status: any) => void;
  onError: (error: string) => void;
}

const TemplateUpload: React.FC<TemplateUploadProps> = ({ 
  onUpload, 
  onProcessingStart, 
  onProcessingComplete, 
  onError 
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
      setFile(file);
      setErrorMessage(null);
      setUploadStatus('idle');
    } else {
      setErrorMessage('Please select a valid PowerPoint file (.pptx)');
      setUploadStatus('error');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx']
    },
    multiple: false
  });

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('uploading');
    setErrorMessage(null);

    onProcessingStart({
      message: 'Analyzing PowerPoint template...',
      progress: 0
    });

    let progressInterval: number | null = null;

    try {
      const formData = new FormData();
      formData.append('pptx_file', file);

      // Simulate progress
      progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            if (progressInterval) clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await axios.post('http://localhost:5000/api/upload_pptx', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(progress);
          }
        }
      });

      if (progressInterval) clearInterval(progressInterval);
      setUploadProgress(100);
      setUploadStatus('success');
      
      onProcessingComplete({
        message: 'Template analyzed successfully!',
        progress: 100,
        details: [
          { message: `Found ${response.data.image_placeholders?.length || 0} image placeholders`, type: 'success' },
          { message: `Found ${response.data.text_placeholders?.length || 0} text placeholders`, type: 'success' },
          { message: `Found ${response.data.title_placeholders?.length || 0} title placeholders`, type: 'success' }
        ]
      });

      onUpload(response.data);
      
      // Reset after success
      setTimeout(() => {
        setUploadStatus('idle');
        setUploadProgress(0);
      }, 2000);

    } catch (error: any) {
      if (progressInterval) clearInterval(progressInterval);
      setUploadStatus('error');
      const errorMsg = error.response?.data?.error || 'Failed to upload template. Please try again.';
      setErrorMessage(errorMsg);
      onError(errorMsg);
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadStatus('idle');
    setUploadProgress(0);
    setErrorMessage(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      {/* File Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer hover:border-blue-400 hover:bg-blue-50 ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        } ${isDragReject ? 'border-red-500 bg-red-50' : ''}`}
      >
        <input {...getInputProps()} />
        
        {!file ? (
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              {isDragActive ? (
                <Upload className="w-8 h-8 text-blue-500" />
              ) : (
                <FileText className="w-8 h-8 text-gray-400" />
              )}
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragActive ? 'Drop your PowerPoint file here' : 'Drag & drop your PowerPoint template'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                or click to browse files
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Supports .pptx files only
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
        <div className="flex items-center gap-3">
          <Button
            onClick={handleUpload}
            disabled={isUploading}
            className="flex-1"
            size="lg"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Template...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Analyze Template
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={removeFile}
            disabled={isUploading}
            size="lg"
          >
            Remove
          </Button>
        </div>
      )}

      {/* Progress Bar */}
      {isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Uploading...</span>
            <span>{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} className="w-full" />
        </div>
      )}

      {/* Success Message */}
      {uploadStatus === 'success' && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Template uploaded and analyzed successfully! You can now configure settings and process images.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default TemplateUpload;
