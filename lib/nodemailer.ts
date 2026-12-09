import nodemailer from "nodemailer";

const DEFAULT_LIGHT_LOGO_URL =
  "https://dmdxvznxrkjggwdqmoaq.supabase.co/storage/v1/object/public/branding/closeai-icon.png";
const DEFAULT_DARK_LOGO_URL =
  "https://dmdxvznxrkjggwdqmoaq.supabase.co/storage/v1/object/public/branding/closeai-icon-white.png";

export function getLogoUrls(): { light: string; dark: string } {
  const light =
    process.env.LOGO_URL ||
    (process.env.NEXT_PUBLIC_APP_URL &&
    !process.env.NEXT_PUBLIC_APP_URL.includes("localhost")
      ? `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/closeai-icon.png`
      : DEFAULT_LIGHT_LOGO_URL);

  const dark =
    process.env.DARK_LOGO_URL ||
    (process.env.NEXT_PUBLIC_APP_URL &&
    !process.env.NEXT_PUBLIC_APP_URL.includes("localhost")
      ? `${process.env.NEXT_PUBLIC_APP_URL.replace(
          /\/$/,
          ""
        )}/closeai-icon-white.png`
      : DEFAULT_DARK_LOGO_URL);

  return { light, dark };
}

function getAppBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (url && !url.includes("localhost")) {
    return url.replace(/\/$/, "");
  }
  return process.env.NEXT_PRODUCTION_APP_URL || "";
}

const ARROW_UP_RIGHT_ICON = {
  cid: "social-arrow-up-right",
  filename: "arrow-up-right.png",
  pngBase64:
    "iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAA0ElEQVR42u3WsQrCMBCA4V+pguBe6APorCC46XP4Eu6dfRcfwkXB0cFV3DpVcHRQUHRpoYjgJbnYwdx83MclFy6NNF1QRzSpKQIcYG8RCXJ6QGJQsw08gZULHAMHy6ZGwM4WPgNLYcctYAB0NI76AcwEdWJgU6AXoAvcfQ9XifaLa9n+Yqrf0Qlw8w1/Qk++37ETags7ozawCmoKq6EmsCoqhdVRCRwBa21UAicVdCpEy5zcBc6AITD+VqgS82KV5q77eG94ilfgGL4+Af4/+AWu4DPPb4qN/gAAAABJRU5ErkJggg==",
} as const;

