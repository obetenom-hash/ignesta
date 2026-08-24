import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    console.warn(
      "[mailer] GMAIL_USER/GMAIL_APP_PASSWORD not configured — skipping email send."
    );
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }
  return transporter;
}

export async function sendAdminNotification(input: {
  subject: string;
  html: string;
}): Promise<void> {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.GMAIL_USER;
  if (!to) return;
  await sendMail({ to, subject: input.subject, html: input.html });
}

export async function sendCustomerEmail(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  await sendMail(input);
}

async function sendMail(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const transport = getTransporter();
  if (!transport) return;

  try {
    await transport.sendMail({
      from: `"Ignesta Natural Hair Salon" <${process.env.GMAIL_USER}>`,
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
  } catch (error) {
    console.error("[mailer] Failed to send email:", error);
  }
}
