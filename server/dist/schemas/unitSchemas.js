"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statusUpdateSchema = exports.updateUnitSchema = exports.createUnitSchema = void 0;
const zod_1 = require("zod");
const optionalString = (max) => zod_1.z
    .preprocess((value) => {
    if (value === undefined)
        return undefined;
    if (value === null)
        return null;
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed.length ? trimmed : null;
    }
    return value;
}, zod_1.z.union([zod_1.z.string().max(max), zod_1.z.null()]))
    .optional();
const baseUnitSchema = zod_1.z.object({
    callsign: zod_1.z.string().min(1).max(32),
    radioName: zod_1.z.string().min(1).max(64),
    statusId: zod_1.z.number().int().positive(),
    remarks: optionalString(512),
    priority: zod_1.z.number().int().min(0).max(99).optional().default(0),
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
    isActive: zod_1.z.boolean().optional().default(true),
});
exports.createUnitSchema = baseUnitSchema;
exports.updateUnitSchema = baseUnitSchema.partial();
exports.statusUpdateSchema = zod_1.z.object({
    statusId: zod_1.z.number().int().positive(),
});
//# sourceMappingURL=unitSchemas.js.map