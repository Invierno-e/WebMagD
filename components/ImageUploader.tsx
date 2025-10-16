import React from 'react';
import { MagazinePage } from '../types';
import { TrashIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  onRemoveImage: () => void;
  currentPage: MagazinePage;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, onRemoveImage, currentPage }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const hasImage = !!currentPage.imageUrl;

  return (
    <div className="bg-black p-4 border-2 border-brutal-yellow">
      <h2 className="text-lg font-bold uppercase mb-3 text-white border-b-2 border-brutal-yellow pb-2">Background</h2>
      <p className="text-sm font-medium text-gray-400 mb-2 uppercase">
        Page: <span className="font-bold text-brutal-yellow">{currentPage.id}</span>
      </p>
      <input
        type="file"
        id="imageUpload"
        accept="image/*"
        onChange={handleFileChange}
        className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:border-none file:text-sm file:font-bold file:bg-brutal-yellow file:text-black hover:file:bg-yellow-300 cursor-pointer"
      />
      <button
        onClick={onRemoveImage}
        disabled={!hasImage}
        className={`mt-4 w-full px-4 py-2 text-sm uppercase font-bold rounded-none transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 ${
          hasImage ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-gray-800 text-gray-500'
        }`}
      >
        <TrashIcon />
        Remove Image
      </button>
    </div>
  );
};

export default ImageUploader;