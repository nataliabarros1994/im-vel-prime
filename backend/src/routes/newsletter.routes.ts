import { Router } from "express";
import * as ctrl from "../controllers/newsletter.controller";

const r = Router();
r.post("/", ctrl.subscribe);
export default r;
