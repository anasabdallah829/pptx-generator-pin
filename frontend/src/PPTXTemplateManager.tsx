import React, { useState } from 'react';
import TemplateUpload from './TemplateUpload';
import ImageUpload from './ImageUpload';
import SlidePreview from './SlidePreview';
import SettingsPanel from './SettingsPanel';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

interface ProcessingStatus {
  isProcessing: boolean;
  progress: number;
  message: string;
  details: Array<{ message: string; type: 'info' | 'success' | 'warning' | 'error' }>;
}

const PPTXTemplateManager: React.FC = () => {
    const [slideAnalysis, setSlideAnalysis] = useState<any>(null);
    const [placeholdersConfig, setPlaceholdersConfig] = useState<any>({});
    const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>({
        isProcessing: false,
        progress: 0,
        message: '',
        details: []
    });
    const [error, setError] = useState<string | null>(null);

    const handleProcessingStart = (status: Partial<ProcessingStatus>) => {
        setProcessingStatus(prev => ({ ...prev, ...status, isProcessing: true }));
        setError(null);
    };

    const handleProcessingComplete = (status: Partial<ProcessingStatus>) => {
        setProcessingStatus(prev => ({ ...prev, ...status, isProcessing: false }));
    };

    const handleError = (errorMessage: string) => {
        setError(errorMessage);
        setProcessingStatus(prev => ({ ...prev, isProcessing: false }));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
            <div className="container mx-auto max-w-7xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold text-gray-900 mb-4">
                        PPTX Template Manager
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Streamline your PowerPoint presentations by automatically inserting images from organized folders into your template.
                    </p>
                    <div className="flex justify-center gap-2 mt-4">
                        <Badge variant="secondary">PowerPoint Automation</Badge>
                        <Badge variant="secondary">Batch Processing</Badge>
                        <Badge variant="secondary">Template Management</Badge>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <Alert className="mb-6 border-red-200 bg-red-50">
                        <AlertDescription className="text-red-800">
                            {error}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Processing Status */}
                {processingStatus.isProcessing && (
                    <Card className="mb-6 border-blue-200 bg-blue-50">
                        <CardHeader>
                            <CardTitle className="text-blue-800">Processing...</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
                                    <span className="text-blue-700">{processingStatus.message}</span>
                                </div>
                                {processingStatus.details.length > 0 && (
                                    <div className="space-y-1">
                                        {processingStatus.details.map((detail, index) => (
                                            <div key={index} className={`text-sm ${
                                                detail.type === 'error' ? 'text-red-600' :
                                                detail.type === 'warning' ? 'text-yellow-600' :
                                                detail.type === 'success' ? 'text-green-600' :
                                                'text-blue-600'
                                            }`}>
                                                {detail.message}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Template Upload & Preview */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>1. Upload PowerPoint Template</CardTitle>
                                <p className="text-sm text-gray-600">
                                    Upload your PowerPoint template file (.pptx) to analyze placeholders and layout.
                                </p>
                            </CardHeader>
                            <CardContent>
                                <TemplateUpload 
                                    onUpload={setSlideAnalysis} 
                                    onProcessingStart={handleProcessingStart}
                                    onProcessingComplete={handleProcessingComplete}
                                    onError={handleError}
                                />
                            </CardContent>
                        </Card>

                        {slideAnalysis && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>2. Template Analysis</CardTitle>
                                    <p className="text-sm text-gray-600">
                                        Preview your template layout and configure placeholder settings.
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    <SlidePreview slideAnalysis={slideAnalysis} />
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Right Column - Settings & Image Upload */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>3. Configure Settings</CardTitle>
                                <p className="text-sm text-gray-600">
                                    Customize how images and text are processed and placed.
                                </p>
                            </CardHeader>
                            <CardContent>
                                <SettingsPanel 
                                    slideAnalysis={slideAnalysis}
                                    placeholdersConfig={placeholdersConfig}
                                    onConfigChange={setPlaceholdersConfig}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>4. Process Images</CardTitle>
                                <p className="text-sm text-gray-600">
                                    Upload a ZIP file containing organized folders of images to process.
                                </p>
                            </CardHeader>
                            <CardContent>
                                <ImageUpload 
                                    placeholdersConfig={placeholdersConfig}
                                    slideAnalysis={slideAnalysis}
                                    onProcessingStart={handleProcessingStart}
                                    onProcessingComplete={handleProcessingComplete}
                                    onError={handleError}
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Footer */}
                <Separator className="my-8" />
                <div className="text-center text-gray-500 text-sm">
                    <p>PPTX Template Manager - Streamline your presentation workflow</p>
                </div>
            </div>
        </div>
    );
};

export default PPTXTemplateManager;