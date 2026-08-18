const nodemailer = require("nodemailer");

function getTransporter() {
  // Works with Gmail (use an "App Password", not your normal password)
  // or any SMTP provider (Zoho, Outlook, SendGrid SMTP, etc.)
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465, // true for 465, false for others
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendQuoteNotification(quote) {
  // If SMTP isn't configured, skip silently instead of crashing the request
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.warn("⚠️ SMTP not configured — skipping email notification");
    return;
  }

  const transporter = getTransporter();

  const html = `
    <h2>New Quote Request</h2>
    <p><b>Business Type:</b> ${quote.business}</p>
    <p><b>Services:</b> ${quote.services.join(", ")}</p>
    <p><b>Budget:</b> ${quote.budget}</p>
    <p><b>Timeline:</b> ${quote.timeline}</p>
    <p><b>Requirements:</b> ${quote.req || "-"}</p>
    <hr/>
    <p><b>Name:</b> ${quote.name}</p>
    <p><b>Email:</b> ${quote.email}</p>
    <p><b>Phone:</b> ${quote.phone}</p>
  `;

  await transporter.sendMail({
    from: `"JSS Website" <${process.env.SMTP_USER}>`,
    to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
    subject: `New Quote Request from ${quote.name}`,
    html,
  });
}

async function sendContactNotification(contact) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.warn("⚠️ SMTP not configured — skipping email notification");
    return;
  }

  const transporter = getTransporter();

  const html = `
    <h2>New Contact Form Submission</h2>
    <p><b>Subject:</b> ${contact.subject}</p>
    <p><b>Message:</b> ${contact.message}</p>
    <hr/>
    <p><b>Name:</b> ${contact.name}</p>
    <p><b>Email:</b> ${contact.email}</p>
    <p><b>Phone:</b> ${contact.phone}</p>
    <p><b>Company:</b> ${contact.company || "-"}</p>
  `;

  await transporter.sendMail({
    from: `"JSS Website" <${process.env.SMTP_USER}>`,
    to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
    subject: `New Contact Form: ${contact.subject} — ${contact.name}`,
    html,
  });
}

module.exports = { sendQuoteNotification, sendContactNotification };