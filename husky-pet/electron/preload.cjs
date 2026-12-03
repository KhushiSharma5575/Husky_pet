// Safe bridge between the pet (renderer) and the window (main process).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petAPI', {
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  moveBy: (dx, dy) => ipcRenderer.send('move-by', { dx, dy }),
  zoomies: () => ipcRenderer.send('zoomies'),
  showMenu: (state) => ipcRenderer.send('show-menu', state),
  onMenuAction: (callback) => {
    const handler = (_event, action) => callback(action);
    ipcRenderer.on('menu-action', handler);
    return () => ipcRenderer.removeListener('menu-action', handler);
  },
});
