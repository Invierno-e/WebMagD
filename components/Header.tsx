import React from 'react';
import { DownloadIcon, UndoIcon, RedoIcon } from './Icons';

interface HeaderProps {
  onExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const Header: React.FC<HeaderProps> = ({ onExport, onUndo, onRedo, canUndo, canRedo }) => {
  return (
    <header className="bg-black border-b-4 border-brutal-yellow py-3 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-4 md:px-8">
        <h1 className="text-2xl font-light text-white uppercase">
          Magazine Designer <span className="font-extrabold text-brutal-yellow">PDF</span>
        </h1>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 border-r-2 border-gray-700 pr-4 mr-2">
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className="p-2 text-white border-2 border-transparent hover:border-brutal-yellow disabled:opacity-50 disabled:cursor-not-allowed"
              title="Undo"
            >
              <UndoIcon />
            </button>
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className="p-2 text-white border-2 border-transparent hover:border-brutal-yellow disabled:opacity-50 disabled:cursor-not-allowed"
              title="Redo"
            >
              <RedoIcon />
            </button>
          </div>
          <button
            onClick={onExport}
            className="px-6 py-2 bg-brutal-yellow text-black font-bold border-2 border-black hover:bg-black hover:text-brutal-yellow hover:border-brutal-yellow flex items-center gap-2"
          >
            <DownloadIcon />
            Download PDF
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;