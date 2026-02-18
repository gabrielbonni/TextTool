import { app, BrowserWindow, globalShortcut, clipboard, ipcMain, Tray, Menu, nativeImage, systemPreferences, dialog, shell } from 'electron';
import path from 'node:path';
import { exec, spawn } from 'child_process';


function handleSquirrelEvent() {
  if (process.argv.length === 1) {
    return false;
  }

  const appFolder = path.resolve(process.execPath, '..');
  const rootAtomFolder = path.resolve(appFolder, '..');
  const updateDotExe = path.resolve(path.join(rootAtomFolder, 'Update.exe'));
  const exeName = path.basename(process.execPath);
  const iconPath = path.resolve(appFolder, 'resources/assets/icon.ico');

  const spawnUpdate = function (args: string[]) {
    let spawnedProcess;
    try {
      spawnedProcess = spawn(updateDotExe, args, { detached: true });
    } catch (error) {
    }
    return spawnedProcess;
  };

  const squirrelEvent = process.argv[1];
  switch (squirrelEvent) {
    case '--squirrel-install':
    case '--squirrel-updated':

      spawnUpdate(['--createShortcut', exeName, '--icon', iconPath]);

      setTimeout(app.quit, 1000);
      return true;

    case '--squirrel-uninstall':

      spawnUpdate(['--removeShortcut', exeName]);

      setTimeout(app.quit, 1000);
      return true;

    case '--squirrel-obsolete':
      app.quit();
      return true;
  }

  return false;
}

if (handleSquirrelEvent()) {

}

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

const createWindow = (isFirstRun: boolean = false) => {

  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'assets/icon.png')
    : path.join(__dirname, '../../assets/icon.png');

  mainWindow = new BrowserWindow({
    width: 600,
    height: 375,
    frame: false,
    transparent: true,
    hasShadow: false,
    alwaysOnTop: true,
    resizable: false,
    show: false,
    skipTaskbar: true,
    icon: iconPath,
    type: 'panel',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      sandbox: false,
    },
    title: 'TextTool',
    autoHideMenuBar: true,
  });


  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  if (isFirstRun) {
    setTimeout(() => {
      mainWindow.on('blur', () => {
        mainWindow?.hide();
      });
    }, 500);
  } else {
    mainWindow.on('blur', () => {
      mainWindow?.hide();
    });
  }
};

app.on('ready', () => {

  if (process.platform === 'darwin') {
    const forceHide = () => {
      app.dock.hide();
    };
    forceHide();

    const interval = setInterval(forceHide, 200);
    setTimeout(() => clearInterval(interval), 2000);

    app.setActivationPolicy('accessory');
  } else {

    app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
    app.commandLine.appendSwitch('disable-http-cache');
  }


  const gotTheLock = app.requestSingleInstanceLock();

  if (!gotTheLock) {
    app.quit();
    return;
  } else {
    app.on('second-instance', (event, commandLine, workingDirectory) => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });
  }


  app.setLoginItemSettings({
    openAtLogin: true,
    openAsHidden: false,
  });


  const isFirstRun = process.platform === 'win32' && process.argv.includes('--squirrel-firstrun');

  createWindow(isFirstRun);

  if (isFirstRun) {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  }


  const shortcutKey = process.platform === 'darwin' ? 'CommandOrControl+Option+K' : 'Control+Alt+K';
  const ret = globalShortcut.register(shortcutKey, async () => {
    const globalAny = global as any;
    if (!globalAny.hasLoggedStartup) {
      globalAny.hasLoggedStartup = true;
    }

    try {
      if (mainWindow && mainWindow.isVisible()) {
        mainWindow.hide();
        if (process.platform === 'darwin') {
          app.hide();
          app.dock.hide();
        }
      }

      clipboard.writeText('');

      setTimeout(() => {
        let copyPath = '';
        let copyCommand = '';

        if (process.platform === 'darwin') {
          copyPath = app.isPackaged
            ? path.join(process.resourcesPath, 'swift', 'copy')
            : path.join(__dirname, '../../resources/swift/copy');
          copyCommand = `"${copyPath}"`;
        } else {
          copyPath = app.isPackaged
            ? path.join(process.resourcesPath, 'windows', 'copy.vbs')
            : path.join(__dirname, '../../resources/windows/copy.vbs');
          copyCommand = `cscript //Nologo "${copyPath}"`;
        }

        exec(copyCommand, (error) => {
          if (error) {
          } else {
          }
        });

        let attempts = 0;
        const maxAttempts = 40;

        const showWindowWithText = (text: string) => {
          if (mainWindow) {
            if (process.platform === 'darwin') {
              app.dock.hide();
              setTimeout(() => {
                app.dock.hide();
                app.setActivationPolicy('accessory');
              }, 150);
            }
            mainWindow.setAlwaysOnTop(true, 'floating');
            mainWindow.setVisibleOnAllWorkspaces(true);
            mainWindow.show();
            mainWindow.focus();
            mainWindow.center();

            mainWindow.setSkipTaskbar(true);

            mainWindow.webContents.send('on-text-received', text);
          }
        };

        const checkClipboard = () => {
          if (!mainWindow) return;

          const text = clipboard.readText();
          if (text && text.trim().length > 0) {
            showWindowWithText(text);
          } else if (attempts < maxAttempts) {
            attempts++;
            setTimeout(checkClipboard, 100);
          } else {
            showWindowWithText('');
          }
        };

        setTimeout(checkClipboard, 100);
      }, 600);
    } catch (err) {
    }
  });

  if (!ret) {
    dialog.showErrorBox('Erro de Atalho', 'Falha ao registrar o atalho global (Ctrl+Alt+K). Verifique se outro aplicativo está usando este atalho.');
  }

  createTray();

  if (mainWindow) {
    if (process.platform === 'darwin') {
      app.dock.hide();
    }

    mainWindow.setVisibleOnAllWorkspaces(true);
    mainWindow.show();

    if (process.platform === 'darwin') {
      app.dock.hide();
      setTimeout(() => {
        app.dock.hide();
        app.setActivationPolicy('accessory');
      }, 150);
    }

  }

  triggerSwiftPermission();
});

