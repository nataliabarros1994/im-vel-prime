import { Router } from "express";
import * as ctrl from "../controllers/leads.controller";
import { requireAuth, requireRole } from "../middlewares/auth";

const r = Router();
r.post("/", ctrl.create);
r.get("/", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.list);
r.patch("/:id/status", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.updateStatus);
r.delete("/:id", requireAuth, requireRole("ADMIN"), ctrl.remove);
export default r;
