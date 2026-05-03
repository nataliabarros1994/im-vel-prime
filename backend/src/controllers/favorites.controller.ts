import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function toggle(req: Request, res: Response) {
  const userId = req.user!.sub;
  const propertyId = req.params.propertyId;
  const existing = await prisma.favorite.findUnique({
    where: { userId_propertyId: { userId, propertyId } },
  });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return res.json({ favorited: false });
  }
  await prisma.favorite.create({ data: { userId, propertyId } });
  res.json({ favorited: true });
}

export async function list(req: Request, res: Response) {
  const items = await prisma.favorite.findMany({
    where: { userId: req.user!.sub },
    orderBy: { createdAt: "desc" },
    include: { property: { include: { images: { orderBy: { order: "asc" }, take: 1 } } } },
  });
  res.json(items);
}
