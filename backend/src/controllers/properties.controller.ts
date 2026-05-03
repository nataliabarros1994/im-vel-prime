import { Request, Response } from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";

const propertyTypes = ["APARTMENT", "HOUSE", "LAND", "PENTHOUSE", "COMMERCIAL", "RURAL"] as const;
const purposes = ["SALE", "RENT"] as const;
const statuses = ["ACTIVE", "INACTIVE", "SOLD", "RENTED"] as const;

const upsertSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  type: z.enum(propertyTypes),
  purpose: z.enum(purposes),
  price: z.coerce.number().nonnegative(),
  area: z.coerce.number().nonnegative(),
  usableArea: z.coerce.number().nonnegative().optional().nullable(),
  bedrooms: z.coerce.number().int().nonnegative().default(0),
  suites: z.coerce.number().int().nonnegative().default(0),
  bathrooms: z.coerce.number().int().nonnegative().default(0),
  parking: z.coerce.number().int().nonnegative().default(0),
  floor: z.coerce.number().int().optional().nullable(),
  furnished: z.coerce.boolean().default(false),
  petsAllowed: z.coerce.boolean().default(false),
  address: z.string(),
  city: z.string(),
  neighborhood: z.string(),
  zipcode: z.string(),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  condominiumFee: z.coerce.number().optional().nullable(),
  iptu: z.coerce.number().optional().nullable(),
  status: z.enum(statuses).default("ACTIVE"),
  featured: z.coerce.boolean().default(false),
  features: z.array(z.string()).optional().default([]),
  images: z.array(z.string()).optional().default([]),
});

export async function list(req: Request, res: Response) {
  const {
    page = "1",
    pageSize = "12",
    purpose,
    type,
    city,
    neighborhood,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    bedrooms,
    bathrooms,
    parking,
    furnished,
    petsAllowed,
    featured,
    sort = "recent",
    q,
  } = req.query as Record<string, string>;

  const where: Prisma.PropertyWhereInput = { status: "ACTIVE" };
  if (purpose) where.purpose = purpose as any;
  if (type) where.type = type as any;
  if (city) where.city = { contains: city, mode: "insensitive" };
  if (neighborhood) where.neighborhood = { contains: neighborhood, mode: "insensitive" };
  if (q) where.title = { contains: q, mode: "insensitive" };
  if (featured === "true") where.featured = true;
  if (furnished === "true") where.furnished = true;
  if (petsAllowed === "true") where.petsAllowed = true;
  if (bedrooms) where.bedrooms = { gte: Number(bedrooms) };
  if (bathrooms) where.bathrooms = { gte: Number(bathrooms) };
  if (parking) where.parking = { gte: Number(parking) };
  if (minPrice || maxPrice)
    where.price = {
      ...(minPrice ? { gte: new Prisma.Decimal(minPrice) } : {}),
      ...(maxPrice ? { lte: new Prisma.Decimal(maxPrice) } : {}),
    };
  if (minArea || maxArea)
    where.area = {
      ...(minArea ? { gte: Number(minArea) } : {}),
      ...(maxArea ? { lte: Number(maxArea) } : {}),
    };

  const orderBy: Prisma.PropertyOrderByWithRelationInput =
    sort === "price_asc" ? { price: "asc" } :
    sort === "price_desc" ? { price: "desc" } :
    sort === "area_desc" ? { area: "desc" } :
    { createdAt: "desc" };

  const skip = (Number(page) - 1) * Number(pageSize);
  const take = Number(pageSize);

  const [items, total] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy,
      skip,
      take,
      include: { images: { orderBy: { order: "asc" } }, features: true },
    }),
    prisma.property.count({ where }),
  ]);

  res.json({ items, total, page: Number(page), pageSize: take });
}

export async function getOne(req: Request, res: Response) {
  const item = await prisma.property.findUnique({
    where: { id: req.params.id },
    include: {
      images: { orderBy: { order: "asc" } },
      features: true,
      creator: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
    },
  });
  if (!item) return res.status(404).json({ error: "Imóvel não encontrado" });

  const similar = await prisma.property.findMany({
    where: {
      id: { not: item.id },
      status: "ACTIVE",
      OR: [{ neighborhood: item.neighborhood }, { city: item.city, type: item.type }],
    },
    take: 4,
    include: { images: { orderBy: { order: "asc" }, take: 1 } },
  });
  res.json({ item, similar });
}

export async function create(req: Request, res: Response) {
  const data = upsertSchema.parse(req.body);
  const { features, images, ...rest } = data;
  const item = await prisma.property.create({
    data: {
      ...rest,
      creatorId: req.user?.sub,
      features: { create: features.map((f) => ({ feature: f })) },
      images: { create: images.map((url, i) => ({ url, order: i })) },
    },
    include: { images: true, features: true },
  });
  res.status(201).json(item);
}

export async function update(req: Request, res: Response) {
  const data = upsertSchema.parse(req.body);
  const { features, images, ...rest } = data;
  await prisma.property.update({ where: { id: req.params.id }, data: rest });
  if (features) {
    await prisma.propertyFeature.deleteMany({ where: { propertyId: req.params.id } });
    await prisma.propertyFeature.createMany({
      data: features.map((f) => ({ propertyId: req.params.id, feature: f })),
    });
  }
  if (images) {
    await prisma.propertyImage.deleteMany({ where: { propertyId: req.params.id } });
    await prisma.propertyImage.createMany({
      data: images.map((url, i) => ({ propertyId: req.params.id, url, order: i })),
    });
  }
  const item = await prisma.property.findUnique({
    where: { id: req.params.id },
    include: { images: { orderBy: { order: "asc" } }, features: true },
  });
  res.json(item);
}

export async function remove(req: Request, res: Response) {
  await prisma.property.delete({ where: { id: req.params.id } });
  res.status(204).end();
}

export async function togglePublish(req: Request, res: Response) {
  const current = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!current) return res.status(404).json({ error: "Não encontrado" });
  const item = await prisma.property.update({
    where: { id: req.params.id },
    data: { status: current.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" },
  });
  res.json(item);
}

export async function adminList(_req: Request, res: Response) {
  const items = await prisma.property.findMany({
    orderBy: { createdAt: "desc" },
    include: { images: { orderBy: { order: "asc" }, take: 1 } },
  });
  res.json(items);
}
