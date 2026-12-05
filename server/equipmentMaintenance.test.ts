import { beforeEach, describe, expect, it, vi } from "vitest";
import { drizzle } from "drizzle-orm/mysql2";
import { workRecords, type InsertWorkRecord, type WorkRecord } from "../drizzle/schema";
import { formatWorkDate, maintenanceEquipment } from "../shared/equipment";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  getWorkRecords: vi.fn(),
  createEquipmentMaintenanceRecord: vi.fn(),
  createWorkRecord: vi.fn(),
  createPropertyTask: vi.fn(),
  createTaskTimeEntry: vi.fn(),
}));
vi.mock("./db", async (importOriginal) => ({
  ...await importOriginal<typeof import("./db")>(),
  ...mocks,
}));
import { appRouter } from "./routers";
const actualDb = await vi.importActual<typeof import("./db")>("./db");
const equipmentId = maintenanceEquipment[0].id;
const otherEquipmentId = maintenanceEquipment[1].id;

function context(role?: "admin" | "user"): TrpcContext {
  return {
    user: role ? {
      id: 1, openId: "equipment-test", email: "owner@example.com", name: "Owner",
      loginMethod: "manus", role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
    } : null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}
const input = { equipmentId, sortDate: "2024-02-29", title: "Synthetic test only", sourceKey: "synthetic-equipment-test" };
const record: InsertWorkRecord & { equipmentId: string } = {
  ...input, dateLabel: formatWorkDate(input.sortDate), category: "equipment", location: "Property-wide",
  description: null, notes: null, sourceText: null, needsReview: 0,
};
function persisted(overrides: Partial<WorkRecord> = {}): WorkRecord {
  return {
    ...record, id: 42, description: null, notes: null, sourceText: null, sourceImageUrl: null,
    sourceImageFilename: null, needsReview: 0, category: "equipment", location: "Property-wide",
    createdAt: new Date(), updatedAt: new Date(), ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getWorkRecords.mockResolvedValue([]);
  mocks.createEquipmentMaintenanceRecord.mockResolvedValue({ id: 42, existing: false });
});

describe("equipmentMaintenance API", () => {
  it("lists publicly using only an explicit equipment ID and returns boolean review flags", async () => {
    mocks.getWorkRecords.mockResolvedValue([persisted({ needsReview: 1 })]);
    const caller = appRouter.createCaller(context());
    const rows = await caller.equipmentMaintenance.list({ equipmentId });
    expect(mocks.getWorkRecords).toHaveBeenCalledWith({ equipmentId });
    expect(rows[0].needsReview).toBe(true);
    await caller.equipmentMaintenance.list({ equipmentId: otherEquipmentId });
    expect(mocks.getWorkRecords).toHaveBeenLastCalledWith({ equipmentId: otherEquipmentId });
  });

  it.each([undefined, "user"] as const)("does not expose new-router or legacy write bypasses to %s", async (role) => {
    const caller = appRouter.createCaller(context(role));
    await expect(caller.equipmentMaintenance.create(input)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.workRecords.create({ ...input, dateLabel: "February 29, 2024" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.workRecords.update({ id: 42, equipmentId, title: "Unauthorized" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(mocks.createEquipmentMaintenanceRecord).not.toHaveBeenCalled();
    expect(mocks.createWorkRecord).not.toHaveBeenCalled();
  });

  it("trims input, derives the date label and creates just one work record, not a task", async () => {
    const result = await appRouter.createCaller(context("admin")).equipmentMaintenance.create({
      ...input, equipmentId: ` ${equipmentId} `, sourceKey: "  synthetic-equipment-test  ",
      title: "  Synthetic test only  ", description: "  Description  ", notes: "  Notes  ", sourceText: "  Source  ",
    });
    expect(result).toEqual({ id: 42, existing: false });
    expect(mocks.createEquipmentMaintenanceRecord).toHaveBeenCalledTimes(1);
    expect(mocks.createEquipmentMaintenanceRecord).toHaveBeenCalledWith({
      ...record, description: "Description", notes: "Notes", sourceText: "Source",
    });
    expect(mocks.createWorkRecord).not.toHaveBeenCalled();
    expect(mocks.createPropertyTask).not.toHaveBeenCalled();
    expect(mocks.createTaskTimeEntry).not.toHaveBeenCalled();
  });

  it("preserves an explicitly supplied work location and normalizes blank optional text", async () => {
    await appRouter.createCaller(context("admin")).equipmentMaintenance.create({ ...input, location: " Main Shop ", notes: "   " });
    expect(mocks.createEquipmentMaintenanceRecord).toHaveBeenCalledWith({ ...record, location: "Main Shop" });
  });

  it.each(["2023-02-29", "2024-02-30", "2024-04-31", "2024-13-01", "2024-00-01", "2024-01-00", "02/29/2024", "2024-2-29"])("rejects invalid real-calendar date %s", async (sortDate) => {
    await expect(appRouter.createCaller(context("admin")).equipmentMaintenance.create({ ...input, sortDate })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.createEquipmentMaintenanceRecord).not.toHaveBeenCalled();
  });

  it.each(["clay-target-thrower", "unknown-machine", ""])("rejects catalog-excluded equipment %s for list and create", async (id) => {
    const caller = appRouter.createCaller(context("admin"));
    await expect(caller.equipmentMaintenance.list({ equipmentId: id })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.equipmentMaintenance.create({ ...input, equipmentId: id })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it.each([
    { title: "   " }, { title: "a".repeat(256) }, { description: "a".repeat(5001) },
    { notes: "a".repeat(3001) }, { sourceText: "a".repeat(3001) },
    { sourceKey: " " }, { sourceKey: "a".repeat(161) }, { location: " " },
  ])("rejects blank required fields or excessive lengths (case %#)", async (overrides) => {
    await expect(appRouter.createCaller(context("admin")).equipmentMaintenance.create({ ...input, ...overrides })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("requires a client retry key rather than minting one on each attempt", async () => {
    const { sourceKey: _key, ...withoutKey } = input;
    await expect(appRouter.createCaller(context("admin")).equipmentMaintenance.create(withoutKey as typeof input)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.createEquipmentMaintenanceRecord).not.toHaveBeenCalled();
  });

  it("returns the original id on retry and surfaces source-key conflicts without pretending success", async () => {
    const caller = appRouter.createCaller(context("admin"));
    mocks.createEquipmentMaintenanceRecord.mockResolvedValueOnce({ id: 42, existing: true });
    await expect(caller.equipmentMaintenance.create(input)).resolves.toEqual({ id: 42, existing: true });
    mocks.createEquipmentMaintenanceRecord.mockRejectedValueOnce(new actualDb.WorkRecordSourceKeyConflictError());
    await expect(caller.equipmentMaintenance.create(input)).rejects.toMatchObject({ code: "CONFLICT" });
    mocks.createEquipmentMaintenanceRecord.mockRejectedValueOnce(new Error("Database not available"));
    await expect(caller.equipmentMaintenance.create(input)).rejects.toThrow("Database not available");
  });
});

/** A connection-shaped deterministic store; INSERT enforces the sourceKey uniqueness first. */
function uniqueStore(existing?: WorkRecord) {
  let row = existing;
  const values = vi.fn(async (submitted: InsertWorkRecord) => {
    if (row) throw { cause: { code: "ER_DUP_ENTRY", errno: 1062 } };
    row = persisted(submitted as Partial<WorkRecord>);
    return [{ insertId: row.id }];
  });
  const limit = vi.fn(async () => row ? [row] : []);
  const database = {
    insert: vi.fn(() => ({ values })),
    select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(() => ({ limit })) })) })),
  };
  return { database: database as unknown as ReturnType<typeof drizzle>, values, calls: database };
}

describe("equipment maintenance database helper", () => {
  it("arbitrates simultaneous retries by INSERT plus the existing unique index, returning one id", async () => {
    const store = uniqueStore();
    const [first, retry] = await Promise.all([
      actualDb.createEquipmentMaintenanceRecord(record, store.database),
      actualDb.createEquipmentMaintenanceRecord(record, store.database),
    ]);
    expect(first).toEqual({ id: 42, existing: false });
    expect(retry).toEqual({ id: 42, existing: true });
    expect(store.calls.insert).toHaveBeenCalledWith(workRecords);
    expect(store.calls.select).toHaveBeenCalledTimes(1);
    expect(store.values).toHaveBeenCalledTimes(2);
  });

  it.each([
    { equipmentId: otherEquipmentId }, { sortDate: "2024-03-01" }, { title: "Different" },
    { description: "Different" }, { notes: "Different" }, { sourceText: "Different" },
    { location: "Main Shop" }, { dateLabel: "Different" }, { category: "repair" },
    { needsReview: 1 }, { sourceImageUrl: "synthetic-url" },
  ])("rejects reuse with changed persisted content %j", async (changed) => {
    const store = uniqueStore(persisted());
    await expect(actualDb.createEquipmentMaintenanceRecord({ ...record, ...changed }, store.database))
      .rejects.toBeInstanceOf(actualDb.WorkRecordSourceKeyConflictError);
  });

  it("does not swallow unrelated insertion errors", async () => {
    const store = uniqueStore();
    store.values.mockRejectedValueOnce(new Error("Connection lost"));
    await expect(actualDb.createEquipmentMaintenanceRecord(record, store.database)).rejects.toThrow("Connection lost");
    expect(store.calls.select).not.toHaveBeenCalled();
  });

  it("fails closed when the database is unavailable for list or create", async () => {
    vi.stubEnv("DATABASE_URL", "");
    try {
      await expect(actualDb.createEquipmentMaintenanceRecord(record)).rejects.toThrow("Database not available");
      await expect(actualDb.getWorkRecords({ equipmentId })).rejects.toThrow("Database not available");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("builds explicit SQL equipment filters with latest-date/id ordering, preserving unfiltered archive ordering", async () => {
    const query = vi.fn(async () => [[], []]);
    const database = drizzle({ client: { query } as any });
    await actualDb.getWorkRecords({ equipmentId, category: "equipment", location: "Main Shop", needsReview: false }, database);
    let [options, params] = query.mock.calls[0] as unknown as [{ sql: string }, unknown[]];
    expect(options.sql).toContain('`work_records`.`equipmentId` = ?');
    expect(options.sql).toContain('order by `work_records`.`sortDate` desc, `work_records`.`id` desc');
    expect(params).toEqual(["equipment", "Main Shop", 0, equipmentId]);
    await actualDb.getWorkRecords({ equipmentId: otherEquipmentId }, database);
    expect((query.mock.calls[1] as unknown as [unknown, unknown[]])[1]).toEqual([otherEquipmentId]);
    await actualDb.getWorkRecords({}, database);
    expect((query.mock.calls[2] as unknown as [{ sql: string }])[0].sql).toContain('order by `work_records`.`sortDate` asc, `work_records`.`id` asc');
    await actualDb.getWorkRecords({ equipmentId: null }, database);
    expect((query.mock.calls[3] as unknown as [{ sql: string }])[0].sql).toContain('`work_records`.`equipmentId` is null');
  });
});
