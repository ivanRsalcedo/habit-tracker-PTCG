import express from "express";
import { prisma } from "./db.ts";

const app = express();
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});

export default app;
