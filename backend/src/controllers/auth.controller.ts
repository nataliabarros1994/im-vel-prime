import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { signToken } from "../utils/jwt";
import { verifyGoogleIdToken } from "../services/google";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  const exists = await prisma.user.findUnique({ where: { email: data.email } });
  if (exists) return res.status(409).json({ error: "Email já cadastrado" });

  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: { ...data, password: hashed, role: "CLIENT" },
    select: { id: true, name: true, email: true, role: true, phone: true },
  });
  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  res.status(201).json({ user, token });
}

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Credenciais inválidas" });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: "Credenciais inválidas" });
  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone },
    token,
  });
}

const googleSchema = z.object({ credential: z.string().min(10) });

export async function loginWithGoogle(req: Request, res: Response) {
  const { credential } = googleSchema.parse(req.body);
  const payload = await verifyGoogleIdToken(credential);

  let user = await prisma.user.findUnique({ where: { email: payload.email } });
  if (!user) {
    const randomPwd = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
    user = await prisma.user.create({
      data: {
        name: payload.name || payload.email.split("@")[0],
        email: payload.email,
        password: randomPwd,
        role: "CLIENT",
        avatar: payload.picture,
      },
    });
  } else if (!user.avatar && payload.picture) {
    user = await prisma.user.update({ where: { id: user.id }, data: { avatar: payload.picture } });
  }

  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
    },
    token,
  });
}

export async function me(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ error: "Não autenticado" });
  const user = await prisma.user.findUnique({
    where: { id: req.user.sub },
    select: { id: true, name: true, email: true, role: true, phone: true, avatar: true },
  });
  res.json({ user });
}
