import React from 'react';
import { MagazinePage, TextBlockData } from '../types';
import TextBlock from './TextBlock';

interface EditorPanelProps {
  id: string;
  page: MagazinePage;
  onUpdateBlock: (blockId: string, updates: Partial<TextBlockData>) => void;
  activeBlockId: string | null;
  setActiveBlockId: (id: string | null) => void;
  onSelectionChange: (range: Range | null) => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ id, page, onUpdateBlock, activeBlockId, setActiveBlockId, onSelectionChange }) => {
  const pageStyle: React.CSSProperties = page.imageUrl
    ? { backgroundImage: `url(${page.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { backgroundColor: 'white' };

  return (
    <div
      id={id}
      className="relative w-full max-w-3xl aspect-[210/297] border-4 border-gray-700 overflow-hidden"
      style={pageStyle}
    >
      <div className="absolute inset-0 p-12">
        <div className="w-full h-full relative">
          {page.textBlocks.map(block => (
            <TextBlock
              key={block.id}
              blockData={block}
              onUpdate={onUpdateBlock}
              isActive={block.id === activeBlockId}
              onFocus={() => setActiveBlockId(block.id)}
              pageHasImage={!!page.imageUrl}
              onSelectionChange={onSelectionChange}
            />
          ))}
        </div>
      </div>
      <div className="absolute bottom-2 right-2 text-sm font-bold text-black bg-brutal-yellow px-2 py-0.5">
        Page {page.id}
      </div>
    </div>
  );
};

export default EditorPanel;