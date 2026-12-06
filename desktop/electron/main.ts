import path from "node:path";
import { app, BrowserWindow } from "electron";
import { openDatabase, closeDatabase } from "./db/connection";
import { registerIpcHandlers } from "./ipc/register";

const isDev = !app.isPackaged;

function resolveDbPath(): string {
  if (process.env.UT_DB_PATH) {
    return process.env.UT_DB_PATH;
  }
  // Always userData — never install/temp directories
  return path.join(app.getPath("userData"), "universal-tracker.sqlite");
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: "Universal Tracker",
    backgroundColor: "#ecfeff",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    const url = process.env.VITE_DEV_SERVER_URL ?? "http://localhost:5173";
    void win.loadURL(url);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    void win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

app.whenReady().then(() => {
  openDatabase(resolveDbPath());
  registerIpcHandlers();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  closeDatabase();
});
