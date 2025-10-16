import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom';
// The react-image-crop library is loaded from a CDN and available on the window object
const ReactCrop = (window as any).ReactCrop;
type Crop = import('react-image-crop').Crop;
type PixelCrop = import('react-image-crop').PixelCrop;


interface CropModalProps {
  imageSrc: string;
  onClose: () => void;
  onCropComplete: (newImageSrc: string) => void;
}

// Utility to generate a cropped image from a canvas
function getCroppedImg(image: HTMLImageElement, crop: PixelCrop): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No 2d context');
    }

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height,
    );
    
    resolve(canvas.toDataURL('image/png'));
  });
}

const CropModal: React.FC<CropModalProps> = ({ imageSrc, onClose, onCropComplete }) => {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);

  const handleApplyCrop = async () => {
    if (completedCrop && imgRef.current) {
      try {
        const croppedImageUrl = await getCroppedImg(imgRef.current, completedCrop);
        onCropComplete(croppedImageUrl);
      } catch (e) {
        console.error(e);
      }
    }
  };

  return ReactDOM.createPortal(
    <div className="crop-modal-overlay">
      <div className="crop-modal-content">
        <h3 className="text-xl font-bold text-white mb-4 uppercase">Crop Image</h3>
        <div className="max-h-[60vh] overflow-y-auto mb-4 border-2 border-gray-700">
           <ReactCrop
              crop={crop}
              onChange={(_: PixelCrop, percentCrop: Crop) => setCrop(percentCrop)}
              onComplete={(c: PixelCrop) => setCompletedCrop(c)}
              aspect={16 / 9}
            >
              <img ref={imgRef} src={imageSrc} alt="Crop preview" style={{ maxHeight: '60vh' }} />
            </ReactCrop>
        </div>
        <div className="flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-800 text-white hover:bg-gray-700"
          >
            Cancel
          </button>
          <button 
            onClick={handleApplyCrop}
            disabled={!completedCrop?.width || !completedCrop?.height}
            className="px-6 py-2 text-sm bg-brutal-yellow text-black font-bold hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CropModal;