# PPTX Template Manager

A powerful web application that streamlines the process of inserting images into PowerPoint presentations by using the first slide as a template for all images within each folder found in a provided ZIP file.

## 🚀 Features

- **Drag & Drop Interface**: Modern, intuitive UI with drag-and-drop file uploads
- **Template Analysis**: Automatically analyzes PowerPoint templates and detects placeholders
- **Batch Processing**: Process multiple folders of images simultaneously
- **Smart Image Insertion**: Automatically inserts images into appropriate placeholders
- **Configurable Settings**: Customize image processing, text handling, and layout options
- **Real-time Progress**: Track processing status with detailed progress indicators
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🛠️ Technology Stack

### Backend
- **Python 3.8+** with Flask framework
- **python-pptx** for PowerPoint manipulation
- **Pillow (PIL)** for image processing
- **Flask-CORS** for cross-origin requests

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Dropzone** for file uploads
- **Lucide React** for icons
- **Axios** for HTTP requests

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn package manager

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd pptx-generator-pin
```

### 2. Backend Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Or use pip3 if you have multiple Python versions
pip3 install -r requirements.txt
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install Node.js dependencies
npm install

# Install additional required packages
npm install axios react-dropzone lucide-react
```

### 4. Start the Application

#### Terminal 1 - Backend Server
```bash
# From the root directory
python app.py
```
The Flask backend will start on `http://localhost:5000`

#### Terminal 2 - Frontend Development Server
```bash
# From the frontend directory
cd frontend
npm start
```
The React frontend will start on `http://localhost:3000`

## 📖 Usage Guide

### 1. Upload PowerPoint Template
- Drag and drop your PowerPoint template file (.pptx) or click to browse
- The application will analyze the template and detect all placeholders
- View a preview of your template layout with placeholder positions

### 2. Configure Settings (Optional)
- Adjust image processing settings (quality, compression, resizing)
- Configure text handling options (font size, alignment, color)
- Set layout preferences (spacing, padding)

### 3. Prepare Image Folders
- Create a ZIP file containing multiple folders
- Each folder should contain images for one slide
- Folder names will become slide titles
- Supported image formats: PNG, JPG, JPEG, GIF, BMP, TIFF, WebP

### 4. Process Images
- Upload your ZIP file using drag and drop
- Click "Process Images & Generate Presentation"
- Monitor real-time progress and processing details
- Download the generated PowerPoint file when complete

## 🔧 Configuration Options

### Image Processing
- **Auto-resize Images**: Automatically resize images to fit placeholders
- **Maintain Aspect Ratio**: Keep image proportions when resizing
- **Image Quality**: Choose between low, medium, or high quality
- **Compression**: Enable image compression to reduce file size
- **Format Support**: Auto-detect or specify image format

### Text Processing
- **Auto-fit Text**: Automatically adjust text size to fit placeholders
- **Font Size**: Choose from small, medium, large, or auto
- **Text Alignment**: Left, center, or right alignment
- **Text Color**: Auto-detect or specify custom colors

### Layout Settings
- **Slide Spacing**: Adjust spacing between slides
- **Placeholder Padding**: Set padding around placeholders
- **Grid Layout**: Configure placeholder grid arrangements

## 📁 Project Structure

```
pptx-generator-pin/
├── app.py                          # Flask backend server
├── requirements.txt                # Python dependencies
├── README.md                      # This file
├── frontend/                      # React frontend application
│   ├── src/
│   │   ├── App.tsx               # Main application component
│   │   ├── PPTXTemplateManager.tsx # Main template manager
│   │   ├── TemplateUpload.tsx    # PowerPoint template upload
│   │   ├── ImageUpload.tsx       # ZIP file upload and processing
│   │   ├── SlidePreview.tsx      # Template preview component
│   │   ├── SettingsPanel.tsx     # Configuration settings
│   │   ├── ui/                   # Reusable UI components
│   │   └── types/                # TypeScript type definitions
│   ├── package.json              # Node.js dependencies
│   └── tailwind.config.js        # Tailwind CSS configuration
```

## 🔌 API Endpoints

### Backend API

- `POST /api/upload_pptx` - Upload and analyze PowerPoint template
- `POST /api/process_files` - Process ZIP file and generate presentation

### Request/Response Format

#### Template Upload
```json
POST /api/upload_pptx
Content-Type: multipart/form-data

{
  "pptx_file": "file"
}

Response:
{
  "image_placeholders": [...],
  "text_placeholders": [...],
  "title_placeholders": [...],
  "slide_dimensions": {...}
}
```

#### Image Processing
```json
POST /api/process_files
Content-Type: multipart/form-data

{
  "zip_file": "file",
  "placeholders_config": "json_string"
}

Response: PowerPoint file download
Headers: X-Processing-Details (JSON string)
```

## 🐛 Troubleshooting

### Common Issues

1. **Backend won't start**
   - Ensure Python 3.8+ is installed
   - Check all dependencies are installed: `pip install -r requirements.txt`
   - Verify port 5000 is not in use

2. **Frontend won't start**
   - Ensure Node.js 16+ is installed
   - Check all dependencies are installed: `npm install`
   - Verify port 3000 is not in use

3. **File upload errors**
   - Ensure file formats are correct (.pptx for templates, .zip for images)
   - Check file size limits
   - Verify file permissions

4. **Processing errors**
   - Ensure template has at least one slide
   - Check ZIP file contains valid folders with images
   - Verify image formats are supported

### Debug Mode

To enable debug mode for development:

```bash
# Backend
export FLASK_ENV=development
python app.py

# Frontend
npm start
```

## 🧪 Testing

### Backend Testing
```bash
# Run Python tests (if available)
python -m pytest tests/

# Or run with coverage
python -m pytest --cov=app tests/
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📝 Development

### Code Style
- Python: Follow PEP 8 guidelines
- TypeScript: Use strict mode and proper typing
- React: Use functional components with hooks
- CSS: Use Tailwind CSS utility classes

### Adding New Features
1. Create feature branch from main
2. Implement changes with proper testing
3. Update documentation
4. Submit pull request

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Update documentation
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **python-pptx** library for PowerPoint manipulation
- **React** team for the amazing frontend framework
- **Tailwind CSS** for the utility-first CSS framework
- **Flask** team for the lightweight web framework

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Search existing issues on GitHub
3. Create a new issue with detailed information
4. Include error messages, system information, and steps to reproduce

## 🔄 Changelog

### Version 1.0.0
- Initial release
- Basic PowerPoint template processing
- Image insertion functionality
- Modern React frontend
- Drag and drop interface
- Comprehensive configuration options

---

**Made with ❤️ for PowerPoint automation enthusiasts**