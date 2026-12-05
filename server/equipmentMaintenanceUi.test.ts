import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { MaintenanceTimeline, type MaintenanceHistoryEntry } from "../client/src/components/EquipmentMaintenancePanel";
import { getMaintenanceEquipment, isValidWorkDate, maintenanceEquipment } from "../shared/equipment";
import fs from "node:fs";

const entry = (id: number, sortDate: string, title: string): MaintenanceHistoryEntry => ({
  id, sortDate, dateLabel: sortDate, title, description: null, notes: null, sourceText: null, needsReview: false,
});
const renderTimeline = (records: MaintenanceHistoryEntry[]) => renderToStaticMarkup(createElement(
  Router, { ssrPath: "/equipment-maintenance" },
  createElement(MaintenanceTimeline, { records, equipmentId: "hydraulic-wood-splitter" }),
));

describe("equipment maintenance identity and calendar dates", () => {
  it("covers larger machines and attachments without accidentally including the clay trap", () => {
    expect(maintenanceEquipment).toHaveLength(14);
    expect(new Set(maintenanceEquipment.map((item) => item.id)).size).toBe(14);
    for (const id of ["tractor-identification-pending", "hydraulic-wood-splitter", "rhino-se6-rotary-mower", "morbark-2070-wood-chipper", "big-tex-14lx-dump-trailer"]) {
      expect(getMaintenanceEquipment(id)?.href).toBe(`/section/equipment-machinery#${id}`);
    }
    expect(getMaintenanceEquipment("clay-target-thrower")).toBeUndefined();
    expect(getMaintenanceEquipment("invented-tractor")).toBeUndefined();
  });
  it("validates real dates, including leap days, rather than just a date-shaped string", () => {
    expect(isValidWorkDate("2026-12-05")).toBe(true);
    expect(isValidWorkDate("2024-02-29")).toBe(true);
    for (const date of ["2026-02-29", "2026-02-30", "2026-13-05", "2026-12-32", "today", "2026-2-5"]) expect(isValidWorkDate(date)).toBe(false);
  });
});

describe("maintenance history presentation", () => {
  it("makes an empty record clear without claiming the machine was never serviced", () => {
    const html = renderTimeline([]);
    expect(html).toContain("No maintenance recorded yet");
    expect(html).toContain("does not mean no maintenance has been performed");
  });
  it("sorts newest first with stable id ties and does not mutate the source archive", () => {
    const rows = [entry(2, "2025-01-01", "Oldest work"), entry(3, "2026-12-05", "Earlier same-day entry"), entry(4, "2026-12-05", "Latest same-day entry")];
    const html = renderTimeline(rows);
    expect(html.indexOf("Latest same-day entry")).toBeLessThan(html.indexOf("Earlier same-day entry"));
    expect(html.indexOf("Earlier same-day entry")).toBeLessThan(html.indexOf("Oldest work"));
    expect(rows.map((row) => row.id)).toEqual([2, 3, 4]);
    expect(html).toContain('/work-history?equipment=hydraulic-wood-splitter#work-record-4');
  });
  it("renders exact owner notes as escaped text and retains review flags", () => {
    const record = { ...entry(5, "2026-12-05", "Work <script>"), notes: "Part A & B", needsReview: true };
    const html = renderTimeline([record]);
    expect(html).toContain("Work &lt;script&gt;");
    expect(html).toContain("Part A &amp; B");
    expect(html).toContain("Needs owner review");
  });
  it("keeps manual links immediately after photos and maintenance after those manuals", () => {
    const source = fs.readFileSync("client/src/pages/Section.tsx", "utf8");
    expect(source.indexOf("<EquipmentPhotoGallery")).toBeLessThan(source.indexOf("{subsection.manualContent &&"));
    expect(source.indexOf("{subsection.manualContent &&")).toBeLessThan(source.indexOf("<EquipmentMaintenancePanel"));
  });
});
