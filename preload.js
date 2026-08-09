// Preload Script - This is a bridge between the web page and Electron
// It lets the web page talk to the main application safely

const { contextBridge, ipcRenderer } = require("electron");

// Expose safe functions to the web page through the "api" object
contextBridge.exposeInMainWorld("api", {
  // Ask a question and get an answer from the query engine
  ask: (query) => ipcRenderer.invoke("ask", query),
  
  // Hide the main window
  hide: () => ipcRenderer.send("hide-window"),
  
  // Listen for the signal to focus on the input box
  onFocusInput: (callback) => ipcRenderer.on("focus-input", callback)
});
