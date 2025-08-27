import React, { useState } from 'react';
import { Image, Type, Heading, Eye, EyeOff } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';

interface SlidePreviewProps {
  slideAnalysis: any;
}

const SlidePreview: React.FC<SlidePreviewProps> = ({ slideAnalysis }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [selectedPlaceholder, setSelectedPlaceholder] = useState<any>(null);

  if (!slideAnalysis) {
    return null;
  }

  const { slide_dimensions, image_placeholders, text_placeholders, title_placeholders } = slideAnalysis;
  const { width_inches, height_inches } = slide_dimensions;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Template Analysis</h3>
          <p className="text-sm text-gray-600">
            Slide dimensions: {width_inches.toFixed(2)}" × {height_inches.toFixed(2)}"
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowDetails(!showDetails)}
        >
          {showDetails ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
          {showDetails ? 'Hide Details' : 'Show Details'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center">
          <CardContent className="p-3">
            <div className="text-2xl font-bold text-red-600">{image_placeholders?.length || 0}</div>
            <div className="text-xs text-gray-600">Image Placeholders</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <div className="text-2xl font-bold text-blue-600">{text_placeholders?.length || 0}</div>
            <div className="text-xs text-gray-600">Text Placeholders</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <div className="text-2xl font-bold text-green-600">{title_placeholders?.length || 0}</div>
            <div className="text-xs text-gray-600">Title Placeholders</div>
          </CardContent>
        </Card>
      </div>

      {/* Slide Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Slide Layout Preview</CardTitle>
          <p className="text-sm text-gray-600">
            Visual representation of your template with placeholder positions
          </p>
        </CardHeader>
        <CardContent>
          <div className="relative bg-white border rounded-lg overflow-hidden">
            <div
              style={{
                width: '100%',
                paddingBottom: `${(height_inches / width_inches) * 100}%`,
                position: 'relative',
              }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                {/* Render all placeholders with proper styling */}
                {image_placeholders?.map((p: any, i: number) => (
                  <div
                    key={p.id}
                    style={{
                      position: 'absolute',
                      left: `${p.left_percent}%`,
                      top: `${p.top_percent}%`,
                      width: `${p.width_percent}%`,
                      height: `${p.height_percent}%`,
                      border: `2px dashed #ef4444`,
                      backgroundColor: '#ef444415',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: '#ef4444',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    className="hover:scale-105 hover:shadow-lg"
                    onClick={() => setSelectedPlaceholder(p)}
                    title={`Click to view details for Image ${i + 1}`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      <Image className="w-3 h-3" />
                      <span className="text-xs">Image {i + 1}</span>
                    </div>
                    <div className="text-xs opacity-75">
                      {Math.round(p.width_percent)}% × {Math.round(p.height_percent)}%
                    </div>
                  </div>
                ))}

                {text_placeholders?.map((p: any, i: number) => (
                  <div
                    key={p.id}
                    style={{
                      position: 'absolute',
                      left: `${p.left_percent}%`,
                      top: `${p.top_percent}%`,
                      width: `${p.width_percent}%`,
                      height: `${p.height_percent}%`,
                      border: `2px dashed #3b82f6`,
                      backgroundColor: '#3b82f615',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: '#3b82f6',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    className="hover:scale-105 hover:shadow-lg"
                    onClick={() => setSelectedPlaceholder(p)}
                    title={`Click to view details for Text ${i + 1}`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      <Type className="w-3 h-3" />
                      <span className="text-xs">Text {i + 1}</span>
                    </div>
                    <div className="text-xs opacity-75">
                      {Math.round(p.width_percent)}% × {Math.round(p.height_percent)}%
                    </div>
                  </div>
                ))}

                {title_placeholders?.map((p: any, i: number) => (
                  <div
                    key={p.id}
                    style={{
                      position: 'absolute',
                      left: `${p.left_percent}%`,
                      top: `${p.top_percent}%`,
                      width: `${p.width_percent}%`,
                      height: `${p.height_percent}%`,
                      border: `2px dashed #22c55e`,
                      backgroundColor: '#22c55e15',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: '#22c55e',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    className="hover:scale-105 hover:shadow-lg"
                    onClick={() => setSelectedPlaceholder(p)}
                    title={`Click to view details for Title ${i + 1}`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      <Heading className="w-3 h-3" />
                      <span className="text-xs">Title {i + 1}</span>
                    </div>
                    <div className="text-xs opacity-75">
                      {Math.round(p.width_percent)}% × {Math.round(p.height_percent)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Information */}
      {showDetails && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Placeholder Details</CardTitle>
            <p className="text-sm text-gray-600">
              Detailed information about each placeholder in your template
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Image Placeholders */}
              {image_placeholders && image_placeholders.length > 0 && (
                <div>
                  <h4 className="font-medium text-red-700 mb-2 flex items-center gap-2">
                    <Image className="w-4 h-4" />
                    Image Placeholders ({image_placeholders.length})
                  </h4>
                  <div className="grid gap-2">
                    {image_placeholders.map((p: any, i: number) => (
                      <div key={p.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-medium text-red-800">Image {i + 1}</span>
                            <div className="text-sm text-red-600">
                              Position: {p.left_percent.toFixed(1)}%, {p.top_percent.toFixed(1)}%
                            </div>
                            <div className="text-sm text-red-600">
                              Size: {p.width_percent.toFixed(1)}% × {p.height_percent.toFixed(1)}%
                            </div>
                          </div>
                          <Badge variant="outline" className="text-red-600 border-red-300">
                            {p.type === 'regular_image' ? 'Regular Image' : 'Picture Placeholder'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Text Placeholders */}
              {text_placeholders && text_placeholders.length > 0 && (
                <div>
                  <h4 className="font-medium text-blue-700 mb-2 flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    Text Placeholders ({text_placeholders.length})
                  </h4>
                  <div className="grid gap-2">
                    {text_placeholders.map((p: any, i: number) => (
                      <div key={p.id} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-medium text-blue-800">Text {i + 1}</span>
                            <div className="text-sm text-blue-600">
                              Position: {p.left_percent.toFixed(1)}%, {p.top_percent.toFixed(1)}%
                            </div>
                            <div className="text-sm text-blue-600">
                              Size: {p.width_percent.toFixed(1)}% × {p.height_percent.toFixed(1)}%
                            </div>
                          </div>
                          <Badge variant="outline" className="text-blue-600 border-blue-300">
                            Text Content
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Title Placeholders */}
              {title_placeholders && title_placeholders.length > 0 && (
                <div>
                  <h4 className="font-medium text-green-700 mb-2 flex items-center gap-2">
                    <Heading className="w-4 h-4" />
                    Title Placeholders ({title_placeholders.length})
                  </h4>
                  <div className="grid gap-2">
                    {title_placeholders.map((p: any, i: number) => (
                      <div key={p.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-medium text-green-800">Title {i + 1}</span>
                            <div className="text-sm text-green-600">
                              Position: {p.left_percent.toFixed(1)}%, {p.top_percent.toFixed(1)}%
                            </div>
                            <div className="text-sm text-green-600">
                              Size: {p.width_percent.toFixed(1)}% × {p.height_percent.toFixed(1)}%
                            </div>
                          </div>
                          <Badge variant="outline" className="text-green-600 border-green-300">
                            Slide Title
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selected Placeholder Details Modal */}
      {selectedPlaceholder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Placeholder Details</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedPlaceholder(null)}
              >
                ×
              </Button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="font-medium">Type:</span>
                <Badge variant="outline" className="ml-2">
                  {selectedPlaceholder.type === 'regular_image' ? 'Regular Image' : 'Picture Placeholder'}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Position:</span>
                <div className="text-sm text-gray-600 ml-2">
                  Left: {selectedPlaceholder.left_percent.toFixed(1)}%, Top: {selectedPlaceholder.top_percent.toFixed(1)}%
                </div>
              </div>
              <div>
                <span className="font-medium">Size:</span>
                <div className="text-sm text-gray-600 ml-2">
                  Width: {selectedPlaceholder.width_percent.toFixed(1)}%, Height: {selectedPlaceholder.height_percent.toFixed(1)}%
                </div>
              </div>
              {selectedPlaceholder.rotation && (
                <div>
                  <span className="font-medium">Rotation:</span>
                  <span className="ml-2">{selectedPlaceholder.rotation}°</span>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setSelectedPlaceholder(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SlidePreview;
