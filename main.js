const { app, BrowserWindow, ipcMain, dialog, screen, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { initDatabase, queryAll, queryOne, execute, saveDatabase } = require('./electron/database');

let controlWindow = null;
let projectorWindow = null;

const MEDIA_EXT = {
  audio: ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac'],
  video: ['.mp4', '.webm', '.mov', '.m4v', '.mkv'],
  image: ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp']
};

function kindOf(file) {
  const ext = path.extname(file).toLowerCase();
  for (const k of Object.keys(MEDIA_EXT)) {
    if (MEDIA_EXT[k].includes(ext)) return k;
  }
  return null;
}

function scanFolder(dir, depth = 0, out = []) {
  if (depth > 4) return out;
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      scanFolder(full, depth + 1, out);
    } else {
      const kind = kindOf(e.name);
      if (kind) {
        out.push({
          name: e.name,
          kind,
          url: pathToFileURL(full).href,
          folder: path.basename(dir),
          path: full
        });
      }
    }
  }
  return out;
}

function createControlWindow() {
  controlWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1200,
    minHeight: 720,
    title: 'Agape Church Media Control System — Operator Studio',
    backgroundColor: '#0d1017',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  controlWindow.setMenuBarVisibility(false);

  // If built React bundle exists, load it; otherwise fallback to dev or index.html
  const distIndex = path.join(__dirname, 'dist-react', 'index.html');
  if (fs.existsSync(distIndex)) {
    controlWindow.loadFile(distIndex);
  } else {
    controlWindow.loadFile('index.html');
  }

  controlWindow.on('closed', () => {
    controlWindow = null;
    if (projectorWindow) projectorWindow.close();
    app.quit();
  });
}

function createProjectorWindow() {
  const displays = screen.getAllDisplays();
  const primary = screen.getPrimaryDisplay();
  const secondary = displays.find(d => d.id !== primary.id);

  const opts = {
    title: 'Audience Presentation Output — AgapeMedia',
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      autoplayPolicy: 'no-user-gesture-required'
    }
  };

  if (secondary) {
    Object.assign(opts, {
      x: secondary.bounds.x,
      y: secondary.bounds.y,
      width: secondary.bounds.width,
      height: secondary.bounds.height,
      frame: false,
      fullscreen: true
    });
  } else {
    // Single display fallback: floating preview window
    Object.assign(opts, {
      width: 960,
      height: 540,
      x: 100,
      y: 100,
      frame: true,
      fullscreen: false
    });
  }

  projectorWindow = new BrowserWindow(opts);
  projectorWindow.setMenuBarVisibility(false);
  projectorWindow.loadFile('projector.html');

  projectorWindow.on('closed', () => {
    projectorWindow = null;
  });
}

// Presentation Syncing (control -> audience projector)
ipcMain.on('sync-live', (event, payload) => {
  for (const w of BrowserWindow.getAllWindows()) {
    if (w.webContents.id !== event.sender.id) {
      w.webContents.send('sync-live', payload);
    }
  }
});

ipcMain.on('sync', (event, msg) => {
  for (const w of BrowserWindow.getAllWindows()) {
    if (w.webContents.id !== event.sender.id) {
      w.webContents.send('sync', msg);
    }
  }
});

// Display Management
ipcMain.handle('get-displays', () => {
  const primaryId = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map((d, index) => ({
    id: d.id,
    label: d.label || `Display ${index + 1} (${d.bounds.width}x${d.bounds.height})`,
    bounds: d.bounds,
    isPrimary: d.id === primaryId
  }));
});

ipcMain.handle('set-audience-display', (_e, displayId) => {
  if (!projectorWindow) return false;
  const target = screen.getAllDisplays().find(d => d.id === displayId);
  if (!target) return false;

  projectorWindow.setBounds(target.bounds);
  projectorWindow.setFullScreen(true);
  return true;
});

ipcMain.handle('toggle-projector-fullscreen', () => {
  if (projectorWindow) {
    projectorWindow.setFullScreen(!projectorWindow.isFullScreen());
    return projectorWindow.isFullScreen();
  }
  return false;
});

ipcMain.handle('display-info', () => ({
  count: screen.getAllDisplays().length
}));

// SQLite Database Operations
ipcMain.handle('db-query-all', (_e, sql, params) => queryAll(sql, params));
ipcMain.handle('db-query-one', (_e, sql, params) => queryOne(sql, params));
ipcMain.handle('db-execute', (_e, sql, params) => execute(sql, params));

ipcMain.handle('db-export-backup', async () => {
  const result = await dialog.showSaveDialog(controlWindow, {
    title: 'Export Church Database Backup',
    defaultPath: 'agape_church_backup.sqlite',
    filters: [{ name: 'SQLite Database', extensions: ['sqlite', 'db'] }]
  });
  if (result.canceled || !result.filePath) return { success: false };

  saveDatabase();
  const dbSrc = path.join(__dirname, 'data', 'agape_media.sqlite');
  if (fs.existsSync(dbSrc)) {
    fs.copyFileSync(dbSrc, result.filePath);
    return { success: true, filePath: result.filePath };
  }
  return { success: false };
});

// File System / Media Management
ipcMain.handle('pick-media-folder', async () => {
  const r = await dialog.showOpenDialog(controlWindow, {
    properties: ['openDirectory']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return {
    folder: r.filePaths[0],
    files: scanFolder(r.filePaths[0])
  };
});

ipcMain.handle('rescan-folder', async (_e, dir) => {
  return { folder: dir, files: scanFolder(dir) };
});

ipcMain.handle('pick-media-files', async (_e, options) => {
  const r = await dialog.showOpenDialog(controlWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Media & Presentation Files', extensions: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'mp3', 'wav'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (r.canceled || !r.filePaths.length) return [];
  return r.filePaths.map(fp => ({
    name: path.basename(fp),
    kind: kindOf(fp) || 'file',
    url: pathToFileURL(fp).href,
    path: fp
  }));
});

ipcMain.handle('pick-logo', async () => {
  const r = await dialog.showOpenDialog(controlWindow, {
    properties: ['openFile'],
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'svg', 'webp'] }]
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return pathToFileURL(r.filePaths[0]).href;
});

// Lifecycle
app.whenReady().then(async () => {
  const menuTemplate = [
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'delete' },
        { role: 'selectAll' }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));

  await initDatabase();
  createControlWindow();
  createProjectorWindow();

  screen.on('display-added', () => {
    if (controlWindow) controlWindow.webContents.send('displays-changed');
  });
  screen.on('display-removed', () => {
    if (controlWindow) controlWindow.webContents.send('displays-changed');
  });
});

app.on('window-all-closed', () => {
  saveDatabase();
  app.quit();
});
