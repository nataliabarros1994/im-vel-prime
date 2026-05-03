import { Router } from "express";
import * as ctrl from "../controllers/properties.controller";
import { requireAuth, requireRole } from "../middlewares/auth";

const r = Router();
r.get("/", ctrl.list);
r.get("/admin/all", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.adminList);
r.get("/:id", ctrl.getOne);
r.post("/", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.create);
r.put("/:id", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.update);
r.delete("/:id", requireAuth, requireRole("ADMIN"), ctrl.remove);
r.patch("/:id/toggle", requireAuth, requireRole("ADMIN", "AGENT"), ctrl.togglePublish);
export default r;
