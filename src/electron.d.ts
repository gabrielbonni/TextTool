interface IElectronAPI {
  onTextReceived: (callback: (text: string) => void) => () => void;
  replaceText: (text: string) => void;
  copyToClipboard: (text: string) => void;
  minimizeWindow: () => void;
  improveText: (text: string, apiKey: string, action: 'improve' | 'rephrase' | 'translate' | 'shorten' | 'convert', targetLang?: string) => Promise<string>;
  resizeWindow: (width: number, height: number) => void;
  closeWindow: () => void;
  logMessage: (message: string) => void;
}

interface Window {
  electronAPI: IElectronAPI;
}
