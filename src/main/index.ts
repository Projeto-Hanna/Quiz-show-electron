import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  nativeImage,
  session,
  shell,
} from 'electron';
import { writeFile } from 'fs/promises';
import path, { join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const iconPath = app.isPackaged
    ? join(process.resourcesPath, 'public/logo.png')
    : join(__dirname, '../../resources/logo.png');
  const customIcon = nativeImage.createFromPath(iconPath);

  const win = new BrowserWindow({
    icon: customIcon,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.mjs'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const isDev = !app.isPackaged;

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (isDev && targetUrl.startsWith('http://localhost:5173')) {
      return;
    }
    event.preventDefault();
  });

  win.maximize();
  win.show();

  // Open debug tools:
  // win.webContents.openDevTools();

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

ipcMain.on('app:exit', () => {
  app.quit();
});

ipcMain.on('app:open-external', async (_event, url: string) => {
  if (!url) return;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return;
    await shell.openExternal(parsed.toString());
  } catch {}
});

ipcMain.handle(
  'file:save-json',
  async (event, content: string, defaultFileName = 'questions.json') => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const dialogOptions = {
      title: 'Exportar perguntas',
      defaultPath: defaultFileName,
      filters: [{ name: 'Arquivos JSON', extensions: ['json'] }],
    };

    const { canceled, filePath } = win
      ? await dialog.showSaveDialog(win, dialogOptions)
      : await dialog.showSaveDialog(dialogOptions);

    if (canceled || !filePath) {
      return { canceled: true };
    }

    await writeFile(filePath, content, 'utf-8');
    return { canceled: false, fileName: path.basename(filePath) };
  },
);

Menu.setApplicationMenu(null);

app.whenReady().then(() => {
  if (app.isPackaged) {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https: wss: http: ws:; object-src 'none'; base-uri 'self'; form-action 'self'",
          ],
        },
      });
    });
  }
  createWindow();
});

if (process.platform === 'darwin') {
  const iconPath = app.isPackaged
    ? join(process.resourcesPath, 'public/logo.png')
    : join(__dirname, '../../resources/logo.png');
  const image = nativeImage.createFromPath(iconPath);
  app.dock?.setIcon(image);
}
