import { Request, Response } from "express";
import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import { prisma } from "../lib/prisma";

const leadStatusLabel: Record<string, string> = {
  NEW: "Novo",
  CONTACTED: "Em contato",
  CONVERTED: "Convertido",
  LOST: "Perdido",
};

const visitStatusLabel: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Concluída",
};

function fmtDate(d: Date) {
  return d.toLocaleDateString("pt-BR");
}

function pdfHeader(doc: PDFKit.PDFDocument, title: string) {
  doc.rect(0, 0, doc.page.width, 80).fill("#1f5ff0");
  doc.fillColor("#fff").fontSize(18).text("ImóvelPrime", 40, 25, { continued: false });
  doc.fontSize(10).fillColor("#dbeafe").text("Negócios Imobiliários · Cabo Frio/RJ", 40, 50);
  doc.fillColor("#000").fontSize(16).text(title, 40, 100);
  doc.fontSize(9).fillColor("#64748b").text(`Gerado em ${new Date().toLocaleString("pt-BR")}`, 40, 122);
  doc.moveTo(40, 145).lineTo(doc.page.width - 40, 145).strokeColor("#e2e8f0").stroke();
  doc.y = 160;
  doc.fillColor("#000");
}

export async function leadsPdf(_req: Request, res: Response) {
  const items = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { property: { select: { title: true } } },
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="leads-${Date.now()}.pdf"`);
  const doc = new PDFDocument({ size: "A4", margin: 40 });
  doc.pipe(res);
  pdfHeader(doc, `Relatório de Leads (${items.length})`);

  const cols = [
    { label: "Data", w: 65 },
    { label: "Nome", w: 110 },
    { label: "Email", w: 130 },
    { label: "Telefone", w: 80 },
    { label: "Imóvel", w: 110 },
    { label: "Status", w: 60 },
  ];

  let x = 40;
  doc.fontSize(9).fillColor("#0f172a");
  cols.forEach((c) => {
    doc.font("Helvetica-Bold").text(c.label, x, doc.y, { width: c.w, continued: false });
    x += c.w;
  });
  doc.moveDown(0.4);
  doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor("#e2e8f0").stroke();
  doc.moveDown(0.3);
  doc.font("Helvetica");

  for (const l of items) {
    if (doc.y > doc.page.height - 60) {
      doc.addPage();
      pdfHeader(doc, "Leads (cont.)");
    }
    const startY = doc.y;
    let cx = 40;
    const cells = [
      fmtDate(l.createdAt),
      l.name,
      l.email,
      l.phone,
      l.property?.title || "—",
      leadStatusLabel[l.status] || l.status,
    ];
    cols.forEach((c, i) => {
      doc.text(cells[i], cx, startY, { width: c.w, height: 32 });
      cx += c.w;
    });
    doc.y = startY + 22;
    doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor("#f1f5f9").stroke();
    doc.moveDown(0.2);
  }

  doc.end();
}

export async function leadsXlsx(_req: Request, res: Response) {
  const items = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { property: { select: { title: true } } },
  });

  const wb = new ExcelJS.Workbook();
  wb.creator = "ImóvelPrime";
  const ws = wb.addWorksheet("Leads");
  ws.columns = [
    { header: "Data", key: "date", width: 14 },
    { header: "Nome", key: "name", width: 28 },
    { header: "Email", key: "email", width: 32 },
    { header: "Telefone", key: "phone", width: 18 },
    { header: "Imóvel", key: "property", width: 38 },
    { header: "Status", key: "status", width: 16 },
    { header: "Mensagem", key: "message", width: 50 },
  ];
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F5FF0" } };
  ws.getRow(1).alignment = { vertical: "middle" };
  ws.getRow(1).height = 22;

  items.forEach((l) =>
    ws.addRow({
      date: fmtDate(l.createdAt),
      name: l.name,
      email: l.email,
      phone: l.phone,
      property: l.property?.title || "—",
      status: leadStatusLabel[l.status] || l.status,
      message: l.message || "",
    })
  );

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="leads-${Date.now()}.xlsx"`);
  await wb.xlsx.write(res);
  res.end();
}

export async function visitsPdf(_req: Request, res: Response) {
  const items = await prisma.visit.findMany({
    orderBy: { date: "desc" },
    include: {
      property: { select: { title: true } },
      user: { select: { name: true, email: true, phone: true } },
    },
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="visitas-${Date.now()}.pdf"`);
  const doc = new PDFDocument({ size: "A4", margin: 40 });
  doc.pipe(res);
  pdfHeader(doc, `Relatório de Visitas (${items.length})`);

  const cols = [
    { label: "Data", w: 65 },
    { label: "Hora", w: 45 },
    { label: "Cliente", w: 130 },
    { label: "Imóvel", w: 180 },
    { label: "Status", w: 70 },
  ];
  let x = 40;
  doc.fontSize(9).font("Helvetica-Bold");
  cols.forEach((c) => { doc.text(c.label, x, doc.y, { width: c.w }); x += c.w; });
  doc.moveDown(0.4);
  doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor("#e2e8f0").stroke();
  doc.moveDown(0.3);
  doc.font("Helvetica");

  for (const v of items) {
    if (doc.y > doc.page.height - 60) {
      doc.addPage();
      pdfHeader(doc, "Visitas (cont.)");
    }
    const startY = doc.y;
    let cx = 40;
    const cells = [
      fmtDate(v.date),
      v.time,
      v.user?.name || "Visitante",
      v.property?.title || "—",
      visitStatusLabel[v.status] || v.status,
    ];
    cols.forEach((c, i) => {
      doc.text(cells[i], cx, startY, { width: c.w, height: 30 });
      cx += c.w;
    });
    doc.y = startY + 22;
    doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor("#f1f5f9").stroke();
    doc.moveDown(0.2);
  }

  doc.end();
}

export async function visitsXlsx(_req: Request, res: Response) {
  const items = await prisma.visit.findMany({
    orderBy: { date: "desc" },
    include: {
      property: { select: { title: true } },
      user: { select: { name: true, email: true, phone: true } },
    },
  });

  const wb = new ExcelJS.Workbook();
  wb.creator = "ImóvelPrime";
  const ws = wb.addWorksheet("Visitas");
  ws.columns = [
    { header: "Data", key: "date", width: 14 },
    { header: "Hora", key: "time", width: 10 },
    { header: "Cliente", key: "client", width: 26 },
    { header: "Email", key: "email", width: 30 },
    { header: "Telefone", key: "phone", width: 18 },
    { header: "Imóvel", key: "property", width: 38 },
    { header: "Status", key: "status", width: 16 },
  ];
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F5FF0" } };
  ws.getRow(1).height = 22;

  items.forEach((v) =>
    ws.addRow({
      date: fmtDate(v.date),
      time: v.time,
      client: v.user?.name || "Visitante",
      email: v.user?.email || "",
      phone: v.user?.phone || "",
      property: v.property?.title || "—",
      status: visitStatusLabel[v.status] || v.status,
    })
  );

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="visitas-${Date.now()}.xlsx"`);
  await wb.xlsx.write(res);
  res.end();
}
