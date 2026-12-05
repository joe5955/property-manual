import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { formatWorkDate, getMaintenanceEquipment, isValidWorkDate } from "../../shared/equipment";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import { createEquipmentMaintenanceRecord, getWorkRecords } from "../db";

export const maintenanceEquipmentId = z.string().trim().min(1).max(128).refine(
  (id) => Boolean(getMaintenanceEquipment(id)),
  "Equipment must be in the maintenance catalog",
);
export const workDate = z.string().refine(isValidWorkDate, "Use a real calendar date in YYYY-MM-DD format");

export const equipmentMaintenanceRouter = router({
  list: publicProcedure.input(z.object({ equipmentId: maintenanceEquipmentId }))
    .query(async ({ input }) => {
      const records = await getWorkRecords({ equipmentId: input.equipmentId });
      return records.map((record) => ({ ...record, needsReview: Boolean(record.needsReview) }));
    }),

  create: adminProcedure.input(z.object({
    equipmentId: maintenanceEquipmentId,
    sortDate: workDate,
    title: z.string().trim().min(1).max(255),
    description: z.string().trim().max(5000).optional(),
    notes: z.string().trim().max(3000).optional(),
    sourceText: z.string().trim().max(3000).optional(),
    sourceKey: z.string().trim().min(1).max(160),
    // This is an explicitly supplied work location, never inferred from equipment photos or identity.
    location: z.string().trim().min(1).max(160).default("Property-wide"),
  })).mutation(async ({ input }) => {
    try {
      return await createEquipmentMaintenanceRecord({
        equipmentId: input.equipmentId,
        sourceKey: input.sourceKey,
        sortDate: input.sortDate,
        dateLabel: formatWorkDate(input.sortDate),
        title: input.title,
        description: input.description || null,
        notes: input.notes || null,
        sourceText: input.sourceText || null,
        location: input.location,
        category: "equipment",
        needsReview: 0,
      });
    } catch (error) {
      // Check the error name rather than accessing a new DB export at router initialization
      // so existing partial database mocks remain compatible.
      if (error instanceof Error && error.name === "WorkRecordSourceKeyConflictError") {
        throw new TRPCError({ code: "CONFLICT", message: error.message, cause: error });
      }
      throw error;
    }
  }),
});
