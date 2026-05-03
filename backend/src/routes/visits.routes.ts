import { Router } from "express";
import * as ctrl from "../controllers/visits.controller";
import { requireAuth, requireRole } from "../middlewares/auth";

const r = Router();
r.post("/", ctrl.create);
r.get("/", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.list);
r.get("/me", requireAuth, ctrl.myVisits);
r.patch("/:id/status", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.updateStatus);
export default r;