const FOOTER_SOCIAL_LINKS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/ayanali-in",
    cid: "social-linkedin",
    filename: "linkedin.png",
    pngBase64:
      "iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAABmElEQVR42u3Yv0sXcRzH8YfRpDVEkxIRRkjhYItj/0BDUCHSHDQEouBQoi6WDg1SUxBtEQnq5NBYQ1uQgaMi30iaIqdv0KAuH+HD9b3Txft8kHvDce973R08ef+6z326pqaeydnOyNyyBzxbol/EILpq4tjHBn4fB3AO04kCNofZqhRfTggHM7hUFcErkT+B9ZrAhrAY/H78LAOMI7qOT6kbtxkzDWAHu4X3odvPpxrUVfYBvcH/hbc5RbA7goOruaW4HSLWxjZWc6zBh+gJA/VrjoD9WMZ4pA1gLcBfwBMsYQWT6KsT8F44nkfaHdzGG/zAAkZwFy+wg7G6AHuihtHBPxfO24Vv+UvM5zCov+FaKIWbIeXvwr2nuJEacAKb0fUuHoXOhwepAb+XjKdD6OupAXdL9D/R70SzmmkATzXg4bj4e4RW9l77pNeDKxjGlyO0or3CP7w+acAt3D+GVrSP4WhqsAGsqsG9wnaEGrc+OjH8B9iK/MVEQWtVpbgVluqpbKkI2GnMjOKxjDcwhQc/N118GgAPAG8rS9yYXNV2AAAAAElFTkSuQmCC",
  },
  {
    name: "GitHub",
    href: "https://github.com/ayanali-git",
    cid: "social-github",
    filename: "github.png",
    pngBase64:
      "iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAADFUlEQVR42u2Ya2hPYRzHPxMv5IVruV+GFkMsbV5hLqMRYZMUVpIiayTKWkPklZDbG7bwwiIW0tBCcytkW/ZGSy5bmstIyaUm88L3X79O5xz///882civTs/vOc/tc87//H/P9/ekFBfvpjNbFzq5/XOAQ4GJQJ+I66YCma4BxwFNQD3wHngKlAD94hw/BzgLtAPPgAfASZeAqz31UcAugW4KGZcG3ASuAUs9bauA3q4Al6k8B+wDWlTvqfp2nzHDgBog29yrBtaZ+uKwRbvGCTcVGCy/AqgENgNLgPO6vwPoC3ww4/KBAfKrgAKgVfVCIF0PXh4VMNX4NcavBOYDFzVXYcD4W0Ae8M3cuyfAES5+4tchbVXAipD2h0CuBw7gh8oWF4B2kiyf9jNASsCVBXzxGZMZx8PHDfjW+JMdxeAMla0uAHOM/84R4HufuZMG3KDyE3DKEeBhEydnRwHsAUyRXw58dQwIMCsKoA0DtQ51QCvwUv7wKIB2r212LFZigAOiALYZv5tjwNh836MAPjF+umPAST5rJAz4wQTTDIdwo4Hu8h9HDTMNKvOAQY4Ai4wfCrhRm30pMCOg3wETck44gJtmYutdiddAwBJgIbATuAFclbT3CoIyE/mvS7AmYxs1H9qjV/5OD+6WJpugNzQXqAPGera1IgnQHGCmlHQlcF/920LWGaw9PBcYo3ufgeXA8zDAFE9evAY4qI/3QoDa3a+3EMWapSMbEs1JjgNb5S8yKtraJiVAFXoLiVgtsE3RoCGeAX6K+jJwyMSpVz59qnXF9Fx/+ceAO9rG0oH1Ro0XevbfpPPiFz6BNMjWGLh5wFqpnSpgLzBSct8bViIn7nVGCoVZgcoruvxsiwnMU10B1qvM1j87yMarbAzp0xhlqwwCPGLy2kvAkIB+vVR+DFnDtg1MFDAo7Xyk+FiimNeseNX0pw+PwvLiUmVze3R6kOrJjzscsB04qqOOBUof05RKxmx6RwLalLPM7MXeh+D/AWYEiyX0bxz1S/rwKMjy+XXietpRP+eAt3W56vf3fYM/ATq0mw9YeEMTAAAAAElFTkSuQmCC",
  },
  {
    name: "X",
    href: "https://x.com/ayanali_x",
    cid: "social-x",
    filename: "x.png",
    pngBase64:
      "iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAADRUlEQVR42u3YbYilYxgH8N/sMKiR9YGRElaRpiiyRN4iNmnZhFbrZa00q5XyVsZOit2snfgib2u8DOuLWVbyYQkhNKjdfNps66Vo2SImY1tr1/jyP3X3dObM+7EyV52e//3c93nO/7nu677+13VaurtX2Z9tjv3cZgn+rwkuxi6MNPgM4ugp/P5N+BErJkPwWhwyxg+ciScnSW4xXsBROGW0RQc0eEAvrgjejUcq8xfjnKy5Em9MgNwCvBz8HXomQ/ATPI0uHIyfMq5ZH7aiPfffxfA4yJ2BjWjFb3nRnZM9JPcUX+5FRzH3A+4L7sCacZDrxDt54d24FF9P5RQP45bgdqyrzD+RgwK34bQGzzoG72Mu9mERPp+ONPMWNgQvzINrNoIbsRcteGmUsDkSH+RaO72bpjMPrsBQ8FPxZs22FdvbmbAo7dB4bl7GK7F+uhP1TtxZxFtvZX5ViMIDOD64LZ7qzPg5rJ4pJXkeHwV34axi7s9sNRyU/NaK13B27r+JW2da6pbir4JwGW+DeDb4fHyGyzP+GNfg75km+E1iCE7G/Q3S0um5foXL4uWmFAuPYktwN04s5oYqujqEC/B7M6uZfViWaxv6K/MbkozhsMoLNK3c2hJPymHpqswvK2SvPy/S9HqwJ0I/lgweh4f+DYJ7itTSngRelcHNwXcVubCpFfV2/Bq8qCjPajK4JLHaildybRrBuZGww4t7z1RkcCseDj41nmwKwbYUESdlvLmQwbV1ZHB7gefNNME5GEg1Xat25uPDjJfXkcHrgw+MDM4owXUpu+BTXJU4W1qoRX8dGewLPg83zxTBnuQ4+DK9xZ6Mv80WSnKuyuDdhQw+VklL00JwCR4sNPmiOhK2pii7VtaRwdsLhXl8OgkuwIvBO6Kvv9RZtze5cSRbXJXBgUIGry6qnSkRnF/pwi7E9w3WDxbd31gy2FdJSxMmeALeThe2C5cUW9jI7p1AN9jb6EGN+uIOvFfpwr4YZ0gMJ928Hg8NJKnXrCWHqy0eXp8+fEIE1+LYxNN1ReyM1zamzF+Ic/MZze4YjWCjLd6WmLsBr05ScZbj5zHW/FG0tRPy4OqJdmB1bAeOmP0Dc5bgf5ngP0RvvdVbNeI7AAAAAElFTkSuQmCC",
  },
  // {
  //   name: "Instagram",
  //   href: "https://www.instagram.com/ayanali_ig/",
  //   cid: "social-instagram",
  //   filename: "instagram.png",
  //   pngBase64:
  //     "iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAC/0lEQVR42u3YTYiWVRQH8N8MMmlh0tZNklL40TSTo5lGQkobKwrdZK5aKAaK6YyMH4hIRYopLcTaGu4ygqhFBJUxIsToaIoMOIoFttUBm/GDmTZn4PL6vs/79czjLDxwec7zPve998+55/zPObdl9+5PTGVpNcVlygOcVuf8GejAEw3udxcDGMkT4Bxsx2vozMkw5/EHDuOfRo+4DXtxBVtyBCfW2opB7MoyVJYFz5aA+hZ/xhHdaxBYW7jIEqwLl/kMa9FVD8CDCbjT+BBDOVnv53jOxQksx2J8jt5ajngxekL/DStzBJfKEFagL957wrJVAfagBcNYXwCTfIA7geXjWi0Ip/BvzoFxFtfxfvL7DXwX+svVAM7CvNAHcrbUJrwStLWv5NuFeL6AJ7OCZGGiX6lj81l4Ce3JhhdxO5kznvH/S4neHpYuC7At0e/XCO6LIPJK37pD/wozY5wok2EmZHozqa40w3wflqskO7AK74ZVNxRZLJxKwP0QRPtMjC78GN86guQLrWb2JxF3EO+gH7di9OOtOGIBeE9RAFsTn/u1HPuXcOovoe8sCuDCcHT4tMrc8cSKT2N+EQCXJ3p/DfMvJvqrRVfUtRSuY82wRmuDxWZKqtWkI9HPFQVwrEbHb0mIeixJaZMK8D6Ohb46CYJyciSIGo7WkZ2a9sGtuBz69ijdN0Z2mRf6ILYlVu8uoqtL5e3IJp14Hl9XmHcO7z2Kvvh6lE9HKlQqExy4DH/n1RffrVDZZPnjDhyIvNyBB/grAmK4jmaqHIaHAKZRtiBpcKrJ7WiuTjdoqEWJPpB1xP/hWlKiFyUThcfV0luH1gwiXovZBYB7NurFskReDuDRcPCn8E0BAE/GXuP4shaAfRGZ8AZ+jyY7b5kba6+I90M4UysPduNNvIjXwzcmrj7ON5IRKlx9pIHRWy9RLw1Lbo73dSWL5iXHM5quTKIexUdYE5YbyRHUSKy5JvYYbSbV/RRDRPVzTaTIB0FjNycrF9+sZ3GPL9GngPwPUzOaaMZTD5cAAAAASUVORK5CYII=",
  // },
  {
    name: "Linktree",
    href: "https://linktr.ee/ayanali_tree",
    cid: "social-linktree",
    filename: "linktree.png",
    pngBase64:
      "iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAACPElEQVR42u2Yz0sVURTHP+8l6KZQMFKMkhSsLIwWLaJFhKv+hpQ2ilhBlgQJ/SBaCBm4kJ5ltTBaFOGfoNZT27Ry4yaKNkH/waOFr833wmFwnLnzZnSgOXCZc2fuOefDnXPvPTOlqamn5FnK5FzSBhxSS02aUvR1CliU/g3YytsMHgnRixx0cgP4CAw0EO8csCRfqeZgGXgONAODwGVg0xNuAPgMHAKuAhVgO60Z3AbmpbcBq8BpD7gzwIrgiAvn+4onzCp1kL0x7E4Cy7JBPu5kkYN14LqBPAxUIyB7gS8aC7AgH/WsVrGDXFC/Q5DdIXDVANyoD1zSbaauQHMByC4z5rjudag/J5s9PUluAX+VT0eB1+bZS614gGfAvf3aqO8CM9JbzH0HN9MIXBTgbaCmV7pbm9zFx2QM+5pieQNeMDORpTQrlncOPtRp0RIRoAe4FvLsHfAjwr4GfEoC+B2YjnB+QvuckydACXig/hXgcQzITFZxn85WV1pNA4+kH1RedQEbwMWkkOUG4NYM3CxwP3AszpracEM2ewLYL7h2AzcRcnZXDORaEshygnquauAqIXBOxg1kuyD7swI8r5LJVSUvBGDlmFoQct5AVoGzaQOWgA9Aq/qvgJuBMZ3AL7XOHSDfmFJtST5TncEDur4FxnaoSvpCdFdgjADvfeM2eVQwl1RWffUtmYyPIeXkz7g+fPbB32qNSB1YL359FIAFYAFYAO4P4J8Qnbz8Yd0Cho2eO0D3kfR/5eA/qS54mEjvMI0AAAAASUVORK5CYII=",
  },
] as const;

