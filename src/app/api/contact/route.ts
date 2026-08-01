import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { z } from 'zod';

const contactSchema = z.object({
  email: z.string().trim().email("Format d'adresse email invalide."),
  message: z
    .string()
    .trim()
    .min(5, 'Le message doit contenir au moins 5 caractères.')
    .max(5000, 'Le message est trop long (maximum 5000 caractères).'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    if (!body) {
      return NextResponse.json({ error: 'Corps de la requête invalide.' }, { status: 400 });
    }

    const validation = contactSchema.safeParse(body);
    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message || 'Données de formulaire invalides.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { email, message } = validation.data;

    // Priorité à Resend si la clé API est disponible
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'Portfolio Contact <onboarding@resend.dev>',
        to: [process.env.EMAIL_USER || 'ekorogaetan5@gmail.com'],
        replyTo: email,
        subject: `🚀 Nouveau message de ${email}`,
        text: `Nouveau message depuis votre portfolio\n\nDe: ${email}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #06b6d4;">Nouveau message depuis votre portfolio</h2>
            <p><strong>De:</strong> ${email}</p>
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin-top: 10px;">
              <p style="white-space: pre-wrap;">${message}</p>
            </div>
          </div>
        `,
      });

      return NextResponse.json(
        { success: true, message: 'Email envoyé avec succès via Resend' },
        { status: 200 },
      );
    }

    // Fallback Nodemailer Gmail
    const user = process.env.EMAIL_USER?.trim();
    const pass = process.env.EMAIL_PASS?.trim();

    if (!user || !pass) {
      console.error('Configuration email manquante (EMAIL_USER / EMAIL_PASS / RESEND_API_KEY).');
      return NextResponse.json(
        { error: "Le service d'envoi d'email n'est pas configuré sur le serveur." },
        { status: 500 },
      );
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass },
      family: 4,
    } as any);

    await transporter.verify();

    await transporter.sendMail({
      from: `"Portfolio Contact" <${user}>`,
      to: user,
      replyTo: email,
      subject: `🚀 Nouveau message de ${email}`,
      text: `Nouveau message depuis votre portfolio\n\nDe: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #06b6d4;">Nouveau message depuis votre portfolio</h2>
          <p><strong>De:</strong> ${email}</p>
          <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin-top: 10px;">
            <p style="white-space: pre-wrap;">${message}</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json(
      { success: true, message: 'Email envoyé avec succès' },
      { status: 200 },
    );
  } catch (error: any) {
    // Log complet côté serveur uniquement
    console.error('Erreur envoi email backend:', error);

    // Message sécurisé pour l'utilisateur sans fuite d'informations système
    return NextResponse.json(
      {
        error:
          "Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer ultérieurement.",
      },
      { status: 500 },
    );
  }
}
