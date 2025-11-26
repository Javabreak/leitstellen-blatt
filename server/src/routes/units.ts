import { Router } from "express";
import { prisma } from "../lib/prisma";
import {
  createUnitSchema,
  statusUpdateSchema,
  updateUnitSchema,
} from "../schemas/unitSchemas";
import { HttpError } from "../lib/httpError";

export const unitsRouter = Router();

const includeStatus = { status: true };

unitsRouter.get("/", async (req, res, next) => {
  try {
    const includeInactive = req.query.all === "true";
    const units = await prisma.unit.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: includeStatus,
      orderBy: [
        { priority: "desc" },
        { callsign: "asc" },
      ],
    });
    res.json(units);
  } catch (error) {
    next(error);
  }
});

unitsRouter.post("/", async (req, res, next) => {
  try {
    const data = createUnitSchema.parse(req.body);
    const unit = await prisma.unit.create({
      data: {
        ...data,
        remarks: data.remarks ?? null,
        dnPrimary: data.dnPrimary ?? null,
        primaryName: data.primaryName ?? null,
        primaryRank: data.primaryRank ?? null,
        dnCaller: data.dnCaller ?? null,
        callerName: data.callerName ?? null,
        callerRank: data.callerRank ?? null,
        dnPassenger: data.dnPassenger ?? null,
        passengerName: data.passengerName ?? null,
        passengerRank: data.passengerRank ?? null,
        dnInterior: data.dnInterior ?? null,
        interiorName: data.interiorName ?? null,
        interiorRank: data.interiorRank ?? null,
      },
      include: includeStatus,
    });
    res.status(201).json(unit);
  } catch (error) {
    next(error);
  }
});

unitsRouter.put("/:unitId", async (req, res, next) => {
  try {
    const unitId = Number(req.params.unitId);
    if (Number.isNaN(unitId)) {
      throw new HttpError(400, "Ungültige Unit-ID");
    }

    const data = updateUnitSchema.parse(req.body);
    const unit = await prisma.unit.update({
      where: { id: unitId },
      data: {
        ...(data.callsign !== undefined && { callsign: data.callsign }),
        ...(data.radioName !== undefined && { radioName: data.radioName }),
        ...(data.statusId !== undefined && { statusId: data.statusId }),
        ...(data.remarks !== undefined && { remarks: data.remarks ?? null }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.dnPrimary !== undefined && { dnPrimary: data.dnPrimary ?? null }),
        ...(data.primaryName !== undefined && { primaryName: data.primaryName ?? null }),
        ...(data.primaryRank !== undefined && { primaryRank: data.primaryRank ?? null }),
        ...(data.dnCaller !== undefined && { dnCaller: data.dnCaller ?? null }),
        ...(data.callerName !== undefined && { callerName: data.callerName ?? null }),
        ...(data.callerRank !== undefined && { callerRank: data.callerRank ?? null }),
        ...(data.dnPassenger !== undefined && { dnPassenger: data.dnPassenger ?? null }),
        ...(data.passengerName !== undefined && { passengerName: data.passengerName ?? null }),
        ...(data.passengerRank !== undefined && { passengerRank: data.passengerRank ?? null }),
        ...(data.dnInterior !== undefined && { dnInterior: data.dnInterior ?? null }),
        ...(data.interiorName !== undefined && { interiorName: data.interiorName ?? null }),
        ...(data.interiorRank !== undefined && { interiorRank: data.interiorRank ?? null }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      include: includeStatus,
    });

    res.json(unit);
  } catch (error) {
    next(error);
  }
});

unitsRouter.patch("/:unitId/status", async (req, res, next) => {
  try {
    const unitId = Number(req.params.unitId);
    if (Number.isNaN(unitId)) {
      throw new HttpError(400, "Ungültige Unit-ID");
    }

    const { statusId } = statusUpdateSchema.parse(req.body);
    const unit = await prisma.unit.update({
      where: { id: unitId },
      data: { statusId },
      include: includeStatus,
    });

    res.json(unit);
  } catch (error) {
    next(error);
  }
});

unitsRouter.delete("/:unitId", async (req, res, next) => {
  try {
    const unitId = Number(req.params.unitId);
    if (Number.isNaN(unitId)) {
      throw new HttpError(400, "Ungültige Unit-ID");
    }

    await prisma.unit.update({
      where: { id: unitId },
      data: { isActive: false },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
