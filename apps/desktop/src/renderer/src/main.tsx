import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { RendererErrorBoundary } from "./components/debug/RendererErrorBoundary";
import "./styles/globals.css";

function installRendererDiagnostics(): void {
  window.addEventListener("error", (event) => {
    console.error("[renderer][window.error]", {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    console.error("[renderer][unhandledrejection]", event.reason);
  });
}

function mountApp(): void {
  const rootElement = document.getElementById("root");
  console.info("[renderer][bootstrap] mountApp called", {
    hasRootElement: Boolean(rootElement)
  });

  if (!rootElement) {
    const error = new Error('Renderer root element with id="root" was not found.');
    console.error("[renderer][bootstrap] missing root element", error);
    throw error;
  }

  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <RendererErrorBoundary>
        <App />
      </RendererErrorBoundary>
    </React.StrictMode>
  );

  console.info("[renderer][bootstrap] React render scheduled");
}

installRendererDiagnostics();
mountApp();
