import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import compression from "compression";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./src/routes/authRoutes.js";
import countryRoutes from "./src/routes/countryRoutes.js";
import { initDb } from "./src/config/db.js";
import { authMiddleware } from "./src/middlewares/authMiddleware.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);

app.use(express.json());
app.use(compression());

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `[REQ] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`
    );
  });
  next();
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});


app.use("/auth", authRoutes);
app.use("/countries", authMiddleware, countryRoutes);

app.use(express.static(path.join(__dirname, "public")));

app.get("*", (req, res, next) => {
  if (
    req.path.startsWith("/auth") ||
    req.path.startsWith("/countries") ||
    req.path.startsWith("/health")
  ) {
    return next();
  }
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

initDb()
  .then(() => {
    console.log("Banco inicializado com sucesso.");
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Erro ao inicializar o banco:", err);
  });