import { Router } from "express";
import * as ctrl from "../controllers/agents.controller";
import { requireAuth, requireRole } from "../middlewares/auth";

const r = Router();
r.get("/", ctrl.listPublic);
r.get("/admin/all", requireAuth, requireRole("ADMIN"), ctrl.listAdmin);
r.get("/dashboard", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.dashboard);
export default r;
