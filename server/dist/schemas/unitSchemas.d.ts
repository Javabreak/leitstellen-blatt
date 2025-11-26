import { z } from "zod";
export declare const createUnitSchema: z.ZodObject<{
    callsign: z.ZodString;
    radioName: z.ZodString;
    statusId: z.ZodNumber;
    remarks: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    priority: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    dnPrimary: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    primaryName: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    primaryRank: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    dnCaller: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    callerName: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    callerRank: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    dnPassenger: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    passengerName: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    passengerRank: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    dnInterior: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    interiorName: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    interiorRank: z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>;
    isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const updateUnitSchema: z.ZodObject<{
    callsign: z.ZodOptional<z.ZodString>;
    radioName: z.ZodOptional<z.ZodString>;
    statusId: z.ZodOptional<z.ZodNumber>;
    remarks: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    priority: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    dnPrimary: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    primaryName: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    primaryRank: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    dnCaller: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    callerName: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    callerRank: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    dnPassenger: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    passengerName: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    passengerRank: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    dnInterior: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    interiorName: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    interiorRank: z.ZodOptional<z.ZodOptional<z.ZodPipe<z.ZodTransform<{} | null | undefined, unknown>, z.ZodUnion<readonly [z.ZodString, z.ZodNull]>>>>;
    isActive: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodBoolean>>>;
}, z.core.$strip>;
export declare const statusUpdateSchema: z.ZodObject<{
    statusId: z.ZodNumber;
}, z.core.$strip>;
export type CreateUnitInput = z.infer<typeof createUnitSchema>;
export type UpdateUnitInput = z.infer<typeof updateUnitSchema>;
//# sourceMappingURL=unitSchemas.d.ts.map