const FOOTER_ARROW_HTML = `<img src="cid:${ARROW_UP_RIGHT_ICON.cid}" alt="" width="15" height="15" style="display: inline-block; vertical-align: bottom; border: 0; width: 15px; height: 15px;" />`;

function renderSocialLinks(): string {
  return FOOTER_SOCIAL_LINKS.map((link, index) => {
    const marginRight =
      index < FOOTER_SOCIAL_LINKS.length - 1 ? " margin-right: 16px;" : "";
    return `
              <a href="${link.href}" class="footer-link" aria-label="${link.name}" target="_blank" rel="noopener noreferrer" style="color: #71717a; text-decoration: none; display: inline-block; vertical-align: middle;${marginRight}">
                <!-- <img src="cid:${link.cid}" alt="${link.name}" width="20" height="20" style="display: inline-block; vertical-align: middle; border: 0; width: 20px; height: 20px;" /> -->
                <span style="margin-left: 4px; text-decoration: underline; vertical-align: middle;">${link.name}</span>${FOOTER_ARROW_HTML}
              </a>`;
  }).join("");
}

function getActiveSocialAttachments(html: string) {
  const activeHtml = html.replace(/<!--[\s\S]*?-->/g, "");
  return [...FOOTER_SOCIAL_LINKS, ARROW_UP_RIGHT_ICON]
    .filter((icon) => activeHtml.includes(`cid:${icon.cid}`))
    .map((icon) => ({
      filename: icon.filename,
      content: Buffer.from(icon.pngBase64, "base64"),
      cid: icon.cid,
      contentDisposition: "inline" as const,
      contentType: "image/png",
    }));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatEmailTimestamp(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    }).format(date);
    return `${formatted} (UTC)`;
  } catch {
    return date.toUTCString();
  }
}

