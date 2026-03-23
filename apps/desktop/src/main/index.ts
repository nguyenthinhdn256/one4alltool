import { app, BrowserWindow } from "electron";
import path from "node:path";
import { registerProjectIpc } from "./ipc/projectIpc";
import { registerRuntimeIpc } from "./ipc/runtimeIpc";
import { getMainLogPath, logMain, serializeError } from "./logger";

const isDev = !app.isPackaged;

function attachWindowDiagnostics(window: BrowserWindow): void {
  const webContents = window.webContents;

  window.on("ready-to-show", () => {
    logMain("window", "ready-to-show", { title: window.getTitle() });
  });

  window.on("unresponsive", () => {
    logMain("window", "renderer became unresponsive");
  });

  window.on("responsive", () => {
    logMain("window", "renderer responsive again");
  });

  window.on("closed", () => {
    logMain("window", "window closed");
  });

  webContents.on("did-start-loading", () => {
    logMain("renderer", "did-start-loading", { url: webContents.getURL() });
  });

  webContents.on("dom-ready", () => {
    logMain("renderer", "dom-ready", { url: webContents.getURL() });
  });

  webContents.on("did-finish-load", () => {
    logMain("renderer", "did-finish-load", { url: webContents.getURL() });
  });

  webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    logMain("renderer", "did-fail-load", {
      errorCode,
      errorDescription,
      validatedURL,
      isMainFrame
    });
  });

  webContents.on("render-process-gone", (_event, details) => {
    logMain("renderer", "render-process-gone", details);
  });

  webContents.on("console-message", (_event, level, message, line, sourceId) => {
    logMain("renderer:console", message, { level, line, sourceId });
  });
}

function createWindow(): BrowserWindow {
  const preloadPath = path.join(__dirname, "../preload/index.mjs");
  const productionHtmlPath = path.join(__dirname, "../renderer/index.html");

  logMain("app", "createWindow called", {
    isDev,
    preloadPath,
    productionHtmlPath,
    rendererUrl: process.env.ELECTRON_RENDERER_URL
  });

  const window = new BrowserWindow({
    width: 1600,
    height: 980,
    minWidth: 1280,
    minHeight: 800,
    backgroundColor: "#020617",
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  attachWindowDiagnostics(window);

  registerProjectIpc();
  registerRuntimeIpc(window);

  if (isDev) {
    const rendererUrl = process.env.ELECTRON_RENDERER_URL;

    logMain("app", "loading renderer URL", { url: rendererUrl });

    if (!rendererUrl) {
      logMain("app", "missing ELECTRON_RENDERER_URL in dev mode");
      throw new Error("ELECTRON_RENDERER_URL is missing in dev mode");
    }

    void window.loadURL(rendererUrl);
  } else {
    logMain("app", "loading renderer file", { file: productionHtmlPath });
    void window.loadFile(productionHtmlPath);
  }

  return window;
}

process.on("uncaughtException", (error) => {
  logMain("process", "uncaughtException", serializeError(error));
});

process.on("unhandledRejection", (reason) => {
  logMain("process", "unhandledRejection", serializeError(reason));
});

app.whenReady().then(() => {
  logMain("app", "whenReady", {
    isDev,
    platform: process.platform,
    versions: process.versions,
    logPath: getMainLogPath()
  });

  createWindow();

  app.on("activate", () => {
    logMain("app", "activate", { windowCount: BrowserWindow.getAllWindows().length });
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  logMain("app", "window-all-closed", { platform: process.platform });
  if (process.platform !== "darwin") {
    app.quit();
  }
});