import React from 'react';
import { MagazinePage } from '../types';

interface PageNavigationProps {
  pages: MagazinePage[];
  currentPageId: number;
  onPageChange: (index: number) => void;
}

const PageNavigation: React.FC<PageNavigationProps> = ({ pages, currentPageId, onPageChange }) => {
  return (
    <div className="bg-black p-4 border-2 border-brutal-yellow">
      <h2 className="text-lg font-bold uppercase mb-3 text-white border-b-2 border-brutal-yellow pb-2">Navigation</h2>
      <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto p-2 bg-black border-2 border-gray-800">
        {pages.map((page, index) => (
          <button
            key={page.id}
            onClick={() => onPageChange(index)}
            className={`px-3 py-1 text-sm font-bold border-2 border-transparent ${
              currentPageId === page.id
                ? 'bg-brutal-yellow text-black'
                : 'bg-gray-800 text-white hover:border-brutal-yellow'
            }`}
          >
            {page.id}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PageNavigation;