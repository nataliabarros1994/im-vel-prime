import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { sendMail, templates } from "../services/mailer";

export async function subscribe(req: Request, res: Response) {
  const { email } = z.object({ email: z.string().email() }).parse(req.body);
  await prisma.newsletter.upsert({
    where: { email },
    update: { active: true },
    create: { email },
  });
  sendMail({ to: email, subject: "Bem-vindo à ImóvelPrime", html: templates.newsletterWelcome() })
    .catch((e) => console.error("mail error", e));
  res.json({ ok: true });
}