export function getMailTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    throw new Error(
      "Gmail SMTP credentials are not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in your .env file."
    );
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });
}

export function getRecipientEmail(): string {
  const recipient =
    process.env.ADMIN_NOTIFICATION_EMAIL || process.env.GMAIL_USER;
  if (!recipient) {
    throw new Error(
      "No recipient email found. Please set ADMIN_NOTIFICATION_EMAIL or GMAIL_USER in your .env file."
    );
  }
  return recipient;
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  message: string;
}

export async function sendContactEmail(payload: ContactEmailPayload) {
  const transporter = getMailTransporter();
  const recipient = getRecipientEmail();
  const user = process.env.GMAIL_USER;
  const baseUrl = getAppBaseUrl();

  const sanitizedName = escapeHtml(payload.name.trim());
  const sanitizedEmail = escapeHtml(payload.email.trim());
  const formattedMessage = escapeHtml(payload.message.trim()).replace(
    /\n/g,
    "<br/>"
  );
  const timestamp = formatEmailTimestamp();

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="color-scheme" content="light dark">
        <meta name="supported-color-schemes" content="light dark">
        <title>New message from ${sanitizedName}</title>
        <style>
          :root {
            color-scheme: light dark;
            supported-color-schemes: light dark;
          }
          .header-badge, .footer-badge {
            background-color: transparent !important;
            border: none !important;
          }
          .header-badge-text, .footer-badge-text {
            color: #000000 !important;
          }
          .header-brand-link, .footer-brand-link {
            text-decoration: none !important;
            color: #000000 !important;
          }
          .footer-card {
            background-color: #f4f4f5 !important;
            border: none !important;
          }
          @media (prefers-color-scheme: dark) {
            body, .email-body {
              background-color: #212121 !important;
              color: #ececec !important;
            }
            p, strong, td, a {
              color: #ececec !important;
            }
            .header-badge {
              background-color: #ffffff !important;
              border-radius: 6px !important;
              padding: 6px 16px !important;
            }
            .header-badge-text {
              color: #000000 !important;
              -webkit-text-fill-color: #000000 !important;
              font-size: 28px !important;
            }
            .footer-badge {
              background-color: #ffffff !important;
              border-radius: 6px !important;
              padding: 5px 12px !important;
            }
            .footer-badge-text {
              color: #000000 !important;
              -webkit-text-fill-color: #000000 !important;
            }
            .header-brand-link, .footer-brand-link {
              color: #000000 !important;
              -webkit-text-fill-color: #000000 !important;
            }
            .footer-card {
              background-color: #1f1f1f !important;
              border: none !important;
            }
            .footer-link {
              color: #c5c5c5 !important;
            }
            .footer-dot {
              color: #8e8e8e !important;
            }
            .footer-copy {
              color: #8e8e8e !important;
            }
            .help-link {
              color: #ffffff !important;
              text-decoration: underline !important;
            }
          }
        </style>
      </head>
      <body class="email-body" style="margin: 0; padding: 40px 20px; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.6; color: #111111; -webkit-font-smoothing: antialiased;">
        <div style="max-width: 580px; margin: 0 auto;">
          <div style="margin-bottom: 28px;">
            <div class="header-badge" style="display: inline-block; background-color: transparent; border: none; border-radius: 6px; padding: 0; line-height: 1;">
              <a href="${baseUrl}" class="header-brand-link" style="text-decoration: none; color: #000000; display: inline-block;">
                <span class="header-badge-text" style="font-size: 36px; font-weight: 700; color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; letter-spacing: -0.6px; display: inline-block; line-height: 1.1;">CloseAI</span>
              </a>
            </div>
          </div>

          <p style="margin: 0 0 16px 0; font-size: 16px; color: #111111;">Hello,</p>

          <p style="margin: 0 0 20px 0; font-size: 16px; color: #111111;">
            We received a new message from the contact form.
          </p>

          <div style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6;">
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Name:</strong> ${sanitizedName}</p>
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Email:</strong> <a class="help-link" href="mailto:${sanitizedEmail}" style="color: #111111; text-decoration: underline;">${sanitizedEmail}</a></p>
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Time:</strong> ${timestamp}</p>
          </div>

          <div style="margin: 0 0 24px 0;">
            <p style="margin: 0 0 6px 0; font-size: 16px; color: #111111;"><strong style="font-weight: 600;">Message:</strong></p>
            <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #111111; white-space: pre-wrap; word-break: break-word;">${formattedMessage}</p>
          </div>

          <p style="margin: 0 0 8px 0; font-size: 15px; color: #111111;">
            To reply to this inquiry, you can directly respond to this email.
          </p>

          <p style="margin: 28px 0 0 0; font-size: 16px; color: #111111;">
            Best,<br/>
            <strong style="font-size: 16px; font-weight: 600;">CloseAI</strong>
          </p>

          <div class="footer-card" style="margin-top: 48px; padding: 24px; background-color: #f4f4f5; border-radius: 12px; border: none;">
            <div style="margin-bottom: 16px;">
              <div class="footer-badge" style="display: inline-block; background-color: transparent; border: none; border-radius: 6px; padding: 0; line-height: 1;">
                <a href="${baseUrl}" class="footer-brand-link" style="text-decoration: none; color: #000000; display: inline-block;">
                  <span class="footer-badge-text" style="font-size: 18px; font-weight: 700; color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; letter-spacing: -0.3px; display: inline-block; line-height: 1;">CloseAI</span>
                </a>
              </div>
            </div>

            <div style="margin-bottom: 12px; font-size: 14px; line-height: 1.5;">
              <a href="${baseUrl}/support/terms" class="footer-link" style="color: #71717a; text-decoration: none;"><span style="text-decoration: underline; vertical-align: middle;">Terms of use</span>${FOOTER_ARROW_HTML}</a>
              <span class="footer-dot" style="color: #a1a1aa; padding: 0 6px;">&middot;</span>
              <a href="${baseUrl}/support/privacy" class="footer-link" style="color: #71717a; text-decoration: none;"><span style="text-decoration: underline; vertical-align: middle;">Privacy Policy</span>${FOOTER_ARROW_HTML}</a>
            </div>

            <div style="margin-bottom: 14px; font-size: 14px; line-height: 1.5;">${renderSocialLinks()}
            </div>

            <div class="footer-copy" style="font-size: 13px; color: #a1a1aa; line-height: 1.4;">
              &copy; 2026 CloseAI. All rights reserved.
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  return transporter.sendMail({
    from: `"CloseAI" <${user}>`,
    to: recipient,
    replyTo: payload.email.trim(),
    subject: `New message from ${payload.name.trim()}`,
    text: `Hello,\n\nWe received a new message from the contact form.\n\nName: ${payload.name.trim()}\nEmail: ${payload.email.trim()}\nTime: ${timestamp}\n\nMessage:\n${payload.message.trim()}\n\nTo reply to this inquiry, you can directly respond to this email.\n\nBest,\nCloseAI`,
    html,
    attachments: getActiveSocialAttachments(html),
  });
}

