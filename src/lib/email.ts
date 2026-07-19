import nodemailer from 'nodemailer';

export function recipientWasAccepted(accepted: unknown, rejected: unknown, recipient: string) {
  const normalizedRecipient = recipient.trim().toLowerCase();
  const normalize = (value: unknown) => {
    const raw = typeof value === 'object' && value && 'address' in value
      ? String((value as { address: unknown }).address)
      : String(value);
    const bracketed = raw.match(/<([^>]+)>/)?.[1] ?? raw;
    return bracketed.trim().toLowerCase();
  };
  const acceptedAddresses = Array.isArray(accepted) ? accepted.map(normalize) : [];
  const rejectedAddresses = Array.isArray(rejected) ? rejected.map(normalize) : [];
  return acceptedAddresses.includes(normalizedRecipient) && !rejectedAddresses.includes(normalizedRecipient);
}

function getTransport() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD;
  if (Boolean(user) !== Boolean(pass)) {
    throw new Error('SMTP_USER and SMTP_APP_PASSWORD must be configured together.');
  }

  const port = Number(process.env.SMTP_PORT || 465);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid TCP port.');
  }

  const from = process.env.SMTP_FROM || (user ? `SEOH Security <${user}>` : undefined);
  if (!from) {
    throw new Error('SMTP_FROM is required when SMTP credentials are not configured.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    auth: user && pass ? { user, pass } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

export async function sendAdminRecoveryCode(to: string, code: string) {
  const transport = getTransport();
  const result = await transport.sendMail({
    from: process.env.SMTP_FROM || `SEOH Security <${process.env.SMTP_USER}>`,
    to,
    subject: 'Your SEOH admin recovery code',
    text: `Your SEOH admin recovery code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#171717">
        <p style="font-size:12px;letter-spacing:2px;color:#9a7b2f;font-weight:700">SEOH ADMIN SECURITY</p>
        <h1 style="font-size:24px;margin:20px 0 8px">Password recovery</h1>
        <p style="color:#555;line-height:1.6">Enter this one-time code in the SEOH admin portal. It expires in 10 minutes.</p>
        <div style="font-size:34px;letter-spacing:10px;font-weight:700;background:#f5f2ea;border:1px solid #d8c078;padding:20px;text-align:center;margin:24px 0">${code}</div>
        <p style="font-size:12px;color:#777;line-height:1.6">If you did not request a password reset, you can safely ignore this email. Never share this code.</p>
      </div>
    `,
  });

  if (!recipientWasAccepted(result.accepted, result.rejected, to)) {
    throw new Error('The recovery email was not accepted by the mail provider.');
  }

  return { accepted: true as const };
}
