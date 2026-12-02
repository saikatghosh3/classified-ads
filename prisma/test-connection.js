const { PrismaClient } = require("@prisma/client");

(async () => {
  const prisma = new PrismaClient();
  try {
    const rows = await prisma.$queryRaw`SELECT DATABASE() AS db, VERSION() AS version`;
    console.log("CONNECTION_OK", JSON.stringify(rows));
  } catch (err) {
    console.error("CONNECTION_FAILED", err.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
})();
