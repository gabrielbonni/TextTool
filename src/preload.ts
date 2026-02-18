import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    onTextReceived: (callback: (text: string) => void) => {
        const subscription = (_event: unknown, text: string) => callback(text);
        ipcRenderer.on('on-text-received', subscription);
        return () => {
            ipcRenderer.removeListener('on-text-received', subscription);
        };
    },
    replaceText: (text: string) => ipcRenderer.send('replace-text', text),
    copyToClipboard: (text: string) => ipcRenderer.send('copy-to-clipboard', text),
    minimizeWindow: () => ipcRenderer.send('minimize-window'),
    improveText: (text: string, apiKey: string, action: 'improve' | 'rephrase' | 'translate' | 'shorten' | 'convert', targetLang?: string) => ipcRenderer.invoke('improve-text', text, apiKey, action, targetLang),
    resizeWindow: (width: number, height: number) => ipcRenderer.send('resize-window', { width, height }),
    closeWindow: () => ipcRenderer.send('close-window'),
    logMessage: (message: string) => ipcRenderer.send('log-message', message),
});
