import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import summarizeRouter from "./routes/summarize.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json({ limit: "512kb" }));

app.get("/api/health", (_req, res) => {
  const db =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.json({ ok: true, db });
});

app.use("/api/summarize", summarizeRouter);
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri?.trim()) {
    console.error("Missing MONGODB_URI. Copy server/.env.example to server/.env and set values.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected.");

  const server = app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });

  async function shutdown(signal) {
    console.log(`${signal} received, shutting down…`);
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.close();
    process.exit(0);
  }

  process.once("SIGINT", () => void shutdown("SIGINT").catch(() => process.exit(1)));
  process.once("SIGTERM", () => void shutdown("SIGTERM").catch(() => process.exit(1)));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
