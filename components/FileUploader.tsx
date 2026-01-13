
import React, { useState, useRef } from 'react';

interface FileUploaderProps {
  onUpload: (files: File[]) => void;
  disabled?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onUpload, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    
    const files = (Array.from(e.dataTransfer.files) as File[]).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
      onUpload(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      onUpload(files);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && fileInputRef.current?.click()}
      className={`
        border-2 border-dashed rounded-none p-10 text-center cursor-pointer transition-all duration-300
        ${isDragging ? 'border-[#39FF14] bg-[#39FF14]/5' : 'border-[#1a1a1a] hover:border-[#333]'}
        ${disabled ? 'opacity-30 cursor-not-allowed' : 'active:scale-[0.99]'}
      `}
    >
      <input 
        type="file" 
        multiple 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileInput}
        disabled={disabled}
      />
      <div className="flex flex-col items-center">
        <i className={`fa-solid fa-dna text-4xl mb-5 ${isDragging ? 'neon-text' : 'text-gray-700'}`}></i>
        <p className={`text-[10px] uppercase font-black tracking-widest ${isDragging ? 'neon-text' : 'text-gray-400'}`}>Drop Raw Intel Here</p>
        <p className="text-gray-700 text-[8px] mt-2 uppercase font-bold tracking-tighter">Support: JPG, PNG, WEBP</p>
      </div>
    </div>
  );
};

export default FileUploader;
