#!/usr/bin/env -S pnpm exec tsx
/** Agent-operated handoff, not a background listener. Never invent work or guess a machine. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { appRouter } from "../server/routers";
import { getUserByOpenId, getWorkRecords } from "../server/db";
import { getMaintenanceEquipment, isValidWorkDate, maintenanceEquipment } from "../shared/equipment";
import type { TrpcContext } from "../server/_core/context";

const args = process.argv.slice(2);
if (args.includes("--list")) {
  console.log(JSON.stringify(maintenanceEquipment, null, 2)); process.exit(0);
}
const inputIndex = args.indexOf("--input");
if (inputIndex < 0 || !args[inputIndex + 1]) {
  throw new Error("Usage: pnpm exec tsx scripts/record-equipment-maintenance.ts --list | --input /path/confirmed-record.json [--apply]");
}
const schema = z.object({
  ownerConfirmed: z.literal(true),
  equipmentId: z.string().refine((id) => Boolean(getMaintenanceEquipment(id)), "Select an existing, confirmed equipment reference"),
  sortDate: z.string().refine(isValidWorkDate, "Use an actual YYYY-MM-DD work date"),
  sourceKey: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().max(5000).optional(),
  location: z.string().trim().min(1).max(160).optional(),
  notes: z.string().trim().max(3000).optional(),
  sourceText: z.string().trim().max(3000).optional(),
});
const { ownerConfirmed, ...record } = schema.parse(JSON.parse(fs.readFileSync(args[inputIndex + 1], "utf8")));
const manifestPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../server/data/equipment-maintenance-seed.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as Array<Record<string, unknown>>;
const previous = manifest.find((item) => item.sourceKey === record.sourceKey);
if (previous && JSON.stringify(previous) !== JSON.stringify(record)) {
  throw new Error("Recovery manifest already contains this source key with different content; review it rather than overwrite.");
}
console.log(JSON.stringify({ mode: args.includes("--apply") ? "apply" : "dry-run", equipment: getMaintenanceEquipment(record.equipmentId)?.title, record }, null, 2));
if (!args.includes("--apply")) process.exit(0);
if (!process.env.OWNER_OPEN_ID) throw new Error("Configured owner identity is required; do not substitute another user's identity.");
const user = await getUserByOpenId(process.env.OWNER_OPEN_ID);
if (!user || user.role !== "admin") throw new Error("Configured owner must be an existing administrator.");
const caller = appRouter.createCaller({ user, req: { protocol: "https", headers: {} }, res: {} } as TrpcContext);
const result = await caller.equipmentMaintenance.create(record);
const rows = await getWorkRecords({ equipmentId: record.equipmentId });
const saved = rows.find((row) => row.id === result.id && row.sourceKey === record.sourceKey);
if (!saved) throw new Error("Read-back verification failed; inspect live state before retrying.");
if (!previous) {
  manifest.push(record);
  const staging = `${manifestPath}.tmp`;
  fs.writeFileSync(staging, JSON.stringify(manifest, null, 2) + "\n");
  fs.renameSync(staging, manifestPath);
}
console.log(JSON.stringify({ id: result.id, existing: result.existing, verified: true, recoveryManifest: manifestPath, nextStep: "Test and push the changed recovery manifest to GitHub." }, null, 2));
// The shared mysql pool is lazy; exit after all writes and verification have finished.
process.exit(0);
