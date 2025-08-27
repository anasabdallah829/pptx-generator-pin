from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import zipfile
import os
import io
from pptx import Presentation
from pptx.enum.shapes import PP_PLACEHOLDER, MSO_SHAPE_TYPE
import shutil
from pptx.util import Inches
import random
from datetime import datetime, date
from PIL import Image
from PIL.ExifTags import TAGS
import tempfile
import base64
import json

app = Flask(__name__)
CORS(app)

# Global state (in-memory, replace with a more robust solution for production)
pptx_data = None
slide_analysis = None
placeholders_config = {}
processing_details = []
show_details_needed = False

def add_detail(message, detail_type="info"):
    global processing_details, show_details_needed
    processing_details.append({
        'message': message,
        'type': detail_type
    })
    if detail_type in ['error', 'warning']:
        show_details_needed = True

def clear_details():
    global processing_details, show_details_needed
    processing_details = []
    show_details_needed = False

def analyze_slide_placeholders(prs):
    if not prs.slides:
        return None
    
    first_slide = prs.slides[0]
    slide_width = prs.slide_width
    slide_height = prs.slide_height
    
    placeholders = {
        'image_placeholders': [],
        'text_placeholders': [],
        'title_placeholders': [],
        'slide_dimensions': {
            'width': slide_width,
            'height': slide_height,
            'width_inches': slide_width / 914400,
            'height_inches': slide_height / 914400
        }
    }
    
    placeholder_id = 0
    def clamp_percent(val):
        return max(0, min(val, 100))
    
    for shape in first_slide.shapes:
        if shape.is_placeholder:
            placeholder_type = shape.placeholder_format.type
            left_percent = clamp_percent((shape.left / slide_width) * 100)
            top_percent = clamp_percent((shape.top / slide_height) * 100)
            width_percent = clamp_percent((shape.width / slide_width) * 100)
            height_percent = clamp_percent((shape.height / slide_height) * 100)
            placeholder_info = {
                'id': placeholder_id,
                'type': str(placeholder_type),
                'left': shape.left,
                'top': shape.top,
                'width': shape.width,
                'height': shape.height,
                'left_percent': left_percent,
                'top_percent': top_percent,
                'width_percent': width_percent,
                'height_percent': height_percent,
                'rotation': getattr(shape, 'rotation', 0)
            }
            if placeholder_type == PP_PLACEHOLDER.PICTURE:
                placeholder_info['current_content'] = "صورة"
                placeholders['image_placeholders'].append(placeholder_info)
            elif placeholder_type == PP_PLACEHOLDER.TITLE:
                placeholder_info['current_content'] = shape.text_frame.text if hasattr(shape, 'text_frame') and shape.text_frame.text else "العنوان"
                placeholders['title_placeholders'].append(placeholder_info)
            else:
                if hasattr(shape, 'text_frame') and shape.text_frame:
                    placeholder_info['current_content'] = shape.text_frame.text if shape.text_frame.text else f"نص {placeholder_id + 1}"
                    placeholders['text_placeholders'].append(placeholder_info)
            placeholder_id += 1
    for shape in first_slide.shapes:
        if shape.shape_type == MSO_SHAPE_TYPE.PICTURE and not shape.is_placeholder:
            left_percent = clamp_percent((shape.left / slide_width) * 100)
            top_percent = clamp_percent((shape.top / slide_height) * 100)
            width_percent = clamp_percent((shape.width / slide_width) * 100)
            height_percent = clamp_percent((shape.height / slide_height) * 100)
            image_info = {
                'id': placeholder_id,
                'type': 'regular_image',
                'left': shape.left,
                'top': shape.top,
                'width': shape.width,
                'height': shape.height,
                'left_percent': left_percent,
                'top_percent': top_percent,
                'width_percent': width_percent,
                'height_percent': height_percent,
                'rotation': getattr(shape, 'rotation', 0),
                'current_content': "صورة موجودة"
            }
            placeholders['image_placeholders'].append(image_info)
            placeholder_id += 1
    return placeholders

@app.route('/api/upload_pptx', methods=['POST'])
def upload_pptx():
    global pptx_data, slide_analysis
    if 'pptx_file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['pptx_file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file:
        pptx_data = file.read()
        prs = Presentation(io.BytesIO(pptx_data))
        slide_analysis = analyze_slide_placeholders(prs)
        if slide_analysis:
            # Convert the analysis to JSON-serializable format
            serializable_analysis = {
                'image_placeholders': slide_analysis['image_placeholders'],
                'text_placeholders': slide_analysis['text_placeholders'],
                'title_placeholders': slide_analysis['title_placeholders'],
                'slide_dimensions': slide_analysis['slide_dimensions']
            }
            return jsonify(serializable_analysis)
        else:
            return jsonify({'error': 'No slides found in the presentation'}), 400

