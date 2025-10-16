import React from 'react';
import { Font, FormatCommand, TextBlockData } from '../types';
import { 
  BoldIcon, ItalicIcon, UnderlineIcon, OrderedListIcon, UnorderedListIcon,
  AlignLeftIcon, AlignCenterIcon, AlignRightIcon, AlignJustifyIcon
} from './Icons';

interface FormattingToolsProps {
  onFormatText: (command: FormatCommand, value?: string) => void;
  onFontChange: (font: Font) => void;
  onAddTextBlock: () => void;
  onInsertImage: (base64: string) => void;
  activeBlock: TextBlockData | null;
}

const FormatButton: React.FC<{ title: string; onClick: () => void; children: React.ReactNode; disabled?: boolean, className?: string }> = ({ title, onClick, children, disabled, className }) => (
  <button onClick={onClick} title={title} className={`p-2 text-brutal-yellow bg-gray-900 hover:bg-brutal-yellow hover:text-black border border-gray-700 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-gray-900 disabled:hover:text-brutal-yellow ${className || ''}`} disabled={disabled}>
    {children}
  </button>
);

const FormattingTools: React.FC<FormattingToolsProps> = ({ onFormatText, onFontChange, onAddTextBlock, activeBlock, onInsertImage }) => {
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>, command: 'foreColor' | 'backColor') => {
    onFormatText(command, e.target.value);
  };
  
  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFontChange(e.target.value as Font);
  };
  
  const handleImageInsert = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Image = event.target?.result;
        if (typeof base64Image === 'string' && activeBlock) {
          onInsertImage(base64Image);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = ''; // Reset file input
  };

  const isBlockActive = !!activeBlock;

  return (
    <div className="bg-black p-4 border-2 border-brutal-yellow">
      <h2 className="text-lg font-bold uppercase mb-3 text-white border-b-2 border-brutal-yellow pb-2">Formatting</h2>
      <div className="flex flex-wrap gap-1 mb-4">
        <FormatButton title="Bold" onClick={() => onFormatText('bold')} disabled={!isBlockActive}><BoldIcon /></FormatButton>
        <FormatButton title="Italic" onClick={() => onFormatText('italic')} disabled={!isBlockActive}><ItalicIcon /></FormatButton>
        <FormatButton title="Underline" onClick={() => onFormatText('underline')} disabled={!isBlockActive}><UnderlineIcon /></FormatButton>
        <FormatButton title="Align Left" onClick={() => onFormatText('justifyLeft')} disabled={!isBlockActive}><AlignLeftIcon /></FormatButton>
        <FormatButton title="Align Center" onClick={() => onFormatText('justifyCenter')} disabled={!isBlockActive}><AlignCenterIcon /></FormatButton>
        <FormatButton title="Align Right" onClick={() => onFormatText('justifyRight')} disabled={!isBlockActive}><AlignRightIcon /></FormatButton>
        <FormatButton title="Justify" onClick={() => onFormatText('justifyFull')} disabled={!isBlockActive}><AlignJustifyIcon /></FormatButton>
        <FormatButton title="Ordered List" onClick={() => onFormatText('insertOrderedList')} disabled={!isBlockActive}><OrderedListIcon /></FormatButton>
        <FormatButton title="Unordered List" onClick={() => onFormatText('insertUnorderedList')} disabled={!isBlockActive}><UnorderedListIcon /></FormatButton>
        <FormatButton title="Insert Image" onClick={() => imageInputRef.current?.click()} disabled={!isBlockActive} className="text-xl leading-none">🖼️</FormatButton>
        <input 
          type="file" 
          ref={imageInputRef} 
          onChange={handleImageInsert}
          accept="image/*"
          className="hidden" 
          disabled={!isBlockActive}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1 uppercase">Font Family</label>
          <select 
            value={activeBlock?.font || Font.SPACE_MONO}
            onChange={handleFontFamilyChange} 
            className="w-full text-sm p-1.5 border-2 border-brutal-yellow bg-black focus:ring-0 focus:border-yellow-300"
            disabled={!isBlockActive}
          >
            <option value={Font.SPACE_MONO}>Space Mono (Brutalist)</option>
            <option value={Font.OSWALD}>Oswald (Impact)</option>
            <option value={Font.SPECIAL_ELITE}>Special Elite (Typewriter)</option>
            <option value={Font.ANTON}>Anton (Bold Brutalist)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1 uppercase">Size</label>
          <select 
            onChange={(e) => onFormatText('fontSize', e.target.value)} 
            className="w-full text-sm p-1.5 border-2 border-brutal-yellow bg-black focus:ring-0 focus:border-yellow-300"
            disabled={!isBlockActive}
            defaultValue="4"
          >
            <option value="3">Small</option>
            <option value="4">Normal</option>
            <option value="5">Large</option>
            <option value="6">Headline</option>
          </select>
        </div>
        <div className="col-span-1">
          <label className="text-xs font-medium text-gray-400 block mb-1 uppercase">Text Color</label>
          <input type="color" defaultValue="#FFFFFF" onChange={(e) => handleColorChange(e, 'foreColor')} className="w-full h-9 p-0 border-2 border-brutal-yellow cursor-pointer bg-black" disabled={!isBlockActive} />
        </div>
        <div className="col-span-1">
          <label className="text-xs font-medium text-gray-400 block mb-1 uppercase">Highlight</label>
          <input type="color" defaultValue="#facc15" onChange={(e) => handleColorChange(e, 'backColor')} className="w-full h-9 p-0 border-2 border-brutal-yellow cursor-pointer bg-black" disabled={!isBlockActive}/>
        </div>
      </div>
      <button onClick={onAddTextBlock} className="mt-4 w-full px-4 py-3 text-sm bg-brutal-yellow text-black font-bold border-2 border-black hover:bg-black hover:text-brutal-yellow hover:border-brutal-yellow">
        + INSERT TEXT BOX
      </button>
    </div>
  );
};

export default FormattingTools;