
export interface Shortcut {
  id: string;
  name: string;
  url: string;
  alias: string;
  category: 'Work' | 'Social' | 'Dev' | 'Other';
}

export interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info';
  timestamp: Date;
}

export enum CommandType {
  SEARCH = 'SEARCH',
  URL = 'URL',
  INTERNAL = 'INTERNAL'
}
