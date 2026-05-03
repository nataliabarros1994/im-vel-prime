import { Router } from "express";
import * as ctrl from "../controllers/favorites.controller";
import { requireAuth } from "../middlewares/auth";

const r = Router();
r.use(requireAuth);
r.get("/", ctrl.list);
r.post("/:propertyId/toggle", ctrl.toggle);
export default r;
