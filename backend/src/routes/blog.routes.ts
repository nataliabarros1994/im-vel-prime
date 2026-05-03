import { Router } from "express";
import * as ctrl from "../controllers/blog.controller";

const r = Router();
r.get("/", ctrl.list);
r.get("/:slug", ctrl.getBySlug);
export default r;
