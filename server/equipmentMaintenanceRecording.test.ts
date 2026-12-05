import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const run = (args: string[]) => spawnSync(process.execPath, ["--import", "tsx", "scripts/record-equipment-maintenance.ts", ...args], { encoding: "utf8", timeout: 20000 });
const input = {
  ownerConfirmed: true, equipmentId: "hydraulic-wood-splitter", sortDate: "2026-12-05",
  sourceKey: "TEST-ONLY-DRY-RUN-NO-WRITE", title: "TEST ONLY work description",
};

function checkRecord(record: unknown) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "equipment-record-dry-run-"));
  const file = path.join(folder, "record.json");
  fs.writeFileSync(file, JSON.stringify(record));
  try { return run(["--input", file]); }
  finally { fs.rmSync(folder, { recursive: true, force: true }); }
}

describe("agent-operated equipment recording command", () => {
  it("lists stable equipment references without requiring a live database", () => {
    const result = run(["--list"]);
    expect(result.status).toBe(0);
    const list = JSON.parse(result.stdout);
    expect(list).toHaveLength(14);
    expect(list.some((item: any) => item.id === "tractor-identification-pending")).toBe(true);
  });
  it("defaults to dry-run and leaves the recovery manifest unchanged", () => {
    const before = fs.readFileSync("server/data/equipment-maintenance-seed.json", "utf8");
    const result = checkRecord(input);
    expect(result.status).toBe(0);
    const output = JSON.parse(result.stdout);
    expect(output.mode).toBe("dry-run");
    expect(output.equipment).toBe("Hydraulic Wood Splitter");
    expect(output.record.sourceKey).toBe(input.sourceKey);
    expect(fs.readFileSync("server/data/equipment-maintenance-seed.json", "utf8")).toBe(before);
  });
  it.each([
    { ...input, ownerConfirmed: false },
    { ...input, equipmentId: "unknown-machine" },
    { ...input, sortDate: "2026-02-30" },
    { ...input, title: "  " },
  ])("rejects unresolved or invalid work before any possible write", (record) => {
    const result = checkRecord(record);
    expect(result.status).not.toBe(0);
    expect(result.stdout).not.toContain('"mode": "apply"');
  });
});
