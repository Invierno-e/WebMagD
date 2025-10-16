export enum Font {
  SPACE_MONO = 'font-space-mono',
  OSWALD = 'font-oswald',
  SPECIAL_ELITE = 'font-special-elite',
  ANTON = 'font-anton',
}

export interface TextBlockData {
  id: string;
  htmlContent: string;
  top: number | string;
  left: number | string;
  width: number | string;
  height: number | string;
  transform: string;
  font: Font;
}

export interface MagazinePage {
  id: number;
  imageUrl: string | null;
  textBlocks: TextBlockData[];
}

export type FormatCommand = 
  | 'bold' 
  | 'italic' 
  | 'underline' 
  | 'insertOrderedList' 
  | 'insertUnorderedList' 
  | 'fontSize' 
  | 'foreColor' 
  | 'backColor'
  | 'justifyLeft'
  | 'justifyCenter'
  | 'justifyRight'
  | 'justifyFull';