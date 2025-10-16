import React, { useState, useEffect } from 'react';
import { TrashIcon, CropIcon } from './Icons';
import CropModal from './CropModal';

interface ImageControlsProps {
  imageWrapper: HTMLDivElement;
  onUpdate: () => void;
  onClose: () => void;
}

type FilterType = 'none' | 'grayscale(100%)' | 'sepia(100%)' | 'invert(100%)' | 'brightness(150%)' | 'contrast(200%)';

const FILTERS: { name: string; value: FilterType }[] = [
  { name: 'None', value: 'none' },
  { name: 'Grayscale', value: 'grayscale(100%)' },
  { name: 'Sepia', value: 'sepia(100%)' },
  { name: 'Invert', value: 'invert(100%)' },
  { name: 'Brighten', value: 'brightness(150%)' },
  { name: 'Contrast', value: 'contrast(200%)' },
];

const ImageControls: React.FC<ImageControlsProps> = ({ imageWrapper, onUpdate, onClose }) => {
  const imageElement = imageWrapper.querySelector('img');
  const [currentFilter, setCurrentFilter] = useState<FilterType>('none');
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

  useEffect(() => {
    if (imageElement) {
      setCurrentFilter((imageElement.style.filter as FilterType) || 'none');
    }
  }, [imageElement]);

  if (!imageElement) return null;
  
  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newFilter = e.target.value as FilterType;
    setCurrentFilter(newFilter);
    imageElement.style.filter = newFilter;
    onUpdate();
  };

  const handleRemove = () => {
    onClose(); // Deselect first
    imageWrapper.remove();
    onUpdate();
  };
  
  const handleCropComplete = (newImageSrc: string) => {
    imageElement.src = newImageSrc;
    onUpdate();
    setIsCropModalOpen(false);
  };
  
  const rect = imageWrapper.getBoundingClientRect();
  const panelStyle: React.CSSProperties = {
    position: 'fixed',
    top: `${rect.top - 50}px`,
    left: `${rect.left}px`,
    zIndex: 40,
  };

  return (
    <>
      <div 
        style={panelStyle}
        className="bg-black border-2 border-brutal-yellow p-1 flex items-center gap-2"
        onMouseDown={(e) => e.stopPropagation()} // Prevent TextBlock drag
      >
          <button
            onClick={() => setIsCropModalOpen(true)}
            title="Crop Image"
            className="p-1.5 text-white hover:bg-brutal-yellow hover:text-black"
          >
            <CropIcon />
          </button>
          <div className="border-r h-5 border-gray-700"></div>
          <label htmlFor="image-filter" className="text-xs font-medium text-gray-400 uppercase">Filter:</label>
          <select
            id="image-filter"
            value={currentFilter}
            onChange={handleFilterChange}
            className="text-xs p-1 border border-gray-700 bg-black focus:ring-0 focus:border-brutal-yellow"
          >
            {FILTERS.map(f => (
              <option key={f.value} value={f.value}>{f.name}</option>
            ))}
          </select>
          <div className="border-r h-5 border-gray-700"></div>
        <button 
          onClick={handleRemove}
          title="Remove Image"
          className="p-1.5 text-red-500 hover:bg-red-500 hover:text-white"
        >
          <TrashIcon />
        </button>
      </div>
      
      {isCropModalOpen && (
        <CropModal 
          imageSrc={imageElement.src}
          onClose={() => setIsCropModalOpen(false)}
          onCropComplete={handleCropComplete}
        />
      )}
    </>
  );
};

export default ImageControls;