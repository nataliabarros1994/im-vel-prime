import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { sendMail, templates } from "../services/mailer";
import { env } from "../config/env";

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  propertyId: z.string().optional().nullable(),
  message: z.string().optional().nullable(),
});

const statusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "CONVERTED", "LOST"]),
});

export async function create(req: Request, res: Response) {
  const data = createSchema.parse(req.body);
  const lead = await prisma.lead.create({ data });
  const property = data.propertyId
    ? await prisma.property.findUnique({ where: { id: data.propertyId }, select: { title: true } })
    : null;
  sendMail({
    to: env.smtp.toAdmin,
    subject: `[Site] Novo lead: ${data.name}`,
    html: templates.newLead({ ...data, propertyTitle: property?.title }),
  }).catch((e) => console.error("mail error", e));
  res.status(201).json(lead);
}

export async function list(_req: Request, res: Response) {
  const items = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { property: { select: { id: true, title: true } } },
  });
  res.json(items);
}

export async function updateStatus(req: Request, res: Response) {
  const { status } = statusSchema.parse(req.body);
  const item = await prisma.lead.update({ where: { id: req.params.id }, data: { status } });
  res.json(item);
}

export async function remove(req: Request, res: Response) {
  await prisma.lead.delete({ where: { id: req.params.id } });
  res.status(204).end();
}
