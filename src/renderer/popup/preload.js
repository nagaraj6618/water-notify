const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('popupAPI', {
  sendAction: (action) => ipcRenderer.send('popup:action', action),
  // Strip the raw IPC event so renderer code only ever sees the payload.
  onPlayEnter: (callback) =>
    ipcRenderer.on('popup:play-enter', (_event, payload) => callback(payload)),
});
