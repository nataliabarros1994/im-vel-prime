import { Router } from "express";
import { prisma } from "../lib/prisma";

const SITE_URL = process.env.SITE_URL || "http://localhost:5173";

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
}

const r = Router();

r.get("/sitemap.xml", async (_req, res) => {
  const [props, posts] = await Promise.all([
    prisma.property.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const staticPaths = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/imoveis", priority: "0.9", changefreq: "daily" },
    { path: "/imoveis?purpose=SALE", priority: "0.8", changefreq: "daily" },
    { path: "/imoveis?purpose=RENT", priority: "0.8", changefreq: "daily" },
    { path: "/blog", priority: "0.7", changefreq: "weekly" },
    { path: "/contato", priority: "0.5", changefreq: "monthly" },
  ];

  const urls: string[] = [];
  for (const s of staticPaths) {
    urls.push(
      `<url><loc>${SITE_URL}${escapeXml(s.path)}</loc><lastmod>${today}</lastmod><changefreq>${s.changefreq}</changefreq><priority>${s.priority}</priority></url>`
    );
  }
  for (const p of props) {
    urls.push(
      `<url><loc>${SITE_URL}/imoveis/${p.id}</loc><lastmod>${p.updatedAt.toISOString().slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`
    );
  }
  for (const p of posts) {
    urls.push(
      `<url><loc>${SITE_URL}/blog/${escapeXml(p.slug)}</loc><lastmod>${p.createdAt.toISOString().slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.send(xml);
});

r.get("/robots.txt", (_req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.send(
    `User-agent: *
Allow: /
Disallow: /admin
Disallow: /cliente
Disallow: /login
Disallow: /cadastro

Sitemap: ${SITE_URL}/sitemap.xml
`
  );
});

export default r;
