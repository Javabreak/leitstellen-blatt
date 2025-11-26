import { z } from "zod";

const optionalString = (max: number) =>
  z
    .preprocess((value) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed.length ? trimmed : null;
      }
      return value;
    }, z.union([z.string().max(max), z.null()]))
    .optional();

const baseUnitSchema = z.object({
  callsign: z.string().min(1).max(32),
  radioName: z.string().min(1).max(64),
  statusId: z.number().int().positive(),
  remarks: optionalString(512),
  priority: z.number().int().min(0).max(99).optional().default(0),
  dnPrimary: optionalString(32),
  primaryName: optionalString(64),
  primaryRank: optionalString(64),
  dnCaller: optionalString(32),
  callerName: optionalString(64),
  callerRank: optionalString(64),
  dnPassenger: optionalString(32),
  passengerName: optionalString(64),
  passengerRank: optionalString(64),
  dnInterior: optionalString(32),
  interiorName: optionalString(64),
  interiorRank: optionalString(64),
  isActive: z.boolean().optional().default(true),
});

export const createUnitSchema = baseUnitSchema;

export const updateUnitSchema = baseUnitSchema.partial();

export const statusUpdateSchema = z.object({
  statusId: z.number().int().positive(),
});

export type CreateUnitInput = z.infer<typeof createUnitSchema>;
export type UpdateUnitInput = z.infer<typeof updateUnitSchema>;
