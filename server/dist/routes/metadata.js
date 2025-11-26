"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metadataRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
exports.metadataRouter = (0, express_1.Router)();
exports.metadataRouter.get("/", async (_req, res, next) => {
    try {
        const [statuses, radioCodes] = await Promise.all([
            prisma_1.prisma.statusCode.findMany({ orderBy: { order: "asc" } }),
            prisma_1.prisma.radioCode.findMany({ orderBy: { order: "asc" } }),
        ]);
        res.json({ statuses, radioCodes });
    }
    catch (error) {
        next(error);
    }
});
exports.metadataRouter.get("/status-codes", async (_req, res, next) => {
    try {
        const statuses = await prisma_1.prisma.statusCode.findMany({
            orderBy: { order: "asc" },
        });
        res.json(statuses);
    }
    catch (error) {
        next(error);
    }
});
exports.metadataRouter.get("/radio-codes", async (_req, res, next) => {
    try {
        const radioCodes = await prisma_1.prisma.radioCode.findMany({
            orderBy: { order: "asc" },
        });
        res.json(radioCodes);
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=metadata.js.map