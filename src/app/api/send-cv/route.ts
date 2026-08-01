import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';

const sendCvSchema = z.object({
  email: z.string().trim().email("Format d'adresse email invalide."),
  locale: z.enum(['fr', 'en']).optional().default('fr'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);

    if (!body) {
      return NextResponse.json({ error: 'Corps de la requête invalide.' }, { status: 400 });
    }

    const validation = sendCvSchema.safeParse(body);
    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message || 'Données de formulaire invalides.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { email, locale } = validation.data;

    const cvFileName =
      locale === 'en'
        ? 'gaetan_edouard_ekoro_software_engineer.pdf'
        : 'gaetan_edouard_ekoro_software_engineer_fr.pdf';
    let cvPath = path.join(process.cwd(), 'public', cvFileName);

    if (!fs.existsSync(cvPath)) {
      cvPath = path.join(process.cwd(), 'public', 'Gaetan Ekoro CV 1.pdf');
    }

    if (!fs.existsSync(cvPath)) {
      console.error('Fichier CV introuvable à l emplacement :', cvPath);
      return NextResponse.json({ error: 'Fichier CV indisponible.' }, { status: 500 });
    }

    const messages = {
      fr: {
        subject: 'Mon CV - Gaëtan Ekoro',
        text: "Bonjour,\n\nMerci d'avoir consulté mon portfolio et d'avoir demandé mon CV. Vous le trouverez en pièce jointe de cet e-mail.\n\nN'hésitez pas à me recontacter pour toute opportunité.\n\nCordialement,\n\nGaëtan Ekoro",
      },
      en: {
        subject: 'My CV - Gaëtan Ekoro',
        text: 'Hello,\n\nThank you for visiting my portfolio and requesting my CV. You will find it attached to this email.\n\nFeel free to contact me for any opportunities.\n\nBest regards,\n\nGaëtan Ekoro',
      },
    };

    const currentMessage = messages[locale] || messages.fr;

    // Resend si la clé API est disponible
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const cvBuffer = fs.readFileSync(cvPath);

      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'Gaëtan Ekoro <onboarding@resend.dev>',
        to: [email],
        subject: currentMessage.subject,
        text: currentMessage.text,
        attachments: [
          {
            filename: 'Gaetan_Ekoro_CV.pdf',
            content: cvBuffer,
          },
        ],
      });

      return NextResponse.json({ success: true, message: 'CV envoyé avec succès via Resend' });
    }

    // Fallback Nodemailer Gmail
    const user = process.env.EMAIL_USER?.trim();
    const pass = process.env.EMAIL_PASS?.trim();

    if (!user || !pass) {
      console.error('Configuration email manquante (EMAIL_USER / EMAIL_PASS).');
      return NextResponse.json(
        { error: "Le service d'envoi de mail n'est pas configuré sur le serveur." },
        { status: 500 },
      );
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Gaëtan Ekoro" <${user}>`,
      to: email,
      subject: currentMessage.subject,
      text: currentMessage.text,
      attachments: [
        {
          filename: 'Gaëtan Ekoro CV.pdf',
          path: cvPath,
        },
      ],
    });

    return NextResponse.json({ success: true, message: 'CV envoyé avec succès' });
  } catch (error: any) {
    console.error('Erreur lors de l envoi du CV:', error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors de l'envoi du CV. Veuillez réessayer." },
      { status: 500 },
    );
  }
}
