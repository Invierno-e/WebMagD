import React from 'react';
import ReactDOM from 'react-dom/client';
import { MagazinePage, TextBlockData } from '../types';

// A non-interactive version of TextBlock for printing
const PrintableTextBlock: React.FC<{ block: TextBlockData, pageHasImage: boolean }> = ({ block, pageHasImage }) => {
  const style: React.CSSProperties = {
    position: 'absolute',
    top: block.top,
    left: block.left,
    width: block.width,
    height: block.height,
    transform: block.transform,
    padding: '8px',
    color: pageHasImage ? 'white' : 'inherit',
    overflow: 'hidden',
    wordWrap: 'break-word',
  };
  return (
    <div style={style} className={block.font}>
      <div dangerouslySetInnerHTML={{ __html: block.htmlContent }} />
    </div>
  );
};

// A non-interactive version of EditorPanel for printing
const PrintablePage: React.FC<{ page: MagazinePage }> = ({ page }) => {
  const pageStyle: React.CSSProperties = {
    width: '840px', // A4 at 96 DPI * 2.5 scale factor for better quality
    height: '1188px',
    position: 'relative',
    backgroundColor: 'white',
    backgroundImage: page.imageUrl ? `url(${page.imageUrl})` : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    overflow: 'hidden',
  };

  return (
    <div style={pageStyle}>
      <div className="absolute inset-0 p-12">
        <div className="w-full h-full relative">
          {page.textBlocks.map(block => (
            <PrintableTextBlock key={block.id} block={block} pageHasImage={!!page.imageUrl} />
          ))}
        </div>
      </div>
      <div className={`w-full text-center absolute bottom-4 left-0 right-0 text-sm ${page.imageUrl ? 'text-gray-200' : 'text-gray-400'}`}>
        Page {page.id}
      </div>
    </div>
  );
};

export const exportMagazineToPDF = async (pages: MagazinePage[], onProgress: (message: string) => void) => {
  const { jsPDF } = (window as any).jspdf;
  const html2canvas = (window as any).html2canvas;
  
  if (!jsPDF || !html2canvas) {
    console.error('jsPDF or html2canvas not loaded');
    onProgress('Error: PDF library not found.');
    return;
  }
  
  onProgress('Preparing document...');
  // Wait for web fonts to be ready to prevent them from being missed by html2canvas
  await document.fonts.ready;

  const doc = new jsPDF('p', 'mm', 'a4');
  const A4_WIDTH_MM = 210;
  const A4_HEIGHT_MM = 297;

  // Create a hidden container for off-screen rendering
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  document.body.appendChild(container);
  
  const root = ReactDOM.createRoot(container);

  for (let i = 0; i < pages.length; i++) {
    onProgress(`Processing Page ${i + 1} of ${pages.length}...`);
    
    // Render the printable page off-screen. In React 18, render is async and has no callback.
    root.render(<PrintablePage page={pages[i]} />);
    
    // We must wait for the next tick for React to commit the update to the DOM.
    // A longer timeout also helps ensure images have time to load into the DOM.
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const pageElement = container.firstChild as HTMLElement;
      if (!pageElement) throw new Error("Could not find the rendered page element for capture.");

      const canvas = await html2canvas(pageElement, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        width: 840,
        height: 1188,
        windowWidth: 840,
        windowHeight: 1188
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      
      if (i > 0) {
        doc.addPage();
      }
      doc.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM);
    } catch (error) {
      console.error(`Error generating page ${i + 1}:`, error);
      if (i > 0) doc.addPage();
      doc.text(`Error: Could not render page ${i + 1}.`, 105, 148, { align: 'center' });
    }
  }

  // Cleanup
  root.unmount();
  document.body.removeChild(container);

  onProgress('Saving PDF...');
  doc.save('digital_magazine.pdf');
};