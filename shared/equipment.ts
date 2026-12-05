import inventory from "../client/src/data/equipment-inventory.json";

/** Stable inventory IDs, not inferred names or photo backgrounds, link service records. */
export const maintenanceEquipment = inventory.items
  .filter((item) => item.id !== "clay-target-thrower")
  .map((item) => ({
    id: item.id,
    title: item.title,
    sectionId: inventory.sectionId,
    href: `/section/${inventory.sectionId}#${item.id}`,
  }));

export function getMaintenanceEquipment(id: string | null | undefined) {
  return maintenanceEquipment.find((item) => item.id === id);
}

export function isValidWorkDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Work dates are calendar dates, not instants. Noon/local parsing prevents day shifts. */
export function formatWorkDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
}

export function localToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
