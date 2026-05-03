import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { sendMail, templates } from "../services/mailer";
import { env } from "../config/env";

const schema = z.object({
  propertyId: z.string(),
  agentId: z.string().optional().nullable(),
  date: z.coerce.date(),
  time: z.string(),
  notes: z.string().optional().nullable(),
});

export async function create(req: Request, res: Response) {
  const data = schema.parse(req.body);
  const visit = await prisma.visit.create({
    data: { ...data, userId: req.user?.sub ?? null, status: "PENDING" },
  });
  const [property, user] = await Promise.all([
    prisma.property.findUnique({ where: { id: data.propertyId }, select: { title: true } }),
    req.user ? prisma.user.findUnique({ where: { id: req.user.sub } }) : Promise.resolve(null),
  ]);
  if (property) {
    sendMail({
      to: env.smtp.toAdmin,
      subject: `[Site] Visita solicitada: ${property.title}`,
      html: templates.visitRequested({
        name: user?.name || "Visitante",
        email: user?.email || "—",
        phone: user?.phone || "—",
        date: new Date(data.date).toLocaleDateString("pt-BR"),
        time: data.time,
        propertyTitle: property.title,
      }),
    }).catch((e) => console.error("mail error", e));
  }
  res.status(201).json(visit);
}

export async function list(_req: Request, res: Response) {
  const items = await prisma.visit.findMany({
    orderBy: { date: "asc" },
    include: {
      property: { select: { id: true, title: true } },
      user: { select: { id: true, name: true, email: true, phone: true } },
      agent: { include: { user: { select: { name: true } } } },
    },
  });
  res.json(items);
}

export async function updateStatus(req: Request, res: Response) {
  const { status } = z
    .object({ status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]) })
    .parse(req.body);
  const item = await prisma.visit.update({ where: { id: req.params.id }, data: { status } });
  res.json(item);
}

export async function myVisits(req: Request, res: Response) {
  const items = await prisma.visit.findMany({
    where: { userId: req.user?.sub },
    orderBy: { date: "asc" },
    include: { property: { include: { images: { take: 1, orderBy: { order: "asc" } } } } },
  });
  res.json(items);
}
