import { Router } from "express";
import { prisma } from "../lib/prisma";

export const metadataRouter = Router();

metadataRouter.get("/", async (_req, res, next) => {
  try {
    const [statuses, radioCodes] = await Promise.all([
      prisma.statusCode.findMany({ orderBy: { order: "asc" } }),
      prisma.radioCode.findMany({ orderBy: { order: "asc" } }),
    ]);

    res.json({ statuses, radioCodes });
  } catch (error) {
    next(error);
  }
});

metadataRouter.get("/status-codes", async (_req, res, next) => {
  try {
    const statuses = await prisma.statusCode.findMany({
      orderBy: { order: "asc" },
    });
    res.json(statuses);
  } catch (error) {
    next(error);
  }
});

metadataRouter.get("/radio-codes", async (_req, res, next) => {
  try {
    const radioCodes = await prisma.radioCode.findMany({
      orderBy: { order: "asc" },
    });
    res.json(radioCodes);
  } catch (error) {
    next(error);
  }
});
