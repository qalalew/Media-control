const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  database: {
    queryAll: (sql, params) => ipcRenderer.invoke('db-query-all', sql, params),
    queryOne: (sql, params) => ipcRenderer.invoke('db-query-one', sql, params),
    execute: (sql, params) => ipcRenderer.invoke('db-execute', sql, params),
    exportBackup: () => ipcRenderer.invoke('db-export-backup'),
  },
  display: {
    getDisplays: () => ipcRenderer.invoke('get-displays'),
    setAudienceDisplay: (displayId) => ipcRenderer.invoke('set-audience-display', displayId),
    toggleProjectorFullscreen: () => ipcRenderer.invoke('toggle-projector-fullscreen'),
  },
  media: {
    pickFolder: () => ipcRenderer.invoke('pick-media-folder'),
    rescanFolder: (dir) => ipcRenderer.invoke('rescan-folder', dir),
    pickFiles: (options) => ipcRenderer.invoke('pick-media-files', options),
    pickLogo: () => ipcRenderer.invoke('pick-logo'),
  },
  presentation: {
    syncLive: (payload) => ipcRenderer.send('sync-live', payload),
    onLiveUpdate: (callback) => {
      const handler = (_event, payload) => callback(payload);
      ipcRenderer.on('sync-live', handler);
      return () => ipcRenderer.removeListener('sync-live', handler);
    }
  }
});

// Backwards compatibility for legacy scripts
contextBridge.exposeInMainWorld('agape', {
  send: (msg) => ipcRenderer.send('sync', msg),
  onMessage: (cb) => ipcRenderer.on('sync', (_e, msg) => cb(msg)),
  pickMediaFolder: () => ipcRenderer.invoke('pick-media-folder'),
  rescanFolder: (dir) => ipcRenderer.invoke('rescan-folder', dir),
  pickLogo: () => ipcRenderer.invoke('pick-logo'),
  toggleProjectorFullscreen: () => ipcRenderer.invoke('toggle-projector-fullscreen'),
  displayInfo: () => ipcRenderer.invoke('display-info')
});