function triggerSwiftPermission() {
  if (process.platform !== 'darwin') return;

  const copyPath = app.isPackaged
    ? path.join(process.resourcesPath, 'swift', 'copy')
    : path.join(__dirname, '../../resources/swift/copy');

  const pastePath = app.isPackaged
    ? path.join(process.resourcesPath, 'swift', 'paste')
    : path.join(__dirname, '../../resources/swift/paste');

  exec(`"${copyPath}"`, (error) => { });

  exec(`"${pastePath}"`, (error) => { });
}

function createTray() {
  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'assets/icon.png')
    : path.join(__dirname, '../../assets/icon.png');

  let icon = nativeImage.createFromPath(iconPath);
  icon = icon.resize({ width: 22, height: 22 });
  icon.setTemplateImage(false);

  tray = new Tray(icon);

  const showAppWindow = () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();

      if (process.platform === 'darwin') {
        app.dock.hide();
        app.setActivationPolicy('accessory');
        mainWindow.setSkipTaskbar(true);

        setTimeout(() => {
          app.dock.hide();
          app.setActivationPolicy('accessory');
        }, 150);
      }

      mainWindow.setVisibleOnAllWorkspaces(true);
      mainWindow.show();

      mainWindow.setSkipTaskbar(true);

      if (process.platform === 'darwin') {
        app.dock.hide();
      }

      mainWindow.focus();

      if (process.platform === 'darwin') {
        app.dock.hide();
      }
    }
  };

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Abrir',
      click: showAppWindow
    },
    {
      type: 'separator'
    },
    {
      label: 'Encerrar',
      click: () => {
        if (tray) {
          tray.destroy();
        }
        globalShortcut.unregisterAll();
        app.quit();
      }
    }
  ]);

  tray.setToolTip('TextTool - Melhorador de Texto');

  tray.on('right-click', () => {
    tray.popUpContextMenu(contextMenu);
  });

  tray.on('click', () => {
    showAppWindow();
  });
}

ipcMain.on('resize-window', (_event, { width, height }) => {
  if (mainWindow) {
    mainWindow.setSize(width, height);
    mainWindow.center();
  }
});

ipcMain.on('copy-to-clipboard', (_event, text: string) => {
  clipboard.writeText(text);
});

