import React, { useRef, useEffect, useState, useCallback } from 'react';
import { TextBlockData } from '../types';
import { MoveIcon } from './Icons';
import ImageControls from './ImageControls';

interface TextBlockProps {
  blockData: TextBlockData;
  onUpdate: (blockId: string, updates: Partial<TextBlockData>) => void;
  isActive: boolean;
  onFocus: () => void;
  pageHasImage: boolean;
  onSelectionChange: (range: Range | null) => void;
}

const TextBlock: React.FC<TextBlockProps> = ({ blockData, onUpdate, isActive, onFocus, pageHasImage, onSelectionChange }) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const [selectedImageWrapper, setSelectedImageWrapper] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (contentRef.current && blockData.htmlContent !== contentRef.current.innerHTML) {
      contentRef.current.innerHTML = blockData.htmlContent;
    }
  }, [blockData.htmlContent]);
  
  const handleContentBlur = useCallback(() => {
    if (contentRef.current) {
      // IMPORTANT: Clean up selection attribute before saving
      contentRef.current.querySelectorAll("[data-selected='true']").forEach(el => {
          el.removeAttribute('data-selected');
      });
      onUpdate(blockData.id, { htmlContent: contentRef.current.innerHTML });
    }
  }, [blockData.id, onUpdate]);

  // Effect to handle selecting images inside the content
  useEffect(() => {
    const contentDiv = contentRef.current;
    if (!contentDiv || !isActive) return;

    const handleClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const wrapper = target.closest<HTMLDivElement>('.content-image-wrapper');

        contentDiv.querySelectorAll('.content-image-wrapper').forEach(el => {
            if (el !== wrapper) {
                el.removeAttribute('data-selected');
            }
        });
        
        if (wrapper) {
            e.stopPropagation();
            wrapper.setAttribute('data-selected', 'true');
            setSelectedImageWrapper(wrapper);
        } else {
            setSelectedImageWrapper(null);
        }
    };
    
    contentDiv.addEventListener('mousedown', handleClick);
    return () => {
        contentDiv.removeEventListener('mousedown', handleClick);
    };
  }, [isActive]);


  // When block becomes inactive, deselect any image inside it
  useEffect(() => {
    if (!isActive) {
      setSelectedImageWrapper(null);
      if (contentRef.current) {
        contentRef.current.querySelectorAll("[data-selected='true']").forEach(el => {
          el.removeAttribute('data-selected');
        });
      }
    }
  }, [isActive]);
  
  // Effect to save selection range
  useEffect(() => {
    const contentDiv = contentRef.current;
    if (!isActive) return;

    const saveSelection = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            if (contentDiv?.contains(range.commonAncestorContainer)) {
                onSelectionChange(range);
            }
        }
    };

    document.addEventListener('selectionchange', saveSelection);
    return () => {
        document.removeEventListener('selectionchange', saveSelection);
    };
  }, [isActive, onSelectionChange]);

  const handleMouseDownOnHandle = (e: React.MouseEvent<HTMLDivElement>) => {
    onFocus();
    setIsDragging(true);
    
    const blockRect = blockRef.current!.getBoundingClientRect();
    dragStartPos.current = {
      x: e.clientX - blockRect.left,
      y: e.clientY - blockRect.top,
    };
    e.preventDefault();
    e.stopPropagation();
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !blockRef.current) return;
    
    const parentRect = blockRef.current.parentElement!.getBoundingClientRect();
    let newX = e.clientX - parentRect.left - dragStartPos.current.x;
    let newY = e.clientY - parentRect.top - dragStartPos.current.y;
    
    newX = Math.max(0, Math.min(newX, parentRect.width - blockRef.current.offsetWidth));
    newY = Math.max(0, Math.min(newY, parentRect.height - blockRef.current.offsetHeight));

    blockRef.current.style.left = `${newX}px`;
    blockRef.current.style.top = `${newY}px`;
    blockRef.current.style.transform = 'none';
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    if (isDragging && blockRef.current) {
        onUpdate(blockData.id, {
            left: blockRef.current.style.left,
            top: blockRef.current.style.top,
            transform: 'none',
        });
    }
    setIsDragging(false);
  }, [isDragging, onUpdate, blockData.id]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);
  
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
        if (blockRef.current) {
             onUpdate(blockData.id, {
                width: blockRef.current.style.width,
                height: blockRef.current.style.height,
            });
        }
    });

    if (blockRef.current) {
        resizeObserver.observe(blockRef.current);
    }
    
    return () => resizeObserver.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockData.id, onUpdate]);


  const blockStyle: React.CSSProperties = {
    top: blockData.top,
    left: blockData.left,
    width: blockData.width,
    height: blockData.height,
    transform: blockData.transform,
    color: pageHasImage ? 'white' : 'inherit',
    position: 'absolute',
    border: `2px solid ${isActive ? '#facc15' : 'transparent'}`,
    padding: '8px',
    minWidth: '100px',
    minHeight: '50px',
    resize: isActive ? 'both' : 'none',
    overflow: 'hidden',
    zIndex: isActive ? 20 : 10,
    cursor: isDragging ? 'grabbing' : (!isActive ? 'pointer' : 'default'),
  };

  return (
    <>
      {isActive && selectedImageWrapper && (
          <ImageControls 
              imageWrapper={selectedImageWrapper}
              onUpdate={handleContentBlur}
              onClose={() => setSelectedImageWrapper(null)}
          />
      )}
      <div
        ref={blockRef}
        style={blockStyle}
        className="text-block"
        onClick={onFocus}
        data-block-id={blockData.id}
      >
        {isActive && (
          <div 
            onMouseDown={handleMouseDownOnHandle}
            className="absolute -top-3 -left-3 z-30 bg-brutal-yellow p-1.5 cursor-grab active:cursor-grabbing border-2 border-black"
            title="Move block"
          >
            <MoveIcon />
          </div>
        )}
        <div
          ref={contentRef}
          contentEditable={isActive}
          suppressContentEditableWarning={true}
          onFocus={onFocus}
          onBlur={handleContentBlur}
          className={`text-content w-full h-full outline-none ${blockData.font}`}
        />
      </div>
    </>
  );
};

export default TextBlock;