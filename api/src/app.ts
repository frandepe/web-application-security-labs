import express from "express";
import { stores, modes } from "./config.js";
import { store } from "./routes/store.js";
import { errors, Problem } from "./http.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.on("finish", () => console.info(req.method, res.statusCode));
    next();
  });
  app.use(express.json({ limit: "16kb" }));
  app.get("/health", async (_req, res) => {
    await Promise.all(modes.map((mode) => stores[mode].product.count()));
    res.json({ data: { status: "ok" } });
  });
  for (const mode of modes) app.use("/api/v1/" + mode, store(mode));
  app.use(() => {
    throw new Problem(404, "NOT_FOUND");
  });
  app.use(errors);
  return app;
}
