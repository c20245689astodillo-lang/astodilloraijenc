import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";

export const prerender = false;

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
  const safeMessage = escapeHtml(message);
  const formattedMessage = safeMessage.replace(/\r?\n/g, "<br>");
  const replyAddress = email.split("@").map(encodeURIComponent).join("@");

  try {
    const { data, error } = await resend.emails.send({
      from: "Website Contact <onboarding@resend.dev>",
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `Portfolio message from ${name}`,
      text: `NEW PORTFOLIO MESSAGE\nYou received a message through Raijen Astodillo's portfolio.\n\nFROM\nName: ${name}\nEmail: ${email}\n\nMESSAGE\n${message}\n\nReply to this email to reach ${name}.`,
      html: `
        <!doctype html>
        <html lang="en">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <meta name="color-scheme" content="light">
            <title>New portfolio message</title>
          </head>
          <body style="margin:0; padding:32px 16px; background-color:#f4eff8; font-family:Arial, Helvetica, sans-serif; color:#241032;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px; margin:0 auto;">
              <tr>
                <td style="padding:0 0 14px; color:#694a7c; font-size:12px; font-weight:bold; letter-spacing:2px; text-transform:uppercase;">Portfolio contact</td>
              </tr>
              <tr>
                <td style="overflow:hidden; border:1px solid #e7dcef; border-radius:20px; background-color:#ffffff;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                      <td style="padding:26px 30px; background-color:#3b0764; border-bottom:5px solid #fde047;">
                        <p style="margin:0 0 8px; color:#fde047; font-size:11px; font-weight:bold; letter-spacing:2px; text-transform:uppercase;">You have a new message</p>
                        <h1 style="margin:0; color:#ffffff; font-size:25px; line-height:1.3;">Someone reached out</h1>
                        <p style="margin:9px 0 0; color:#e9d5ff; font-size:14px; line-height:1.6;">A new note came in through your website.</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:26px 30px 10px;">
                        <p style="margin:0 0 7px; color:#795d89; font-size:11px; font-weight:bold; letter-spacing:1.5px; text-transform:uppercase;">From</p>
                        <p style="margin:0; color:#241032; font-size:19px; font-weight:bold; line-height:1.4;">${safeName}</p>
                        <p style="margin:5px 0 0; font-size:14px; line-height:1.6;"><a href="mailto:${replyAddress}" style="color:#6b21a8; text-decoration:underline;">${safeEmail}</a></p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:16px 30px 26px;">
                        <p style="margin:0 0 10px; color:#795d89; font-size:11px; font-weight:bold; letter-spacing:1.5px; text-transform:uppercase;">Message</p>
                        <div style="padding:18px; border:1px solid #eee6f3; border-radius:12px; background-color:#faf8fc; color:#33213f; font-size:15px; line-height:1.75; overflow-wrap:anywhere;">${formattedMessage}</div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:0 30px 30px;">
                        <a href="mailto:${replyAddress}" style="display:inline-block; padding:13px 21px; border-radius:999px; background-color:#fde047; color:#3b0764; font-size:14px; font-weight:bold; text-decoration:none;">Reply to ${safeName}</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding:18px 4px 0; color:#795d89; font-size:12px; line-height:1.6;">Sent from the contact form on <strong style="color:#3b0764;">Raijen Astodillo's portfolio</strong>.</td>
              </tr>
            </table>
          </body>
        </html>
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

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}
