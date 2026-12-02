import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import type { Request, Response, Express } from "express";
import { PUBLIC_STORAGE_ORIGIN, registerPublicStorageRoute, servePublicStorage } from "./publicStorageRoute";

function context(suffix: string) {
  const req = { params: { 0: suffix } } as unknown as Request;
  const res = { status: vi.fn(), json: vi.fn(), redirect: vi.fn(), setHeader: vi.fn() };
  res.status.mockReturnValue(res);
  return { req, res, response: res as unknown as Response };
}

describe("legacy preview public storage fallback", () => {
  it("mounts only under the public storage prefix", () => {
    const get = vi.fn();
    registerPublicStorageRoute({ get } as unknown as Express);
    expect(get).toHaveBeenCalledWith("/manus-storage/public/*", servePublicStorage);
  });

  it("redirects to the stable platform path without persisting an expiring CDN URL", () => {
    const { req, res, response } = context("photo.jpg");
    servePublicStorage(req, response);
    expect(res.redirect).toHaveBeenCalledWith(302, `${PUBLIC_STORAGE_ORIGIN}/manus-storage/public/photo.jpg`);
    expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });

  it("rejects traversal and malformed keys without redirecting", () => {
    for (const suffix of ["", "../private/document.pdf", "x/../../secret", "x//y", "photo%2Fsecret.jpg", "x\\y", ".", "x/./y"]) {
      const { req, res, response } = context(suffix);
      servePublicStorage(req, response);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.redirect).not.toHaveBeenCalled();
    }
  });

  it("allows nested public keys without crossing into the private prefix", () => {
    const { req, res, response } = context("equipment/photo-01.jpg");
    servePublicStorage(req, response);
    expect(res.redirect).toHaveBeenCalledWith(302, `${PUBLIC_STORAGE_ORIGIN}/manus-storage/public/equipment/photo-01.jpg`);
  });

  it("registers the fallback only in development, avoiding published-site redirect loops", () => {
    const source = fs.readFileSync("server/_core/index.ts", "utf8");
    expect(source).toContain('if (process.env.NODE_ENV === "development") registerPublicStorageRoute(app);');
  });
});
