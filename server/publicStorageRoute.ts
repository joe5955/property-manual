import type { Express, Request, Response } from "express";

// This property's platform route signs against the current managed-storage CDN.
// The old template's storageGet helper still signs against a retired CDN, so it cannot
// serve newly uploaded objects. Keep stable /manus-storage paths in the content;
// only the development preview redirects to the published platform's public route.
export const PUBLIC_STORAGE_ORIGIN = "https://propertyman-qmumftsu.manus.space";

export function servePublicStorage(req: Request, res: Response): void {
  const suffix = req.params[0] ?? "";
  if (!suffix || !/^[A-Za-z0-9_./-]+$/.test(suffix) || suffix.split("/").some(part => !part || part === "." || part === "..")) {
    res.status(400).json({ error: "Invalid public storage key" });
    return;
  }
  // Public-only route. Never serve private keys or persist expiring signed URLs.
  res.setHeader("Cache-Control", "private, no-store");
  res.redirect(302, `${PUBLIC_STORAGE_ORIGIN}/manus-storage/public/${suffix}`);
}

export function registerPublicStorageRoute(app: Express): void {
  app.get("/manus-storage/public/*", servePublicStorage);
}
