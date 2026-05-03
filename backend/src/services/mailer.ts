import nodemailer, { Transporter } from "nodemailer";
import { env, smtpEnabled } from "../config/env";

let transporter: Transporter | null = null;

if (smtpEnabled) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
}

const layout = (title: string, body: string) => `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="margin:0;background:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a">
  <div style="max-width:560px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px -8px rgba(0,0,0,.08)">
    <div style="background:linear-gradient(135deg,#1f5ff0,#1a3fa6);padding:24px;color:#fff">
      <div style="font-size:13px;opacity:.85;letter-spacing:.08em;text-transform:uppercase">ImóvelPrime</div>
      <h1 style="margin:6px 0 0;font-size:22px;font-weight:800">${title}</h1>
    </div>
    <div style="padding:24px;font-size:15px;line-height:1.6">${body}</div>
    <div style="padding:16px 24px;background:#f8fafc;color:#64748b;font-size:12px;text-align:center">
      ImóvelPrime Negócios Imobiliários · Cabo Frio/RJ · (00) 00000-0000
    </div>
  </div>
</body></html>`;

type MailArgs = { to: string; subject: string; html: string };

export async function sendMail({ to, subject, html }: MailArgs) {
  if (!transporter) {
    console.log(`[mail:dev] To=${to} Subject="${subject}"`);
    return;
  }
  await transporter.sendMail({ from: env.smtp.from, to, subject, html });
}

export const templates = {
  newLead: (lead: {
    name: string;
    email: string;
    phone: string;
    message?: string | null;
    propertyTitle?: string | null;
  }) =>
    layout(
      "Novo lead recebido",
      `<p>Você recebeu um novo contato pelo site:</p>
      <table style="width:100%;border-collapse:collapse;margin-top:8px">
        <tr><td style="padding:6px 0;color:#64748b">Nome</td><td style="padding:6px 0;font-weight:600">${escape(lead.name)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748b">Email</td><td style="padding:6px 0;font-weight:600">${escape(lead.email)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748b">Telefone</td><td style="padding:6px 0;font-weight:600">${escape(lead.phone)}</td></tr>
        ${lead.propertyTitle ? `<tr><td style="padding:6px 0;color:#64748b">Imóvel</td><td style="padding:6px 0">${escape(lead.propertyTitle)}</td></tr>` : ""}
      </table>
      ${lead.message ? `<p style="margin-top:16px;padding:12px;background:#f1f5f9;border-radius:8px"><em>${escape(lead.message)}</em></p>` : ""}`
    ),
  visitRequested: (v: { name: string; email: string; phone: string; date: string; time: string; propertyTitle: string }) =>
    layout(
      "Nova visita solicitada",
      `<p><strong>${escape(v.name)}</strong> (${escape(v.email)} · ${escape(v.phone)}) solicitou uma visita.</p>
      <p style="margin:16px 0;padding:12px;background:#eef6ff;border-left:4px solid #1f5ff0;border-radius:6px">
        <strong>${escape(v.propertyTitle)}</strong><br/>
        Data: ${escape(v.date)} às ${escape(v.time)}
      </p>
      <p>Confirme ou ajuste a visita no painel administrativo.</p>`
    ),
  newsletterWelcome: () =>
    layout(
      "Bem-vindo à newsletter da ImóvelPrime",
      `<p>Você passou a fazer parte da nossa lista. A partir de agora, receberá os melhores imóveis da região dos lagos no seu email.</p>
      <p>Se quiser sair, basta responder este email com "cancelar".</p>`
    ),
};

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export { smtpEnabled };
