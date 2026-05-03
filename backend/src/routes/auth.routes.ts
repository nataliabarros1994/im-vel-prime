import { Router } from "express";
import { register, login, loginWithGoogle, me } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";
import { env } from "../config/env";

const r = Router();
r.post("/register", register);
r.post("/login", login);
r.post("/google", loginWithGoogle);
r.get("/config", (_req, res) =>
  res.json({ googleEnabled: Boolean(env.googleClientId), googleClientId: env.googleClientId })
);
r.get("/me", requireAuth, me);
export default r;
