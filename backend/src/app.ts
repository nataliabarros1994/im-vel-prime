import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import path from "path";
import { env } from "./config/env";
import { errorHandler } from "./middlewares/error";

import authRoutes from "./routes/auth.routes";
import propertiesRoutes from "./routes/properties.routes";
import leadsRoutes from "./routes/leads.routes";
import visitsRoutes from "./routes/visits.routes";
import favoritesRoutes from "./routes/favorites.routes";
import agentsRoutes from "./routes/agents.routes";
import uploadRoutes from "./routes/upload.routes";
import blogRoutes from "./routes/blog.routes";
import newsletterRoutes from "./routes/newsletter.routes";
import reportsRoutes from "./routes/reports.routes";
import seoRoutes from "./routes/seo.routes";

export const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(compression());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

const limiter = rateLimit({ windowMs: 60_000, limit: 200 });
app.use("/api/", limiter);

app.use(
  "/uploads",
  express.static(path.resolve(env.uploadDir), {
    maxAge: "30d",
    immutable: true,
    etag: true,
  })
);

app.get("/api/health", (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

app.use("/api/auth", authRoutes);
app.use("/api/properties", propertiesRoutes);
app.use("/api/leads", leadsRoutes);
app.use("/api/visits", visitsRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/agents", agentsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/", seoRoutes);

app.use(errorHandler);
