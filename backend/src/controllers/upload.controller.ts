import { Request, Response } from "express";
import { env } from "../config/env";

export function uploadImages(req: Request, res: Response) {
  const files = (req.files as Express.Multer.File[]) || [];
  const urls = files.map((f) => `${env.publicUrl}/uploads/${f.filename}`);
  res.json({ urls });
}
