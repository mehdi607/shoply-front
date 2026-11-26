import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const here = dirname(fileURLToPath(import.meta.url));
const OUTBOX = join(here, 'data', 'outbox');

// Réglages lus dans le fichier .env (jamais dans le code) :
// SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, SITE_URL.
try {
  process.loadEnvFile(join(here, '..', '.env'));
} catch {
  // Pas de .env : mode développement, les e-mails sont enregistrés dans server/data/outbox.
}

const { SMTP_HOST, SMTP_PORT = '587', SMTP_USER } = process.env;
// Google affiche le mot de passe d'application avec des espaces : on les enlève.
const SMTP_PASS = process.env.SMTP_PASS?.replace(/\s/g, '');
const FROM = process.env.MAIL_FROM ?? 'Shoply <no-reply@shoply.test>';
const SITE = process.env.SITE_URL ?? 'http://localhost:5173';

// Tant que .env contient encore les textes à remplacer, on reste en mode test.
const configured = SMTP_HOST && SMTP_USER && SMTP_PASS && !/VOTRE_ADRESSE|COLLEZ_ICI/.test(`${SMTP_USER}${SMTP_PASS}`);
const transport = configured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    })
  : null;

// Vérifie les identifiants auprès du serveur SMTP, sans envoyer d'e-mail.
export const verifyMail = () => (transport ? transport.verify() : Promise.resolve('mode test'));

export const mailMode = transport ? `SMTP ${SMTP_HOST}` : 'dossier server/data/outbox';

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function welcomeEmail({ name, email }) {
  const safeName = escape(name);
  const text = `Bonjour ${name},

Votre compte Shoply a bien été créé avec l'adresse ${email}.

Vous pouvez dès maintenant vous connecter : ${SITE}

Si vous n'êtes pas à l'origine de cette inscription, ignorez simplement ce message.

L'équipe Shoply`;

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;color:#1f2330">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden">
        <tr><td style="background:#0f1117;padding:24px 32px;color:#ffffff;font-size:22px;font-weight:bold">Shoply</td></tr>
        <tr><td style="padding:32px">
          <h1 style="margin:0 0 16px;font-size:22px">Bienvenue ${safeName} !</h1>
          <p style="margin:0 0 16px;line-height:1.6">Votre compte Shoply a bien été créé avec l'adresse <strong>${escape(email)}</strong>.</p>
          <p style="margin:0 0 24px;line-height:1.6">Vous pouvez dès maintenant vous connecter et faire vos achats.</p>
          <a href="${escape(SITE)}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px">Aller sur Shoply</a>
          <p style="margin:28px 0 0;font-size:13px;color:#6b7080;line-height:1.5">Si vous n'êtes pas à l'origine de cette inscription, ignorez simplement ce message.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { to: email, subject: 'Votre compte Shoply est créé', text, html };
}

// N'échoue jamais : un e-mail raté ne doit pas annuler l'inscription.
export async function sendWelcomeEmail(user) {
  const message = { from: FROM, ...welcomeEmail(user) };
  try {
    if (transport) {
      await transport.sendMail(message);
      return;
    }
    mkdirSync(OUTBOX, { recursive: true });
    const file = join(OUTBOX, `${new Date().toISOString().replace(/[:.]/g, '-')}-bienvenue.html`);
    writeFileSync(file, `<!-- À : ${escape(message.to)} | Objet : ${escape(message.subject)} -->\n${message.html}`);
    console.log(`[e-mail] Bienvenue enregistré (mode test) : ${file}`);
  } catch (error) {
    console.error('[e-mail] Envoi impossible :', error.message);
  }
}