@app.route('/api/process_files', methods=['POST'])
def process_files():
    global pptx_data, slide_analysis, placeholders_config
    
    if pptx_data is None or slide_analysis is None:
        return jsonify({'error': 'Please upload a PowerPoint file first.'}), 400

    zip_file = request.files.get('zip_file')
    if not zip_file:
        return jsonify({'error': 'Missing zip file.'}), 400
        
    placeholders_config = request.form.to_dict()

    clear_details()
    
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            zip_bytes = io.BytesIO(zip_file.read())
            with zipfile.ZipFile(zip_bytes, "r") as zip_ref:
                zip_ref.extractall(temp_dir)
            
            add_detail("📂 تم استخراج الملف المضغوط بنجاح", "success")
            
            all_items = os.listdir(temp_dir)
            folder_paths = []
            
            for item in all_items:
                item_path = os.path.join(temp_dir, item)
                if os.path.isdir(item_path):
                    imgs_in_folder = [f for f in os.listdir(item_path) 
                                    if f.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff', '.webp'))]
                    if imgs_in_folder:
                        folder_paths.append(item_path)
                        add_detail(f"📁 المجلد '{item}' يحتوي على {len(imgs_in_folder)} صورة", "info")
                    else:
                        add_detail(f"⚠ المجلد '{item}' فارغ من الصور", "warning")
            
            if not folder_paths:
                return jsonify({'error': 'No folders with images found in the zip file.'}), 400
            
            folder_paths.sort()
            add_detail(f"✅ تم العثور على {len(folder_paths)} مجلد يحتوي على صور", "success")

            prs = Presentation(io.BytesIO(pptx_data))
            
            if len(prs.slides) == 0:
                return jsonify({'error': 'No slides in the PowerPoint file.'}), 400
            
            first_slide = prs.slides[0]
            slide_layout = first_slide.slide_layout
            
            created_slides = 0
            
            for folder_path in folder_paths:
                folder_name = os.path.basename(folder_path)
                
                try:
                    new_slide = prs.slides.add_slide(slide_layout)
                    created_slides += 1
                    
                    apply_configured_placeholders(
                        new_slide, 
                        folder_path, 
                        folder_name, 
                        slide_analysis,
                        placeholders_config
                    )
                    
                    add_detail(f"✅ تم إنشاء شريحة للمجلد '{folder_name}'", "success")
                
                except Exception as e:
                    add_detail(f"❌ خطأ في معالجة المجلد {folder_name}: {e}", "error")
            
            if created_slides == 0:
                return jsonify({'error': 'No slides were added.'}), 400
            
            output_buffer = io.BytesIO()
            prs.save(output_buffer)
            output_buffer.seek(0)
            
            # Return both the file and processing details
            response = send_file(
                output_buffer,
                as_attachment=True,
                download_name=f"PowerPoint_Updated_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pptx",
                mimetype="application/vnd.openxmlformats-officedocument.presentationml.presentation"
            )
            
            # Add processing details to response headers
            response.headers['X-Processing-Details'] = json.dumps({
                'total_folders': len(folder_paths),
                'slides_created': created_slides,
                'details': processing_details
            })
            
            return response
            
    except Exception as e:
        add_detail(f"❌ خطأ عام في المعالجة: {e}", "error")
        return jsonify({
            'error': 'An error occurred during processing.',
            'details': processing_details
        }), 500

def get_image_date(image_path):
    try:
        with Image.open(image_path) as img:
            exifdata = img.getexif()
            for tag_id in exifdata:
                tag = TAGS.get(tag_id, tag_id)
                data = exifdata.get(tag_id)
                
                if tag in ['DateTime', 'DateTimeOriginal', 'DateTimeDigitized']:
                    try:
                        date_obj = datetime.strptime(str(data), '%Y:%m:%d %H:%M:%S')
                        return date_obj.strftime('%Y-%m-%d')
                    except:
                        continue
        
        timestamp = os.path.getmtime(image_path)
        return datetime.fromtimestamp(timestamp).strftime('%Y-%m-%d')
    except:
        return datetime.now().strftime('%Y-%m-%d')

def apply_configured_placeholders(slide, folder_path, folder_name, slide_analysis, placeholders_config):
    imgs = [f for f in os.listdir(folder_path) 
            if f.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff', '.webp'))]
    imgs.sort()
    
    # Process image placeholders
    image_placeholders = [
        shape for shape in slide.shapes
        if (shape.is_placeholder and shape.placeholder_format.type == PP_PLACEHOLDER.PICTURE) or
           (shape.shape_type == MSO_SHAPE_TYPE.PICTURE and not shape.is_placeholder)
    ]
    
    # Insert images into placeholders
    for i, image_file in enumerate(imgs[:len(image_placeholders)]):
        if i < len(image_placeholders):
            image_path = os.path.join(folder_path, image_file)
            try:
                image_placeholders[i].insert_picture(image_path)
                add_detail(f"✅ تم إدراج الصورة: {image_file}", "success")
            except Exception as e:
                add_detail(f"❌ فشل في إدراج الصورة {image_file}: {e}", "error")
    
    # Process text placeholders
    text_placeholders = [
        shape for shape in slide.shapes
        if (shape.is_placeholder and 
            shape.placeholder_format.type not in [PP_PLACEHOLDER.PICTURE, PP_PLACEHOLDER.TITLE] and
            hasattr(shape, 'text_frame') and shape.text_frame)
    ]
    
    # Add folder name to text placeholders
    for i, text_shape in enumerate(text_placeholders):
        if i == 0:  # Use first text placeholder for folder name
            try:
                text_shape.text_frame.text = folder_name
                add_detail(f"✅ تم تحديث النص إلى: {folder_name}", "success")
            except Exception as e:
                add_detail(f"⚠ خطأ في تحديث النص: {e}", "warning")
    
    # Process title placeholder
    title_placeholders = [
        shape for shape in slide.shapes
        if shape.is_placeholder and shape.placeholder_format.type == PP_PLACEHOLDER.TITLE
    ]
    
    if title_placeholders:
        try:
            title_placeholders[0].text_frame.text = folder_name
            add_detail(f"✅ تم تحديث العنوان إلى: {folder_name}", "success")
        except Exception as e:
            add_detail(f"⚠ خطأ في تحديث العنوان: {e}", "warning")

if __name__ == '__main__':
    app.run(debug=True, port=5000)