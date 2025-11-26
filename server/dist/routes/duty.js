"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dutyRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const httpError_1 = require("../lib/httpError");
const router = (0, express_1.Router)();
// Guard: If Prisma client was generated without DutyEntry model (old build), provide clear error before hitting undefined.
router.use((req, res, next) => {
    if (!prisma_1.prisma.dutyEntry) {
        return res.status(500).json({
            message: "DutyEntry Modell fehlt im Prisma Client",
            hint: "Deployment aktualisieren: 'npx prisma generate' ausführen und neu starten.",
            path: req.path,
        });
    }
    next();
});
// Schemas
const startSchema = zod_1.z.object({ dn: zod_1.z.string().min(1).max(32) });
const endSchema = zod_1.z.object({ id: zod_1.z.number().int().positive() });
const clearSchema = zod_1.z.object({ password: zod_1.z.string().min(1) });
// List all entries
router.get("/", async (_req, res, next) => {
    try {
        const entries = await prisma_1.prisma.dutyEntry.findMany({ orderBy: { start: "desc" } });
        res.json(entries);
    }
    catch (err) {
        logPrisma("list", err);
        next(err);
    }
});
// Start new session (creates entry with start time only)
router.post("/start", async (req, res, next) => {
    try {
        const { dn } = startSchema.parse(req.body);
        const entry = await prisma_1.prisma.dutyEntry.create({ data: { dn } });
        res.status(201).json(entry);
    }
    catch (err) {
        logPrisma("start", err);
        next(err);
    }
});
// End session (sets end + durationSeconds)
router.post("/end", async (req, res, next) => {
    try {
        const { id } = endSchema.parse(req.body);
        const existing = await prisma_1.prisma.dutyEntry.findUnique({ where: { id } });
        if (!existing)
            throw new httpError_1.HttpError(404, "Eintrag nicht gefunden");
        if (existing.end)
            throw new httpError_1.HttpError(400, "Eintrag bereits beendet");
        const end = new Date();
        const durationSeconds = Math.max(0, Math.round((end.getTime() - existing.start.getTime()) / 1000));
        const updated = await prisma_1.prisma.dutyEntry.update({ where: { id }, data: { end, durationSeconds } });
        res.json(updated);
    }
    catch (err) {
        logPrisma("end", err);
        next(err);
    }
});
// Clear all entries (requires password)
router.delete("/", async (req, res, next) => {
    try {
        const { password } = clearSchema.parse(req.body);
        const expected = process.env.DUTY_CLEAR_PASSWORD;
        if (!expected)
            throw new httpError_1.HttpError(500, "Passwort nicht konfiguriert (DUTY_CLEAR_PASSWORD)");
        if (password !== expected)
            throw new httpError_1.HttpError(403, "Falsches Passwort");
        await prisma_1.prisma.dutyEntry.deleteMany();
        res.json({ cleared: true });
    }
    catch (err) {
        logPrisma("clear", err);
        next(err);
    }
});
function logPrisma(action, err) {
    if (err instanceof Error) {
        const code = err.code;
        console.error(`[duty:${action}] Fehler:`, err.message, code ? `code=${code}` : "");
    }
    else {
        console.error(`[duty:${action}] Unbekannter Fehler`, err);
    }
}
exports.dutyRouter = router;
//# sourceMappingURL=duty.js.map