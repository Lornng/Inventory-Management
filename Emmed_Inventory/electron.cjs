const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

console.log('[Electron Main] Script started.'); // <--- Add this

function createWindow() {
  const indexPath = path.join(__dirname, 'dist', 'index.html');

  console.log('[Electron] Resolved index.html path:', indexPath); // <--- Add this
  console.log('[Electron] Does index.html exist?', fs.existsSync(indexPath)); // <--- Add this

  if (!fs.existsSync(indexPath)) {
    console.error('[Electron] index.html not found!');
    return;
  }

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      // Add this for better debugging in Electron's main process context
      // contextIsolation: true // Already there, good!
      // preload: path.join(__dirname, 'preload.js') // if you had one
    },
  });

  console.log('[Electron] Loading file...');
  win.loadFile(indexPath).then(() => { // Using .then() for clarity on success
    console.log('[Electron] File loaded successfully!');
  }).catch(err => {
    console.error('[Electron] Failed to load file:', err);
  });

  win.webContents.on('did-finish-load', () => { // fires after all content is loaded
    console.log('[Electron] Web content finished loading!');
  });

  win.webContents.on('did-fail-load', (e, code, desc) => {
    console.error('[Electron] Web load failed:', code, desc);
  });

  win.webContents.on('dom-ready', () => {
    console.log('[Electron] DOM ready!');
  });

  //This is used open the console log
  // win.webContents.openDevTools();
  // console.log('[Electron] DevTools requested.'); // <--- Add this
}

app.whenReady().then(() => {
  console.log('[Electron] App ready');
  createWindow();
}).catch(err => { // Catch errors if app.whenReady() fails
    console.error('[Electron] Failed to make app ready:', err);
});

app.on('window-all-closed', () => {
  console.log('[Electron] All windows closed');
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('quit', () => {
    console.log('[Electron] App is quitting.'); // <--- Add this
});

app.on('ready', () => { // 'ready' is an older event, but can sometimes catch things
    console.log('[Electron] App ready (legacy event)');
});

// Handle uncaught exceptions in the main process
process.on('uncaughtException', (error) => {
    console.error('[Electron Main Process] Uncaught Exception:', error);
    app.quit();
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('[Electron Main Process] Unhandled Rejection at:', promise, 'reason:', reason);
    app.quit();
});