import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function listPublic(_req: Request, res: Response) {
  const agents = await prisma.agent.findMany({
    where: { active: true },
    include: { user: { select: { name: true, email: true, phone: true } } },
  });
  res.json(agents);
}

export async function listAdmin(_req: Request, res: Response) {
  const agents = await prisma.agent.findMany({
    include: { user: { select: { id: true, name: true, email: true, phone: true } } },
  });
  res.json(agents);
}

export async function dashboard(_req: Request, res: Response) {
  const [activeProps, leadsMonth, visitsMonth, soldOrRented] = await Promise.all([
    prisma.property.count({ where: { status: "ACTIVE" } }),
    prisma.lead.count({
      where: { createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } },
    }),
    prisma.visit.count({
      where: { createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } },
    }),
    prisma.property.count({ where: { status: { in: ["SOLD", "RENTED"] } } }),
  ]);

  const now = new Date();
  const monthly: { month: string; leads: number; visits: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const [leads, visits] = await Promise.all([
      prisma.lead.count({ where: { createdAt: { gte: start, lt: end } } }),
      prisma.visit.count({ where: { createdAt: { gte: start, lt: end } } }),
    ]);
    monthly.push({
      month: start.toLocaleDateString("pt-BR", { month: "short" }),
      leads,
      visits,
    });
  }

  const byType = await prisma.property.groupBy({
    by: ["type"],
    where: { status: "ACTIVE" },
    _count: { _all: true },
  });

  const leadsByStatus = await prisma.lead.groupBy({
    by: ["status"],
    _count: { _all: true },
  });

  res.json({
    activeProps,
    leadsMonth,
    visitsMonth,
    soldOrRented,
    monthly,
    byType: byType.map((b) => ({ type: b.type, count: b._count._all })),
    leadsByStatus: leadsByStatus.map((b) => ({ status: b.status, count: b._count._all })),
  });
}
