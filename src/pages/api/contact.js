import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";
import contactLogoDataUrl from "../../assets/contact-logo.png?inline";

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
  const contactLogoContent = contactLogoDataUrl.slice(contactLogoDataUrl.indexOf(",") + 1);

  try {
    const { data, error } = await resend.emails.send({
      from: "Website Contact <onboarding@resend.dev>",
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `Portfolio message from ${name}`,
      text: `NEW PORTFOLIO MESSAGE\nFrom: ${name}\nEmail: ${email}\n\n${message}\n\nReply to this email to reach ${name}.`,
      attachments: [
        {
          filename: "raijen-astodillo-logo.png",
          content: contactLogoContent,
          contentType: "image/png",
          contentId: "raijen-logo",
        },
      ],
      html: `
        <!doctype html>
        <html lang="en">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <meta name="color-scheme" content="light dark">
            <meta name="supported-color-schemes" content="light dark">
            <style>
              :root { color-scheme: light dark; }
              @media (prefers-color-scheme: dark) {
                .email-body { background-color:#6b247e !important; color:#fff !important; }
                .email-brand-mark { background-color:#fff !important; border-color:#742889 !important; }
                .email-brand-name, .email-brand-detail { color:#fff !important; }
                .email-card { border-color:#742889 !important; background-color:#fff !important; }
                .email-header { background-color:#742889 !important; border-top-color:#f4d64d !important; }
                .email-content { background-color:#fff !important; }
                .email-header-kicker { color:#f4d64d !important; }
                .email-header-title, .email-header-description { color:#fff !important; }
                .email-label, .email-name, .email-address, .email-note, .email-link,
                .email-message, .email-message-label, .email-message-body { color:#742889 !important; }
                .email-message { border-color:#742889 !important; background-color:#fff !important; }
                .email-button { background-color:#f4d64d !important; color:#742889 !important; }
                .email-foot { color:#fff !important; }
              }
            </style>
            <title>New portfolio message</title>
          </head>
          <body class="email-body" style="margin:0; padding:32px 16px; background-color:#fff; font-family:Arial, Helvetica, sans-serif; color:#742889;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px; margin:0 auto;">
              <tr>
                <td style="padding:0 0 16px;">
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                      <td class="email-brand-mark" width="48" height="48" align="center" valign="middle" style="width:48px; height:48px; padding:3px; border:1px solid #742889; border-radius:10px; background-color:#fff;">
                        <img src="cid:raijen-logo" width="42" height="42" alt="Raijen Astodillo logo" style="display:block; width:42px; height:42px; border:0; border-radius:7px;" />
                      </td>
                      <td style="padding-left:12px;">
                        <p class="email-brand-name" style="margin:0; color:#742889; font-size:13px; font-weight:bold; letter-spacing:.5px;">RAIJEN ASTODILLO</p>
                        <p class="email-brand-detail" style="margin:3px 0 0; color:#742889; font-size:11px; letter-spacing:1.3px; text-transform:uppercase;">Portfolio contact</p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td class="email-card" style="overflow:hidden; border:1px solid #742889; border-radius:16px; background-color:#fff;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                      <td class="email-header" style="padding:26px 28px; border-top:4px solid #f4d64d; background-color:#742889;">
                        <p class="email-header-kicker" style="margin:0 0 8px; color:#f4d64d; font-size:11px; font-weight:bold; letter-spacing:1.8px; text-transform:uppercase;">New website message</p>
                        <h1 class="email-header-title" style="margin:0; color:#fff; font-size:25px; line-height:1.3;">Someone reached out</h1>
                        <p class="email-header-description" style="margin:8px 0 0; color:#fff; font-size:14px; line-height:1.6;">A message came in through your portfolio.</p>
                      </td>
                    </tr>
                    <tr>
                      <td class="email-content" style="padding:24px 28px 16px;">
                        <p class="email-label" style="margin:0 0 8px; color:#742889; font-size:11px; font-weight:bold; letter-spacing:1.5px; text-transform:uppercase;">From</p>
                        <p class="email-name" style="margin:0; color:#742889; font-size:19px; font-weight:bold; line-height:1.4; overflow-wrap:anywhere;">${safeName}</p>
                        <p class="email-address" style="margin:4px 0 0; color:#742889; font-size:14px; line-height:1.6; overflow-wrap:anywhere;"><a class="email-link" href="mailto:${replyAddress}" style="color:#742889; text-decoration:underline;">${safeEmail}</a></p>
                      </td>
                    </tr>
                    <tr>
                      <td class="email-content" style="padding:0 28px 22px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                          <tr>
                            <td class="email-message" style="padding:15px 17px; border:1px solid #742889; border-radius:10px; background-color:#fff; color:#742889;">
                              <p class="email-message-label" style="margin:0 0 7px; color:#742889; font-size:11px; font-weight:bold; letter-spacing:1.5px; text-transform:uppercase;">Message</p>
                              <div class="email-message-body" style="color:#742889; font-size:15px; line-height:1.7; overflow-wrap:anywhere;">${formattedMessage}</div>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td class="email-content" style="padding:0 28px 26px;">
                        <a class="email-button" href="mailto:${replyAddress}" style="display:inline-block; padding:13px 21px; border-radius:999px; background-color:#f4d64d; color:#742889; font-size:14px; font-weight:bold; text-decoration:none;">Reply to ${safeName}</a>
                        <p class="email-note" style="margin:14px 0 0; color:#742889; font-size:12px; line-height:1.6;">You can reply directly to this email to get back in touch.</p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td class="email-foot" style="padding:16px 2px 0; color:#742889; font-size:12px; line-height:1.6;">Sent from the contact form on <strong>Raijen Astodillo's portfolio</strong>.</td>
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
