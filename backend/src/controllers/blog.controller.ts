import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function list(req: Request, res: Response) {
  const { category, q } = req.query as Record<string, string>;
  const posts = await prisma.blogPost.findMany({
    where: {
      published: true,
      ...(category ? { category } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  res.json(posts);
}

export async function getBySlug(req: Request, res: Response) {
  const post = await prisma.blogPost.findUnique({
    where: { slug: req.params.slug },
    include: { author: { select: { name: true } } },
  });
  if (!post) return res.status(404).json({ error: "Não encontrado" });
  const related = await prisma.blogPost.findMany({
    where: { id: { not: post.id }, published: true, category: post.category },
    take: 3,
    orderBy: { createdAt: "desc" },
  });
  res.json({ post, related });
}
