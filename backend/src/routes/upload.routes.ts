import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { env } from "../config/env";
import { requireAuth, requireRole } from "../middlewares/auth";
import { cloudinaryEnabled, uploadToCloudinary } from "../services/cloudinary";

const dir = path.resolve(env.uploadDir);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const memory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\//.test(file.mimetype)) cb(null, true);
    else cb(new Error("Apenas imagens"));
  },
});

async function handleUpload(req: Request, res: Response) {
  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length === 0) return res.status(400).json({ error: "Nenhum arquivo" });

  if (cloudinaryEnabled) {
    const urls = await Promise.all(files.map((f) => uploadToCloudinary(f.buffer, f.mimetype)));
    return res.json({ urls, provider: "cloudinary" });
  }

  const urls: string[] = [];
  for (const f of files) {
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(f.originalname)}`;
    const dest = path.join(dir, filename);
    await fs.promises.writeFile(dest, f.buffer);
    urls.push(`${env.publicUrl}/uploads/${filename}`);
  }
  res.json({ urls, provider: "local" });
}

const r = Router();
r.post("/images", requireAuth, requireRole("ADMIN", "AGENT"), memory.array("files", 20), handleUpload);
export default r;
