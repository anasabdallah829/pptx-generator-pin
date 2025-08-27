import React, { useState, useEffect, useCallback } from 'react';
import { Settings, Image, Type, Heading, Save, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface SettingsPanelProps {
  slideAnalysis: any;
  placeholdersConfig: any;
  onConfigChange: (config: any) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  slideAnalysis, 
  placeholdersConfig, 
  onConfigChange 
}) => {
  const [localConfig, setLocalConfig] = useState<any>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setLocalConfig(placeholdersConfig);
  }, [placeholdersConfig]);

  useEffect(() => {
    const hasUnsavedChanges = JSON.stringify(localConfig) !== JSON.stringify(placeholdersConfig);
    setHasChanges(hasUnsavedChanges);
  }, [localConfig, placeholdersConfig]);

  const handleConfigChange = (key: string, value: any) => {
    setLocalConfig((prev: any) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    onConfigChange(localConfig);
    setHasChanges(false);
  };

  const handleReset = () => {
    setLocalConfig(placeholdersConfig);
    setHasChanges(false);
  };

  const getDefaultConfig = useCallback(() => {
    const config: any = {
      // General settings
      autoResizeImages: true,
      maintainAspectRatio: true,
      imageQuality: 'high',
      textAutoFit: true,
      
      // Image processing
      maxImageWidth: 800,
      maxImageHeight: 600,
      imageFormat: 'auto',
      
      // Text processing
      textFontSize: 'auto',
      textColor: 'auto',
      textAlignment: 'left',
      
      // Layout settings
      slideSpacing: 0,
      placeholderPadding: 5,
      
      // Advanced settings
      enableImageCompression: true,
      compressionQuality: 85,
      preserveMetadata: false
    };

    // Add placeholder-specific settings if slide analysis is available
    if (slideAnalysis) {
      if (slideAnalysis.image_placeholders) {
        slideAnalysis.image_placeholders.forEach((placeholder: any, index: number) => {
          config[`image_${index}_enabled`] = true;
          config[`image_${index}_priority`] = index + 1;
        });
      }
      
      if (slideAnalysis.text_placeholders) {
        slideAnalysis.text_placeholders.forEach((placeholder: any, index: number) => {
          config[`text_${index}_enabled`] = true;
          config[`text_${index}_content`] = '';
        });
      }
      
      if (slideAnalysis.title_placeholders) {
        slideAnalysis.title_placeholders.forEach((placeholder: any, index: number) => {
          config[`title_${index}_enabled`] = true;
          config[`title_${index}_style`] = 'default';
        });
      }
    }

    return config;
  }, [slideAnalysis]);

  const initializeConfig = useCallback(() => {
    const defaultConfig = getDefaultConfig();
    const mergedConfig = { ...defaultConfig, ...localConfig };
    setLocalConfig(mergedConfig);
    onConfigChange(mergedConfig);
  }, [getDefaultConfig, localConfig, onConfigChange]);

  useEffect(() => {
    if (slideAnalysis && Object.keys(localConfig).length === 0) {
      initializeConfig();
    }
  }, [slideAnalysis, initializeConfig, localConfig]);

  if (!slideAnalysis) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Configuration Settings
          </CardTitle>
          <p className="text-sm text-gray-600">
            Upload a template to configure placeholder settings
          </p>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500 py-8">
            <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Template analysis required to configure settings</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Configuration Settings</h3>
          <p className="text-sm text-gray-600">
            Customize how your template is processed
          </p>
        </div>
        <div className="flex gap-2">
          {hasChanges && (
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          )}
          <Button 
            size="sm" 
            onClick={handleSave}
            disabled={!hasChanges}
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">General Settings</CardTitle>
          <p className="text-sm text-gray-600">
            Basic configuration for image and text processing
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="autoResizeImages">Auto-resize Images</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  id="autoResizeImages"
                  checked={localConfig.autoResizeImages || false}
                  onCheckedChange={(checked) => handleConfigChange('autoResizeImages', checked)}
                />
                <span className="text-sm text-gray-600">Automatically resize images to fit placeholders</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maintainAspectRatio">Maintain Aspect Ratio</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  id="maintainAspectRatio"
                  checked={localConfig.maintainAspectRatio || false}
                  onCheckedChange={(checked) => handleConfigChange('maintainAspectRatio', checked)}
                />
                <span className="text-sm text-gray-600">Keep image proportions when resizing</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="imageQuality">Image Quality</Label>
              <Select
                value={localConfig.imageQuality || 'high'}
                onValueChange={(value) => handleConfigChange('imageQuality', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (Fast)</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High (Slow)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="textAutoFit">Auto-fit Text</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  id="textAutoFit"
                  checked={localConfig.textAutoFit || false}
                  onCheckedChange={(checked) => handleConfigChange('textAutoFit', checked)}
                />
                <span className="text-sm text-gray-600">Automatically adjust text size to fit</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Image Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Image className="w-4 h-4" />
            Image Processing
          </CardTitle>
          <p className="text-sm text-gray-600">
            Configure how images are processed and inserted
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxImageWidth">Max Width (px)</Label>
              <Input
                id="maxImageWidth"
                type="number"
                value={localConfig.maxImageWidth || 800}
                onChange={(e) => handleConfigChange('maxImageWidth', parseInt(e.target.value))}
                min="100"
                max="2000"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maxImageHeight">Max Height (px)</Label>
              <Input
                id="maxImageHeight"
                type="number"
                value={localConfig.maxImageHeight || 600}
                onChange={(e) => handleConfigChange('maxImageHeight', parseInt(e.target.value))}
                min="100"
                max="2000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageFormat">Image Format</Label>
            <Select
              value={localConfig.imageFormat || 'auto'}
              onValueChange={(value) => handleConfigChange('imageFormat', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto-detect</SelectItem>
                <SelectItem value="jpeg">JPEG</SelectItem>
                <SelectItem value="png">PNG</SelectItem>
                <SelectItem value="webp">WebP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="enableImageCompression">Enable Compression</Label>
            <div className="flex items-center space-x-2">
              <Switch
                id="enableImageCompression"
                checked={localConfig.enableImageCompression || false}
                onCheckedChange={(checked) => handleConfigChange('enableImageCompression', checked)}
              />
              <span className="text-sm text-gray-600">Compress images to reduce file size</span>
            </div>
          </div>

          {localConfig.enableImageCompression && (
            <div className="space-y-2">
              <Label htmlFor="compressionQuality">Compression Quality</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="compressionQuality"
                  type="range"
                  min="10"
                  max="100"
                  value={localConfig.compressionQuality || 85}
                  onChange={(e) => handleConfigChange('compressionQuality', parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm text-gray-600 w-12">
                  {localConfig.compressionQuality || 85}%
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Text Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Type className="w-4 h-4" />
            Text Processing
          </CardTitle>
          <p className="text-sm text-gray-600">
            Configure how text content is handled
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="textFontSize">Font Size</Label>
              <Select
                value={localConfig.textFontSize || 'auto'}
                onValueChange={(value) => handleConfigChange('textFontSize', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto</SelectItem>
                  <SelectItem value="small">Small (12pt)</SelectItem>
                  <SelectItem value="medium">Medium (16pt)</SelectItem>
                  <SelectItem value="large">Large (20pt)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="textAlignment">Text Alignment</Label>
              <Select
                value={localConfig.textAlignment || 'left'}
                onValueChange={(value) => handleConfigChange('textAlignment', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="center">Center</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="textColor">Text Color</Label>
            <Select
              value={localConfig.textColor || 'auto'}
              onValueChange={(value) => handleConfigChange('textColor', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto (from template)</SelectItem>
                <SelectItem value="black">Black</SelectItem>
                <SelectItem value="white">White</SelectItem>
                <SelectItem value="blue">Blue</SelectItem>
                <SelectItem value="red">Red</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Layout Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Heading className="w-4 h-4" />
            Layout & Spacing
          </CardTitle>
          <p className="text-sm text-gray-600">
            Configure slide layout and spacing options
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="slideSpacing">Slide Spacing (px)</Label>
              <Input
                id="slideSpacing"
                type="number"
                value={localConfig.slideSpacing || 0}
                onChange={(e) => handleConfigChange('slideSpacing', parseInt(e.target.value))}
                min="0"
                max="100"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="placeholderPadding">Placeholder Padding (px)</Label>
              <Input
                id="placeholderPadding"
                type="number"
                value={localConfig.placeholderPadding || 5}
                onChange={(e) => handleConfigChange('placeholderPadding', parseInt(e.target.value))}
                min="0"
                max="50"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Placeholder Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Placeholder Summary</CardTitle>
          <p className="text-sm text-gray-600">
            Overview of detected placeholders in your template
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {slideAnalysis.image_placeholders?.length || 0}
              </div>
              <div className="text-sm text-red-600">Image</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {slideAnalysis.text_placeholders?.length || 0}
              </div>
              <div className="text-sm text-blue-600">Text</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {slideAnalysis.title_placeholders?.length || 0}
              </div>
              <div className="text-sm text-green-600">Title</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPanel;