import React, { useState, useCallback, useEffect, useRef } from 'react';
import { MagazinePage, TextBlockData, Font, FormatCommand } from './types';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import EditorPanel from './components/EditorPanel';
import LoadingModal from './components/LoadingModal';
import { exportMagazineToPDF } from './services/pdfService';
import { useHistoryState } from './hooks/useHistoryState';

const MAX_PAGES = 24;

const initializePages = (): MagazinePage[] => {
  const initialTextBlock: TextBlockData = {
    id: `block-${Date.now()}`,
    htmlContent: '<h2 style="font-size: 32px; text-align: center;">Main Title of Your Magazine</h2><p style="text-align: center;">Write the main content of your cover here.</p>',
    top: 50,
    left: '50%',
    width: '70%',
    height: 150,
    transform: 'translateX(-50%)',
    font: Font.SPACE_MONO,
  };

  return Array.from({ length: MAX_PAGES }, (_, i) => ({
    id: i + 1,
    imageUrl: null,
    textBlocks: i === 0 ? [initialTextBlock] : [],
  }));
};

const App: React.FC = () => {
  const {
    state: pages,
    setState: setPages,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistoryState<MagazinePage[]>(initializePages());
  
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const savedSelectionRef = useRef<Range | null>(null);

  const activeBlock = pages[currentPageIndex]?.textBlocks.find(b => b.id === activeBlockId) || null;

  const updatePage = useCallback((index: number, updatedPage: MagazinePage) => {
    const newPages = pages.map((page, i) => (i === index ? updatedPage : page));
    setPages(newPages);
  }, [pages, setPages]);

  const handlePageChange = (index: number) => {
    setActiveBlockId(null);
    setCurrentPageIndex(index);
  };

  const handleAddTextBlock = () => {
    const newBlock: TextBlockData = {
      id: `block-${Date.now()}`,
      htmlContent: '<p>New movable text block.</p>',
      top: 100,
      left: 100,
      width: 300,
      height: 100,
      transform: 'none',
      font: Font.SPACE_MONO,
    };
    const currentPage = pages[currentPageIndex];
    const updatedPage = { ...currentPage, textBlocks: [...currentPage.textBlocks, newBlock] };
    updatePage(currentPageIndex, updatedPage);
    setActiveBlockId(newBlock.id);
  };
  
  const handleUpdateBlock = useCallback((blockId: string, updates: Partial<TextBlockData>) => {
    const currentPage = pages[currentPageIndex];
    const updatedTextBlocks = currentPage.textBlocks.map(block =>
      block.id === blockId ? { ...block, ...updates } : block
    );
    updatePage(currentPageIndex, { ...currentPage, textBlocks: updatedTextBlocks });
  }, [currentPageIndex, pages, updatePage]);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const currentPage = pages[currentPageIndex];
      updatePage(currentPageIndex, { ...currentPage, imageUrl: e.target?.result as string });
    };
    reader.readAsDataURL(file);
  };
  
  const handleRemoveImage = () => {
    const currentPage = pages[currentPageIndex];
    updatePage(currentPageIndex, { ...currentPage, imageUrl: null });
  };
  
  const handleSelectionChange = useCallback((range: Range | null) => {
    if (range) {
        savedSelectionRef.current = range;
    }
  }, []);

  const handleFormatText = (command: FormatCommand, value: string | null = null) => {
    if (!activeBlockId) return;

    const activeContentElement = (document.querySelector(`[data-block-id='${activeBlockId}'] .text-content`) as HTMLElement);
    
    if (activeContentElement) {
        activeContentElement.focus({ preventScroll: true });
    }

    const selection = window.getSelection();
    if (selection && savedSelectionRef.current) {
        selection.removeAllRanges();
        selection.addRange(savedSelectionRef.current);
    }
    
    document.execCommand(command, false, value);
  };

  const handleInsertImageInBlock = useCallback((base64Image: string) => {
    if (!activeBlockId) return;

    const activeContentElement = (document.querySelector(`[data-block-id='${activeBlockId}'] .text-content`) as HTMLElement);
    if (!activeContentElement) return;

    activeContentElement.focus({ preventScroll: true });

    const selection = window.getSelection();
    if (selection && savedSelectionRef.current) {
        selection.removeAllRanges();
        selection.addRange(savedSelectionRef.current);
    } else if (selection) {
        // Fallback: insert at the end of the block
        const range = document.createRange();
        range.selectNodeContents(activeContentElement);
        range.collapse(false); // to end
        selection.removeAllRanges();
        selection.addRange(range);
    }

    const htmlToInsert = `
        <div class="content-image-wrapper" contentEditable="false" data-selected="true">
            <img src="${base64Image}" alt="user content" />
        </div>&nbsp;
    `;

    document.execCommand('insertHTML', false, htmlToInsert);

    // This is the key part of the fix: sync React state immediately.
    const currentPage = pages[currentPageIndex];
    const updatedTextBlocks = currentPage.textBlocks.map(block =>
      block.id === activeBlockId ? { ...block, htmlContent: activeContentElement.innerHTML } : block
    );
    updatePage(currentPageIndex, { ...currentPage, textBlocks: updatedTextBlocks });
  }, [activeBlockId, pages, currentPageIndex, updatePage, savedSelectionRef]);
  
  const handleFontChange = (font: Font) => {
    if(activeBlockId) {
        handleUpdateBlock(activeBlockId, { font });
    }
  };
  
  const handleExport = async () => {
    setActiveBlockId(null); // Deselect block before exporting
    setIsLoading(true);
    await exportMagazineToPDF(pages, (message) => setLoadingMessage(message));
    setIsLoading(false);
  };
  
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
        const editorPanel = document.getElementById('editorPanel');
        const controlPanel = document.getElementById('controlPanel');
        if (editorPanel && !editorPanel.contains(e.target as Node) && controlPanel && !controlPanel.contains(e.target as Node)) {
            setActiveBlockId(null);
        }
    };
    
    document.addEventListener('mousedown', handleDocumentClick);
    return () => {
        document.removeEventListener('mousedown', handleDocumentClick);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-black font-space-mono text-white">
      <Header 
        onExport={handleExport}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      <main className="flex-grow max-w-7xl mx-auto p-4 md:p-8 w-full grid grid-cols-1 lg:grid-cols-4 gap-8">
        <ControlPanel
          id="controlPanel"
          onAddTextBlock={handleAddTextBlock}
          onImageUpload={handleImageUpload}
          onRemoveImage={handleRemoveImage}
          onFormatText={handleFormatText}
          onFontChange={handleFontChange}
          onInsertImage={handleInsertImageInBlock}
          activeBlock={activeBlock}
          currentPage={pages[currentPageIndex]}
          totalPages={MAX_PAGES}
          onPageChange={handlePageChange}
          pages={pages}
        />
        <div className="lg:col-span-3">
          <div className="flex flex-col items-center">
            <EditorPanel
              id="editorPanel"
              page={pages[currentPageIndex]}
              onUpdateBlock={handleUpdateBlock}
              activeBlockId={activeBlockId}
              setActiveBlockId={setActiveBlockId}
              onSelectionChange={handleSelectionChange}
            />
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-300">
                Page: <span className="font-semibold text-brutal-yellow">{currentPageIndex + 1}</span> / {MAX_PAGES}
              </p>
              <p className="text-xs text-gray-500 mt-1">Reference Dimensions: 210 x 297 mm (A4)</p>
            </div>
          </div>
        </div>
      </main>
      {isLoading && <LoadingModal message={loadingMessage} />}
    </div>
  );
};

export default App;