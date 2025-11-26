import { Router } from "express";
import { prisma } from "../lib/prisma";
import { z } from "zod";
import { HttpError } from "../lib/httpError";

const router = Router();

// Guard: If Prisma client was generated without DutyEntry model (old build), provide clear error before hitting undefined.
router.use((req, res, next) => {
  if (!(prisma as any).dutyEntry) {
    return res.status(500).json({
      message: "DutyEntry Modell fehlt im Prisma Client",
      hint: "Deployment aktualisieren: 'npx prisma generate' ausführen und neu starten.",
      path: req.path,
    });
  }
  next();
});

// Schemas
const startSchema = z.object({ dn: z.string().min(1).max(32) });
const endSchema = z.object({ id: z.number().int().positive() });
const clearSchema = z.object({ password: z.string().min(1) });

// List all entries
router.get("/", async (_req, res, next) => {
  try {
    const entries = await prisma.dutyEntry.findMany({ orderBy: { start: "desc" } });
    res.json(entries);
  } catch (err) {
    logPrisma("list", err);
    next(err);
  }
});

// Start new session (creates entry with start time only)
router.post("/start", async (req, res, next) => {
  try {
    const { dn } = startSchema.parse(req.body);
    const entry = await prisma.dutyEntry.create({ data: { dn } });
    res.status(201).json(entry);
  } catch (err) {
    logPrisma("start", err);
    next(err);
  }
});

// End session (sets end + durationSeconds)
router.post("/end", async (req, res, next) => {
  try {
    const { id } = endSchema.parse(req.body);
    const existing = await prisma.dutyEntry.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, "Eintrag nicht gefunden");
    if (existing.end) throw new HttpError(400, "Eintrag bereits beendet");
    const end = new Date();
    const durationSeconds = Math.max(0, Math.round((end.getTime() - existing.start.getTime()) / 1000));
    const updated = await prisma.dutyEntry.update({ where: { id }, data: { end, durationSeconds } });
    res.json(updated);
  } catch (err) {
    logPrisma("end", err);
    next(err);
  }
});

// Clear all entries (requires password)
router.delete("/", async (req, res, next) => {
  try {
    const { password } = clearSchema.parse(req.body);
    const expected = process.env.DUTY_CLEAR_PASSWORD;
    if (!expected) throw new HttpError(500, "Passwort nicht konfiguriert (DUTY_CLEAR_PASSWORD)" );
    if (password !== expected) throw new HttpError(403, "Falsches Passwort");
    await prisma.dutyEntry.deleteMany();
    res.json({ cleared: true });
  } catch (err) {
    logPrisma("clear", err);
    next(err);
  }
});

function logPrisma(action: string, err: unknown) {
  if (err instanceof Error) {
    const code = (err as any).code;
    console.error(`[duty:${action}] Fehler:`, err.message, code ? `code=${code}` : "");
  } else {
    console.error(`[duty:${action}] Unbekannter Fehler`, err);
  }
}

export const dutyRouter = router;
