import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { ProcessedImage } from '../types';

interface ImageUploaderProps {
  onImageSelect: (image: ProcessedImage | null) => void;
  selectedImage: ProcessedImage | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, selectedImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const processFile = (file: File | undefined) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onImageSelect({
          data: event.target.result as string,
          mimeType: file.type
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleRemove = () => {
    onImageSelect(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  if (selectedImage) {
    return (
      <div className="relative group w-full h-64 md:h-96 rounded-2xl overflow-hidden border-2 border-gray-700 bg-gray-800 flex items-center justify-center">
        <img 
          src={selectedImage.data} 
          alt="Selected" 
          className="max-w-full max-h-full object-contain" 
        />
        <button 
          onClick={handleRemove}
          className="absolute top-4 right-4 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition-opacity opacity-0 group-hover:opacity-100 focus:opacity-100"
          title="Remove image"
        >
          <X size={20} />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => fileInputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full h-64 md:h-96 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-200 
        ${isDragging 
          ? 'border-yellow-500 bg-yellow-500/10' 
          : 'border-gray-600 hover:border-yellow-500/50 hover:bg-gray-800'
        }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <div className="bg-gray-800 p-4 rounded-full mb-4 shadow-lg">
        {isDragging ? (
            <ImageIcon className="w-8 h-8 text-yellow-500" />
        ) : (
            <Upload className="w-8 h-8 text-gray-400" />
        )}
      </div>
      <p className="text-lg font-medium text-gray-300">
        {isDragging ? 'Drop it like it\'s hot!' : 'Click or drag image here'}
      </p>
      <p className="text-sm text-gray-500 mt-2">Supports JPG, PNG, WEBP</p>
    </div>
  );
};