import React, { useState, useCallback } from 'react';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageUpload(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        alert("Vui lòng chọn một tệp ảnh (JPG, PNG, WebP).");
      }
    }
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const onDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, []);

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-rose-100">
      <h3 className="text-lg font-semibold text-stone-800 mb-4">1. Tải lên ảnh chân dung của bạn</h3>
      <label
        htmlFor="image-upload"
        className={`relative block w-full border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-200 ${isDragging ? 'border-rose-400 bg-rose-100' : 'border-rose-200 hover:border-rose-300'}`}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <input
          id="image-upload"
          type="file"
          className="sr-only"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => handleFileChange(e.target.files)}
        />
        {preview ? (
          <img src={preview} alt="Xem trước" className="mx-auto h-32 w-32 object-cover rounded-full" />
        ) : (
          <div className="text-stone-500">
            <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="mt-2 text-sm">Kéo và thả ảnh vào đây, hoặc <span className="font-semibold text-rose-500">nhấn để chọn tệp</span></p>
            <p className="text-xs mt-1">Hỗ trợ JPG, PNG, WebP</p>
          </div>
        )}
      </label>
      <p className="text-xs text-stone-400 mt-4 text-center">
        Lưu ý: Chỉ tải lên ảnh có một khuôn mặt. Hệ thống sẽ từ chối ảnh có nhiều người, trẻ em một mình, hoặc nội dung không phù hợp.
      </p>
    </div>
  );
};

export default ImageUploader;