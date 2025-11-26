import "dotenv/config";

import cors from "cors";
import express from "express";
import morgan from "morgan";

import { metadataRouter } from "./routes/metadata";
import { unitsRouter } from "./routes/units";
import { dutyRouter } from "./routes/duty";
import { prisma } from "./lib/prisma";
import { HttpError } from "./lib/httpError";

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  const hasDuty = Boolean((prisma as any).dutyEntry);
  res.json({ status: "ok", models: { dutyEntry: hasDuty } });
});

if (!(prisma as any).dutyEntry) {
  console.error("[BOOT] Prisma Client ohne DutyEntry – bitte 'npx prisma generate' und Deployment erneut ausführen.");
}

app.use("/api/metadata", metadataRouter);
app.use("/api/units", unitsRouter);
app.use("/api/duty", dutyRouter);

app.use((req, _res, next) => {
  next(new HttpError(404, `Route ${req.path} nicht gefunden`));
});

app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof HttpError) {
      return res.status(err.statusCode).json({ message: err.message, details: err.details });
    }

    if (err instanceof Error) {
      console.error(err.stack);
      return res.status(500).json({ message: err.message });
    }

    return res.status(500).json({ message: "Unbekannter Fehler" });
  }
);

app.listen(port, () => {
  console.log(`Leitstellenblatt API läuft auf Port ${port}`);
});
