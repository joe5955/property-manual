import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { tsImport } from "tsx/esm/api";

// Run: node scripts/smoke-equipment-maintenance.mjs
// Requires the additive equipmentId migration to have already been applied by the operator.
// This script never migrates, commits, or deletes records. All synthetic inserts are rolled back.
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const { createEquipmentMaintenanceRecord, getWorkRecords, WorkRecordSourceKeyConflictError } =
  await tsImport("../server/db.ts", import.meta.url);
const { maintenanceEquipment, formatWorkDate } = await tsImport("../shared/equipment.ts", import.meta.url);
assert.ok(maintenanceEquipment.length >= 2, "At least two catalog machines are required");
const [machineA, machineB] = maintenanceEquipment;
const marker = `__ROLLBACK_EQUIPMENT_${randomUUID()}__`;
const connection = await mysql.createConnection(process.env.DATABASE_URL);
const database = drizzle({ client: connection });
let transactionStarted = false;
let testStarted = false;

async function proveNoRetainedRows() {
  const [rows] = await connection.execute("SELECT COUNT(*) AS n FROM work_records WHERE sourceKey LIKE ?", [`${marker}%`]);
  assert.equal(Number(rows[0].n), 0, "Rollback left synthetic work records");
  const [tasks] = await connection.execute("SELECT COUNT(*) AS n FROM property_tasks WHERE title LIKE ?", [`${marker}%`]);
  assert.equal(Number(tasks[0].n), 0, "Smoke unexpectedly created a task");
}

try {
  // Read-only preflight. Do not attempt DDL: MySQL DDL can implicitly commit a transaction.
  const [columns] = await connection.execute("SHOW COLUMNS FROM work_records LIKE 'equipmentId'");
  assert.equal(columns.length, 1, "equipmentId migration is not applied; ask the operator to migrate first");
  const [indexes] = await connection.execute("SHOW INDEX FROM work_records");
  assert.ok(indexes.some((row) => row.Column_name === "sourceKey" && Number(row.Non_unique) === 0), "sourceKey unique index is required");
  assert.ok(indexes.some((row) => row.Column_name === "equipmentId"), "equipmentId index is required");
  const [tables] = await connection.execute("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='work_records'");
  assert.equal(String(tables[0]?.ENGINE).toLowerCase(), "innodb", "A transaction-capable InnoDB/TiDB table is required");

  await connection.beginTransaction();
  transactionStarted = true;
  testStarted = true;
  const base = {
    equipmentId: machineA.id, sortDate: "2024-02-29", dateLabel: formatWorkDate("2024-02-29"),
    title: `${marker} synthetic smoke only`, sourceKey: `${marker}a1`,
    category: "equipment", location: "Property-wide", description: null, notes: null, sourceText: null, needsReview: 0,
  };
  const first = await createEquipmentMaintenanceRecord(base, database);
  assert.equal(first.existing, false);
  const retry = await createEquipmentMaintenanceRecord(base, database);
  assert.deepEqual(retry, { id: first.id, existing: true });
  for (const changed of [
    { equipmentId: machineB.id }, { sortDate: "2024-03-01" }, { title: `${marker} changed` },
    { location: "Main Shop" }, { notes: "synthetic changed note" },
  ]) {
    await assert.rejects(createEquipmentMaintenanceRecord({ ...base, ...changed }, database), WorkRecordSourceKeyConflictError);
  }
  const second = await createEquipmentMaintenanceRecord({ ...base, equipmentId: machineB.id, sourceKey: `${marker}b1` }, database);
  const newer = { ...base, sortDate: "2024-03-02", dateLabel: formatWorkDate("2024-03-02") };
  const third = await createEquipmentMaintenanceRecord({ ...newer, sourceKey: `${marker}a2` }, database);
  const fourth = await createEquipmentMaintenanceRecord({ ...newer, sourceKey: `${marker}a3` }, database);
  const historyA = (await getWorkRecords({ equipmentId: machineA.id }, database)).filter((row) => row.sourceKey.startsWith(marker));
  const historyB = (await getWorkRecords({ equipmentId: machineB.id }, database)).filter((row) => row.sourceKey.startsWith(marker));
  assert.deepEqual(historyA.map((row) => row.id), [fourth.id, third.id, first.id], "Machine A date/id ordering or filtering failed");
  assert.deepEqual(historyB.map((row) => row.id), [second.id], "Machine B filtering failed");
  assert.ok(historyA.every((row) => row.equipmentId === machineA.id && row.category === "equipment" && row.needsReview === 0));
  const [counts] = await connection.execute("SELECT COUNT(*) AS n FROM work_records WHERE sourceKey LIKE ?", [`${marker}%`]);
  assert.equal(Number(counts[0].n), 4, "Retries must not insert duplicate work records");
  await connection.rollback();
  transactionStarted = false;
  await proveNoRetainedRows();
  console.log("Equipment maintenance smoke passed: real helper create/read, two-machine filtering, latest date/id ordering, duplicate retry and content conflicts; rollback verified zero retained test rows and no tasks.");
} finally {
  try {
    if (transactionStarted) await connection.rollback();
    if (testStarted) await proveNoRetainedRows();
  } finally {
    await connection.end();
  }
}
