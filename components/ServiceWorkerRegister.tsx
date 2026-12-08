"use client";

import { useEffect } from "react";

/**
 * Registers the offline shell service worker. Kept deliberately small:
 * if registration is unavailable or fails, the app simply runs without an
 * offline shell.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // No offline shell on this device; the app still works online.
      });
    }
  }, []);
  return null;
}
