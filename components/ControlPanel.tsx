
import React from 'react';
import { MagazinePage, TextBlockData, Font, FormatCommand } from '../types';
import FormattingTools from './FormattingTools';
import ImageUploader from './ImageUploader';
import PageNavigation from './PageNavigation';

interface ControlPanelProps {
  id: string;
  onAddTextBlock: () => void;
  onImageUpload: (file: File) => void;
  onRemoveImage: () => void;
  onFormatText: (command: FormatCommand, value?: string) => void;
  onFontChange: (font: Font) => void;
  onInsertImage: (base64: string) => void;
  activeBlock: TextBlockData | null;
  currentPage: MagazinePage;
  totalPages: number;
  onPageChange: (index: number) => void;
  pages: MagazinePage[];
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  id,
  onAddTextBlock,
  onImageUpload,
  onRemoveImage,
  onFormatText,
  onFontChange,
  onInsertImage,
  activeBlock,
  currentPage,
  totalPages,
  onPageChange,
  pages
}) => {
  return (
    <div id={id} className="lg:col-span-1 space-y-6 h-fit sticky top-24">
      <FormattingTools 
        onFormatText={onFormatText} 
        onFontChange={onFontChange}
        onAddTextBlock={onAddTextBlock} 
        onInsertImage={onInsertImage}
        activeBlock={activeBlock} 
      />
      <ImageUploader 
        onImageUpload={onImageUpload} 
        onRemoveImage={onRemoveImage}
        currentPage={currentPage}
      />
      <PageNavigation 
        pages={pages}
        currentPageId={currentPage.id}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default ControlPanel;