ipcMain.on('replace-text', (_event, text: string) => {
  clipboard.writeText(text);

  if (mainWindow) {
    mainWindow.setAlwaysOnTop(false);
    mainWindow.hide();
  }

  if (process.platform === 'darwin') {
    app.hide();
  } else {
    mainWindow?.minimize();
  }

  setTimeout(() => {
    let pastePath = '';
    let pasteCommand = '';

    if (process.platform === 'darwin') {
      pastePath = app.isPackaged
        ? path.join(process.resourcesPath, 'swift', 'paste')
        : path.join(__dirname, '../../resources/swift/paste');
      pasteCommand = `"${pastePath}"`;
    } else {
      pastePath = app.isPackaged
        ? path.join(process.resourcesPath, 'windows', 'paste.vbs')
        : path.join(__dirname, '../../resources/windows/paste.vbs');
      pasteCommand = `cscript //Nologo "${pastePath}"`;
    }

    exec(pasteCommand, (error) => {
      if (error) {
        console.error('Failed to paste text:', error);
      }
    });
  }, 800);
});

ipcMain.on('minimize-window', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

ipcMain.on('close-window', () => {
  if (mainWindow) {
    mainWindow.hide();
    if (process.platform === 'darwin') {
      app.dock.hide();
    }
  }
});

ipcMain.on('log-message', (_event, message) => {
});

import { GoogleGenerativeAI } from '@google/generative-ai';

ipcMain.handle('improve-text', async (_event, text: string, apiKey: string, action: 'improve' | 'rephrase' | 'translate' | 'shorten' | 'convert' = 'improve', targetLang: string = '') => {
  if (!apiKey) {
    throw new Error('API key is required');
  }

  const cleanKey = apiKey.trim();
  const modelsToTry = [
    'gemini-2.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-2.5-flash',
    'gemini-flash-latest',
    'gemini-2.0-flash-lite'
  ];

  for (const modelName of modelsToTry) {
    try {
      const genAI = new GoogleGenerativeAI(cleanKey);
      const model = genAI.getGenerativeModel({ model: modelName });

      let systemInstruction = '';
      if (action === 'rephrase') {
        systemInstruction = `Refine the writing of the following text to be more professional and clear.
        
        CRITICAL RULES:
        1. PRESERVE the original language. If text is in English, output English. If Portuguese, output Portuguese.
        2. Output ONLY the rephrased text. Do NOT add greetings (e.g., "Dear", "Prezado"), signatures, or placeholders like "[Name]".
        3. Maintain the exact same information. Do not add or remove facts.
        4. If the text is a sentence fragment, keep it as a fragment.`;
      } else if (action === 'translate') {
        systemInstruction = `You are a professional translator. 
        Translate the text below to Portuguese (Brazil). 
        If the text is already in Portuguese, return it exactly as is.
        Output ONLY the translation, with no extra text.`;
      } else if (action === 'shorten') {
        systemInstruction = `Shorten the following text, making it more concise and direct.
        
        CRITICAL RULES:
        1. PRESERVE the original language.
        2. Remove unnecessary words but keep essential information.
        3. Output ONLY the shortened text.`;
      } else if (action === 'convert') {
        const lang = targetLang || 'English';
        systemInstruction = `You are a professional translator. 
        Translate the text below to ${lang}. 
        Output ONLY the translation, with no extra text.`;
      } else {
        systemInstruction = `Correct grammar and spelling errors in the following text.
        
        CRITICAL RULES:
        1. PRESERVE the original language.
        2. Make minimal changes to fix errors.
        3. Output ONLY the corrected text.`;
      }

      const prompt = `${systemInstruction}\n\n${text}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      continue;
    }
  }

  throw new Error('As Requisições/Tokens se esgotaram, tente novamente daqui a pouco...');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (process.platform === 'darwin') {
    app.dock.hide();
  }

  if (mainWindow) {
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    mainWindow.show();
    if (process.platform === 'darwin') {
      app.dock.hide();
      setTimeout(() => {
        app.dock.hide();
        app.setActivationPolicy('accessory');
      }, 150);
    }
    mainWindow.focus();

  } else {
    createWindow();
    if (mainWindow) {
      mainWindow.show();
      if (process.platform === 'darwin') {
        app.dock.hide();
        setTimeout(() => {
          app.dock.hide();
          app.setActivationPolicy('accessory');
        }, 150);
      }
      mainWindow.focus();
    }
  }
});
