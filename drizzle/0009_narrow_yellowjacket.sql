ALTER TABLE `work_records` ADD `equipmentId` varchar(128);--> statement-breakpoint
CREATE INDEX `work_records_equipment_id_idx` ON `work_records` (`equipmentId`);