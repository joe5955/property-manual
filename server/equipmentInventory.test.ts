import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EquipmentPhotoGallery from "../client/src/components/EquipmentPhotoGallery";

const readJson = (file: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), file), "utf8"));
const inventory = readJson("client/src/data/equipment-inventory.json");
const manual = readJson("client/src/data/manual-data.json");
const section = manual.sections.find((s: any) => s.id === inventory.sectionId);
const getItem = (id: string) => inventory.items.find((item: any) => item.id === id);
const getSub = (id: string) => section.subsections.find((sub: any) => sub.id === id);
const photos = inventory.items.flatMap((item: any) => item.photos);

// Exact counts deliberately describe this owner-provided batch, not the estate's full inventory.
describe("November/December equipment batch", () => {
  it("retains the complete 14-item, 21-photo batch and adds one clearly provisional tractor", () => {
    expect(section.title).toBe("Equipment & Machinery");
    expect(manual.sections.filter((s: any) => s.id === inventory.sectionId)).toHaveLength(1);
    expect(inventory.items.filter((item: any) => item.photos.length > 0)).toHaveLength(14);
    expect(inventory.items).toHaveLength(15);
    expect(section.subsections).toHaveLength(15);
    expect(photos).toHaveLength(21);
    expect(new Set(inventory.items.map((item: any) => item.id)).size).toBe(15);
    expect(inventory.sourceBatches).toEqual(["2026-11-20", "2026-12-01"]);
  });

  it("does not invent the tractor model, photographs, or completed service", () => {
    const tractor = getItem("tractor-identification-pending");
    expect(tractor.photos).toEqual([]);
    expect(tractor.status).toContain("exact unit not yet identified");
    expect(tractor.evidence).toContain("not an identification from");
    expect(tractor.manualNote).toContain("no tractor make or model has been assumed");
    expect(getSub(tractor.id).content).toContain("more than one tractor");
    expect(section.intro).toContain("no fabricated past service records");
  });

  it("keeps each unique uploaded photograph with its correct individual equipment entry", () => {
    expect(new Set(photos.map((photo: any) => photo.sourceFilename)).size).toBe(21);
    expect(new Set(photos.map((photo: any) => photo.sourceSha256)).size).toBe(21);
    expect(new Set(photos.map((photo: any) => photo.url)).size).toBe(21);
    for (const item of inventory.items) {
      const sub = getSub(item.id);
      expect(sub.gallery).toBe(true);
      expect(sub.images.map((image: any) => image.url)).toEqual(item.photos.map((photo: any) => photo.url));
      expect(sub.images.map((image: any) => image.caption)).toEqual(item.photos.map((photo: any) => photo.caption));
      expect(sub.content).not.toMatch(/!\[/); // No duplicate inline images.
      expect(sub.manualContent).toContain(item.manualNote);
      for (const photo of item.photos) {
        expect(photo.url).toMatch(/^\/manus-storage\//);
        expect(photo.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
        expect(photo.webSha256).toMatch(/^[a-f0-9]{64}$/);
        expect(photo.sourceBytes).toBeGreaterThan(0);
        expect(photo.webBytes).toBeGreaterThan(0);
        expect(Math.max(photo.width, photo.height)).toBeLessThanOrEqual(3000);
        expect(photo.preparation).toContain("full frame retained");
      }
    }
  });

  it("preserves the clay-target thrower and weed-eater owner corrections", () => {
    const trap = getItem("clay-target-thrower");
    expect(trap.title).toContain("Clay Target Thrower");
    expect(trap.status).toContain("confirmed by owner");
    expect(trap.photos).toHaveLength(2);
    expect(JSON.stringify(trap)).not.toMatch(/cutter|shear/i);
    const trimmer = getItem("walk-behind-weed-eater");
    expect(trimmer.title).toContain("Weed Eater");
    expect(trimmer.evidence).toContain("Tecumseh Vector XL/C");
    expect(trimmer.photos[0].sourceFilename).toContain("a6369e84");
    expect(getItem("gasoline-pressure-washer").photos[0].sourceFilename).toContain("207bacbf");
  });

  it("distinguishes exact confirmed labels from unknown or tentative identifications", () => {
    expect(getItem("rhino-se6-rotary-mower").title).toContain("Rhino SE6");
    expect(getItem("morbark-2070-wood-chipper").evidence).toContain("MODEL 2070");
    for (const id of ["tow-behind-spiked-roller", "auger-post-hole-attachment"]) {
      expect(getItem(id).status).toBe("Identification pending owner confirmation");
      expect(getSub(id).content).toContain("unconfirmed");
    }
    expect(getItem("tractor-landscape-rake").evidence).toContain("not a confirmed manufacturer");
    expect(getItem("pallet-fork-attachment").details.join(" ")).toContain("No safe lifting capacity");
  });

  it("preserves trailer label GVWR and payload as different values", () => {
    const trailer = getSub("big-tex-14lx-dump-trailer");
    expect(trailer.content).toContain("GVWR 14,000 lb");
    expect(trailer.content).toContain("net payload 9,860 lb, evenly distributed");
    expect(trailer.content).toContain("Chalk markings are not a VIN");
    expect(trailer.images).toHaveLength(3);
  });

  it("does not invent splitter identity, condition, location or maintenance intervals", () => {
    const splitter = getItem("hydraulic-wood-splitter");
    expect(splitter.manualNote).toContain("Manual pending");
    expect(splitter.manuals).toBeUndefined();
    expect(splitter.pending).toContain("engine model/serial plate");
    expect(section.intro).toContain("locations");
    expect(section.intro).toContain("working condition");
    expect(section.intro).toContain("no service intervals or replacement dates have been assigned");
    for (const item of inventory.items) {
      expect(item.location).toBeUndefined();
      expect(item.mapPinId).toBeUndefined();
      expect(item.maintenanceInterval).toBeUndefined();
    }
  });

  it("keeps verified manuals honest about coverage and unresolved applicability", () => {
    const mower = getSub("rhino-se6-rotary-mower").manualContent;
    expect(mower).toContain("SE6-33916");
    expect(mower).toContain("applicability is not confirmed");
    expect(mower).toContain("Parts manual");
    expect(getSub("big-tex-14lx-dump-trailer").manualContent).toContain("not a verified 14LX-specific edition");
    const washer = getSub("gasoline-pressure-washer").manualContent;
    expect(washer).toContain("Engine manual only");
    expect(washer).toContain("does not cover the washer pump");
    const chipper = getSub("morbark-2070-wood-chipper").manualContent;
    expect(chipper).toContain("not a manual download");
    expect(chipper).toContain("No request has been sent");
    for (const item of inventory.items.filter((i: any) => i.manuals)) {
      expect(item.manualVerifiedDate).toBe("2026-12-02");
      for (const ref of item.manuals) expect(ref.url).toMatch(/^https:\/\//);
    }
  });

  it("retains all prior building/system sections alongside the equipment category", () => {
    const ids = ["emergency", "workflow-guide", "main-house", "the-chalet", "camp-kitchen", "picnic-shelter", "beach-house", "farm-house", "madrona-house", "caretaker-house", "boat-house", "well-systems", "water-storage", "utility-buildings", "genset-shed", "lower-shop", "upper-shop", "pump-shed", "fire-suppression"];
    for (const id of ids) expect(manual.sections.some((s: any) => s.id === id)).toBe(true);
    expect(manual.sections.map((s: any) => s.id)).toEqual([...ids, "equipment-machinery"]);
  });
});

describe("equipment photo gallery", () => {
  it("renders one accessible, uncropped photo control per assigned photograph", () => {
    const item = getItem("hydraulic-wood-splitter");
    const html = renderToStaticMarkup(createElement(EquipmentPhotoGallery, { title: item.title, photos: item.photos }));
    expect((html.match(/<figure/g) ?? []).length).toBe(2);
    expect((html.match(/<img /g) ?? []).length).toBe(2);
    for (const photo of item.photos) {
      expect(html).toContain(`aria-label="Enlarge ${photo.caption}"`);
      expect(html).toContain(photo.url);
    }
    expect(html).toContain("object-contain");
    expect(html).not.toContain("object-cover");
    expect(html).toContain("Tap a photo to enlarge");
  });

  it("renders nothing for an empty equipment photo list", () => {
    expect(renderToStaticMarkup(createElement(EquipmentPhotoGallery, { title: "Empty", photos: [] }))).toBe("");
  });
});
