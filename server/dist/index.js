"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const morgan_1 = __importDefault(require("morgan"));
const metadata_1 = require("./routes/metadata");
const units_1 = require("./routes/units");
const duty_1 = require("./routes/duty");
const prisma_1 = require("./lib/prisma");
const httpError_1 = require("./lib/httpError");
const app = (0, express_1.default)();
const port = Number(process.env.PORT) || 4000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use((0, morgan_1.default)("dev"));
app.get("/api/health", (_req, res) => {
    const hasDuty = Boolean(prisma_1.prisma.dutyEntry);
    res.json({ status: "ok", models: { dutyEntry: hasDuty } });
});
if (!prisma_1.prisma.dutyEntry) {
    console.error("[BOOT] Prisma Client ohne DutyEntry – bitte 'npx prisma generate' und Deployment erneut ausführen.");
}
app.use("/api/metadata", metadata_1.metadataRouter);
app.use("/api/units", units_1.unitsRouter);
app.use("/api/duty", duty_1.dutyRouter);
app.use((req, _res, next) => {
    next(new httpError_1.HttpError(404, `Route ${req.path} nicht gefunden`));
});
app.use(
// eslint-disable-next-line @typescript-eslint/no-unused-vars
(err, _req, res, _next) => {
    if (err instanceof httpError_1.HttpError) {
        return res.status(err.statusCode).json({ message: err.message, details: err.details });
    }
    if (err instanceof Error) {
        console.error(err.stack);
        return res.status(500).json({ message: err.message });
    }
    return res.status(500).json({ message: "Unbekannter Fehler" });
});
app.listen(port, () => {
    console.log(`Leitstellenblatt API läuft auf Port ${port}`);
});
//# sourceMappingURL=index.js.map