export interface FeedbackEmailPayload {
  category?: string | null;
  categories?: string[];
  details: string;
  isGuest?: boolean;
  email?: string | null;
}

export async function sendFeedbackEmail(payload: FeedbackEmailPayload) {
  const transporter = getMailTransporter();
  const recipient = getRecipientEmail();
  const user = process.env.GMAIL_USER;
  const baseUrl = getAppBaseUrl();

  const category =
    payload.category ||
    (payload.categories && payload.categories[0]) ||
    "General Feedback";
  const sanitizedCategory = escapeHtml(category);
  const sanitizedDetails = escapeHtml(payload.details.trim()).replace(
    /\n/g,
    "<br/>"
  );
  const userEmail = payload.email?.trim() || null;
  const isGuest = payload.isGuest ?? !userEmail;
  const timestamp = formatEmailTimestamp();

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="color-scheme" content="light dark">
        <meta name="supported-color-schemes" content="light dark">
        <title>New ${sanitizedCategory.toLowerCase()} report</title>
        <style>
          :root {
            color-scheme: light dark;
            supported-color-schemes: light dark;
          }
          .header-badge, .footer-badge {
            background-color: transparent !important;
            border: none !important;
          }
          .header-badge-text, .footer-badge-text {
            color: #000000 !important;
          }
          .header-brand-link, .footer-brand-link {
            text-decoration: none !important;
            color: #000000 !important;
          }
          .footer-card {
            background-color: #f4f4f5 !important;
            border: none !important;
          }
          @media (prefers-color-scheme: dark) {
            body, .email-body {
              background-color: #212121 !important;
              color: #ececec !important;
            }
            p, strong, td, a {
              color: #ececec !important;
            }
            .header-badge {
              background-color: #ffffff !important;
              border-radius: 6px !important;
              padding: 6px 16px !important;
            }
            .header-badge-text {
              color: #000000 !important;
              -webkit-text-fill-color: #000000 !important;
              font-size: 28px !important;
            }
            .footer-badge {
              background-color: #ffffff !important;
              border-radius: 6px !important;
              padding: 5px 12px !important;
            }
            .footer-badge-text {
              color: #000000 !important;
              -webkit-text-fill-color: #000000 !important;
            }
            .header-brand-link, .footer-brand-link {
              color: #000000 !important;
              -webkit-text-fill-color: #000000 !important;
            }
            .footer-card {
              background-color: #1f1f1f !important;
              border: none !important;
            }
            .footer-link {
              color: #c5c5c5 !important;
            }
            .footer-dot {
              color: #8e8e8e !important;
            }
            .footer-copy {
              color: #8e8e8e !important;
            }
            .help-link {
              color: #ffffff !important;
              text-decoration: underline !important;
            }
          }
        </style>
      </head>
      <body class="email-body" style="margin: 0; padding: 40px 20px; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.6; color: #111111; -webkit-font-smoothing: antialiased;">
        <div style="max-width: 580px; margin: 0 auto;">
          <div style="margin-bottom: 28px;">
            <div class="header-badge" style="display: inline-block; background-color: transparent; border: none; border-radius: 6px; padding: 0; line-height: 1;">
              <a href="${baseUrl}" class="header-brand-link" style="text-decoration: none; color: #000000; display: inline-block;">
                <span class="header-badge-text" style="font-size: 36px; font-weight: 700; color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; letter-spacing: -0.6px; display: inline-block; line-height: 1.1;">CloseAI</span>
              </a>
            </div>
          </div>

          <p style="margin: 0 0 16px 0; font-size: 16px; color: #111111;">Hello,</p>

          <p style="margin: 0 0 20px 0; font-size: 16px; color: #111111;">
            A new ${sanitizedCategory.toLowerCase()} report has been submitted from the bug form.
          </p>

          <div style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6;">
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Category:</strong> ${sanitizedCategory}</p>
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Submitted by:</strong> ${
              userEmail
                ? `<a class="help-link" href="mailto:${escapeHtml(
                    userEmail
                  )}" style="color: #111111; text-decoration: underline;">${escapeHtml(
                    userEmail
                  )}</a>`
                : "Guest User"
            }</p>
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Account type:</strong> ${
              isGuest ? "Unauthenticated" : "Authenticated"
            }</p>
            <p style="margin: 5px 0; color: #111111;"><strong style="font-weight: 600;">Time:</strong> ${timestamp}</p>
          </div>

          <div style="margin: 0 0 24px 0;">
            <p style="margin: 0 0 6px 0; font-size: 16px; color: #111111;"><strong style="font-weight: 600;">Feedback:</strong></p>
            <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #111111; white-space: pre-wrap; word-break: break-word;">${sanitizedDetails}</p>
          </div>

          ${
            userEmail
              ? `<p style="margin: 0 0 8px 0; font-size: 15px; color: #111111;">
                   To follow up with this user, you can directly respond to this email.
                 </p>`
              : `<p style="margin: 0 0 8px 0; font-size: 15px; color: #71717a;">
                   This report was submitted by an unauthenticated user.
                 </p>`
          }

          <p style="margin: 28px 0 0 0; font-size: 16px; color: #111111;">
            Best,<br/>
            <strong style="font-size: 16px; font-weight: 600;">CloseAI</strong>
          </p>

          <div class="footer-card" style="margin-top: 48px; padding: 24px; background-color: #f4f4f5; border-radius: 12px; border: none;">
            <div style="margin-bottom: 16px;">
              <div class="footer-badge" style="display: inline-block; background-color: transparent; border: none; border-radius: 6px; padding: 0; line-height: 1;">
                <a href="${baseUrl}" class="footer-brand-link" style="text-decoration: none; color: #000000; display: inline-block;">
                  <span class="footer-badge-text" style="font-size: 18px; font-weight: 700; color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; letter-spacing: -0.3px; display: inline-block; line-height: 1;">CloseAI</span>
                </a>
              </div>
            </div>

            <div style="margin-bottom: 12px; font-size: 14px; line-height: 1.5;">
              <a href="${baseUrl}/support/terms" class="footer-link" style="color: #71717a; text-decoration: none;"><span style="text-decoration: underline; vertical-align: middle;">Terms of use</span>${FOOTER_ARROW_HTML}</a>
              <span class="footer-dot" style="color: #a1a1aa; padding: 0 6px;">&middot;</span>
              <a href="${baseUrl}/support/privacy" class="footer-link" style="color: #71717a; text-decoration: none;"><span style="text-decoration: underline; vertical-align: middle;">Privacy Policy</span>${FOOTER_ARROW_HTML}</a>
            </div>

            <div style="margin-bottom: 14px; font-size: 14px; line-height: 1.5;">${renderSocialLinks()}
            </div>

            <div class="footer-copy" style="font-size: 13px; color: #a1a1aa; line-height: 1.4;">
              &copy; 2026 CloseAI. All rights reserved.
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  return transporter.sendMail({
    from: `"CloseAI" <${user}>`,
    to: recipient,
    replyTo: userEmail || undefined,
    subject: `New ${category.toLowerCase()} report from ${
      userEmail || "Guest User"
    }`,
    text: `Hello,\n\nA new ${category.toLowerCase()} report has been submitted from the bug form.\n\nCategory: ${category}\nSubmitted by: ${
      userEmail || "Guest User"
    }\nAccount type: ${
      isGuest ? "Unauthenticated" : "Authenticated"
    }\nTime: ${timestamp}\n\nDetails:\n${payload.details.trim()}\n\n${
      userEmail
        ? "To follow up with this user, you can directly respond to this email."
        : "This report was submitted by an unauthenticated user."
    }\n\nBest,\nCloseAI`,
    html,
    attachments: getActiveSocialAttachments(html),
  });
}
