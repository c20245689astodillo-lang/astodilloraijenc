import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";

export const prerender = false;

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST({ request, redirect }) {
  let formData;

  try {
    formData = await request.formData();
  } catch {
    return redirect("/error", 303);
  }

  if (formData.get("contact_check")) {
    console.warn("Contact form honeypot was filled; message was not sent.");
    return redirect("/error", 303);
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (
    !name ||
    !emailLooksValid ||
    !message ||
    name.length > 100 ||
    email.length > 254 ||
    message.length > 2000
  ) {
    return redirect("/error", 303);
  }

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return redirect("/error", 303);
  }

  const resend = new Resend(RESEND_API_KEY);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = message
    .split(/\r?\n/)
    .map(escapeHtml)
    .join("<br>");

  try {
    const { data, error } = await resend.emails.send({
      from: "Website Contact <onboarding@resend.dev>",
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: "New website contact message",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <div style="margin:0;padding:32px 16px;background-color:#f5f3ff;font-family:Arial,Helvetica,sans-serif;color:#2e1065;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;border:1px solid #e9d5ff;border-radius:20px;overflow:hidden;background-color:#ffffff;">
            <tr>
              <td style="padding:28px 32px;background-color:#2e1065;color:#ffffff;">
                <p style="margin:0 0 8px;color:#fde047;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Website contact</p>
                <h1 style="margin:0;font-size:24px;line-height:1.3;">A new message for Raijen</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 12px;">
                <p style="margin:0 0 6px;color:#7e22ce;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">From</p>
                <p style="margin:0;font-size:18px;font-weight:bold;">${safeName}</p>
                <p style="margin:6px 0 0;font-size:14px;">
                  <a href="mailto:${safeEmail}" style="color:#6b21a8;text-decoration:underline;">${safeEmail}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 32px;">
                <p style="margin:0 0 12px;color:#7e22ce;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Message</p>
                <div style="padding:20px;border-left:4px solid #eab308;border-radius:8px;background-color:#faf5ff;font-size:15px;line-height:1.7;overflow-wrap:anywhere;">${safeMessage}</div>
                <p style="margin:20px 0 0;color:#6b7280;font-size:13px;line-height:1.5;">Reply to this email to respond directly to ${safeName}.</p>
              </td>
            </tr>
          </table>
          <p style="margin:18px auto 0;max-width:600px;text-align:center;color:#6b7280;font-size:12px;">Sent from the Raijen C Astodillo portfolio contact form</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend could not deliver the contact message.", error);
      return redirect("/error", 303);
    }

    console.info("Resend accepted contact message.", data?.id);
    return redirect("/thanks", 303);
  } catch (error) {
    console.error("Contact message request failed.", error);
    return redirect("/error", 303);
  }
}