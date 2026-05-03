import { Router } from "express";
import * as ctrl from "../controllers/reports.controller";
import { requireAuth, requireRole } from "../middlewares/auth";

const r = Router();
r.use(requireAuth, requireRole("ADMIN", "AGENT"));
r.get("/leads.pdf", ctrl.leadsPdf);
r.get("/leads.xlsx", ctrl.leadsXlsx);
r.get("/visits.pdf", ctrl.visitsPdf);
r.get("/visits.xlsx", ctrl.visitsXlsx);
export default r;
