// Main Process - This is the heart of the Electron application
// It creates the window, handles the hotkey, and manages communication between parts

const { app, BrowserWindow, globalShortcut, ipcMain, screen } = require("electron");
const path = require("path");
const { answer } = require("./query-engine");

let win = null;

// Create the main application window
function createWindow() {
  // Get screen size to center the window
  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;
  
  win = new BrowserWindow({
    width: 400,
    height: 300,
    // Center the window on the screen
    x: Math.round((screenW - 400) / 2),
    y: Math.round((screenH - 300) / 2),
    frame: false,          // Remove the title bar for a clean look
    resizable: false,      // Keep the window size fixed
    alwaysOnTop: true,     // Always stay on top of other windows
    skipTaskbar: true,     // Don't show in the taskbar
    show: false,           // Start hidden, show with hotkey
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true  // Security feature
    }
  });

  // Load the HTML file for the user interface
  win.loadFile("index.html");

  // Hide the window when you click away from it
  // This makes it feel instant when you use the hotkey again
  win.on("blur", () => {
    if (win && !win.webContents.isDevToolsOpened()) win.hide();
  });
}

// Show or hide the window when you press the hotkey
function toggleWindow() {
  if (!win) return;
  
  if (win.isVisible()) {
    win.hide();
  } else {
    win.show();
    win.focus();
    // Tell the web page to focus on the input box
    win.webContents.send("focus-input");
  }
}

// When Electron is ready, set everything up
app.whenReady().then(() => {
  createWindow();

  // Register the global hotkey to open/close the window
  // You can change this if it conflicts with another app
  const HOTKEY = "CommandOrControl+Shift+Space";
  const registered = globalShortcut.register(HOTKEY, toggleWindow);
  if (!registered) {
    console.error(`Failed to register hotkey ${HOTKEY} - it may be in use by another app.`);
  }

  // Handle questions from the web page
  ipcMain.handle("ask", (_event, query) => {
    try {
      return answer(query);
    } catch (err) {
      return `Error: ${err.message}`;
    }
  });

  // Handle the request to hide the window
  ipcMain.on("hide-window", () => {
    if (win) win.hide();
  });
});

// Clean up when the app is quitting
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

// Keep the app running even when all windows are closed
// This is needed so the hotkey keeps working
app.on("window-all-closed", () => {
  // Don't quit - keep running in background
});
