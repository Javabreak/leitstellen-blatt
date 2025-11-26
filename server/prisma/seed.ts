import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const statusCodes = [
    { code: "Code 01", label: "Frei außerhalb", description: "Frei außerhalb des PD", order: 1, backgroundColor: "#dcfce7", textColor: "#166534", accentColor: "#16a34a" },
    { code: "Code 02", label: "Frei innen", description: "Frei innerhalb des PD", order: 2, backgroundColor: "#e0f2fe", textColor: "#0369a1", accentColor: "#0ea5e9" },
    { code: "Code 03", label: "Einsatz", description: "Anfahrt Einsatz", order: 3, backgroundColor: "#fee2e2", textColor: "#b91c1c", accentColor: "#ef4444" },
    { code: "Code 04", label: "Einheit", description: "Einheit unter Kontrolle", order: 4, backgroundColor: "#fff7ed", textColor: "#c2410c", accentColor: "#f97316" },
    { code: "Code 05", label: "Verstärkung", description: "Unterstützung anfordern", order: 5, backgroundColor: "#fef9c3", textColor: "#92400e", accentColor: "#f59e0b" },
  ];

  const radioCodes = [
    { code: "10-01", label: "Streifenfahrt", description: "Normale Streifenfahrt", color: "#1d4ed8", textColor: "#f8fafc", category: "Funkcodes", order: 1 },
    { code: "10-02", label: "Blaulicht", description: "Einsatzfahrt mit Blaulicht", color: "#2563eb", textColor: "#f8fafc", category: "Funkcodes", order: 2 },
    { code: "10-03", label: "Siren", description: "Einsatzfahrt mit Blaulicht und Sirene", color: "#3b82f6", textColor: "#f8fafc", category: "Funkcodes", order: 3 },
    { code: "10-04", label: "Verstanden", description: "Verstanden", color: "#4b5563", textColor: "#f8fafc", category: "Funkcodes", order: 4 },
    { code: "10-20", label: "Standort", description: "Aktueller Standort", color: "#111827", textColor: "#f8fafc", category: "Funkcodes", order: 5 },
  ];

  for (const status of statusCodes) {
    await prisma.statusCode.upsert({
      where: { code: status.code },
      update: status,
      create: status,
    });
  }

  for (const radioCode of radioCodes) {
    await prisma.radioCode.upsert({
      where: { code: radioCode.code },
      update: radioCode,
      create: radioCode,
    });
  }

  console.log("Seed data inserted");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
