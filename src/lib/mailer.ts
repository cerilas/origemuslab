export interface ContactMailPayload {
  id?: number;
  name: string;
  email: string;
  organization?: string;
  topic?: string;
  message: string;
  recipientList: string;
}

export interface MailSendResult {
  sent: boolean;
  skipped?: boolean;
  reason?: string;
  recipients?: string[];
}

interface LoginResponseShape {
  token?: string;
  accessToken?: string;
  access_token?: string;
  jwt?: string;
  sessionToken?: string;
  data?: {
    token?: string;
    accessToken?: string;
    access_token?: string;
    jwt?: string;
    sessionToken?: string;
  };
}

interface CerilasAuth {
  token: string;
  cookieHeader?: string;
}

let cachedAuth: CerilasAuth | null = null;

function cleanEnvValue(raw: string | undefined): string {
  const trimmed = (raw || "").trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getMailConfig() {
  const baseUrl = cleanEnvValue(
    process.env.CERILAS_MAIL_BASE_URL || process.env.CERILAS_MAIL_URL
  ).replace(/\/+$/, "");

  const staticToken = cleanEnvValue(process.env.CERILAS_MAIL_TOKEN)
    .replace(/^bearer\s+/i, "")
    .trim();
  const email = cleanEnvValue(process.env.CERILAS_MAIL_EMAIL);
  const password = cleanEnvValue(process.env.CERILAS_MAIL_PASSWORD);
  const rawSenderId = Number(cleanEnvValue(process.env.CERILAS_MAIL_SENDER_ID) || "1");
  const senderId = Number.isFinite(rawSenderId) && rawSenderId > 0 ? rawSenderId : 1;
  const hasLogin = Boolean(email && password);

  return {
    baseUrl,
    staticToken,
    email,
    password,
    senderId,
    hasLogin,
    hasAuth: Boolean(staticToken || hasLogin),
  };
}

export function getCerilasMailStatus() {
  const cfg = getMailConfig();
  return {
    configured: Boolean(cfg.baseUrl && cfg.hasAuth),
    hasBaseUrl: Boolean(cfg.baseUrl),
    hasAuth: cfg.hasAuth,
    senderId: cfg.senderId,
  };
}

export function parseRecipients(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,;\s]+/)) {
    const clean = part.trim();
    if (!clean) continue;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractCookieHeader(headers: Headers): string | undefined {
  const getSetCookie = (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const rawCookies =
    typeof getSetCookie === "function"
      ? getSetCookie.call(headers)
      : headers.get("set-cookie")
        ? [headers.get("set-cookie") as string]
        : [];

  const pairs = rawCookies
    .map((entry) => entry.split(";")[0]?.trim())
    .filter((pair): pair is string => Boolean(pair && pair.includes("=")));

  return pairs.length > 0 ? pairs.join("; ") : undefined;
}

async function acquireAuth(forceLogin = false): Promise<CerilasAuth> {
  const cfg = getMailConfig();
  if (!forceLogin && cfg.staticToken) {
    return { token: cfg.staticToken };
  }
  if (!forceLogin && cachedAuth) {
    return cachedAuth;
  }

  if (!cfg.baseUrl || !cfg.hasLogin) {
    throw new Error("Cerilas Mail API credentials are not configured.");
  }

  const res = await fetch(`${cfg.baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: cfg.email, password: cfg.password }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Cerilas login failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json().catch(() => ({}))) as LoginResponseShape;
  const token = (
    data.token ||
    data.accessToken ||
    data.access_token ||
    data.jwt ||
    data.sessionToken ||
    data.data?.token ||
    data.data?.accessToken ||
    data.data?.access_token ||
    data.data?.jwt ||
    data.data?.sessionToken ||
    ""
  )
    .replace(/^bearer\s+/i, "")
    .trim();

  const cookieHeader = extractCookieHeader(res.headers);

  if (!token && !cookieHeader) {
    throw new Error("Cerilas login response did not include an auth token or session cookie.");
  }

  cachedAuth = { token, cookieHeader };
  return cachedAuth;
}

export async function sendCerilasMail({
  to,
  cc,
  subject,
  html,
}: {
  to: string;
  cc?: string[];
  subject: string;
  html: string;
}): Promise<MailSendResult> {
  const cfg = getMailConfig();
  if (!cfg.baseUrl || !cfg.hasAuth) {
    return {
      sent: false,
      skipped: true,
      reason:
        "Cerilas Mail API env variables (CERILAS_MAIL_BASE_URL and token or login) are not set.",
    };
  }

  const attemptSend = async (auth: CerilasAuth) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (auth.token) {
      headers.Authorization = `Bearer ${auth.token}`;
    }
    if (auth.cookieHeader) {
      headers.Cookie = auth.cookieHeader;
    }

    return fetch(`${cfg.baseUrl}/api/mail/send`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        senderId: cfg.senderId,
        to,
        ...(cc && cc.length > 0 ? { cc } : {}),
        subject,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });
  };

  let auth = await acquireAuth(false);
  let res = await attemptSend(auth);

  if (res.status === 401 || res.status === 403) {
    cachedAuth = null;
    if (cfg.hasLogin) {
      auth = await acquireAuth(true);
      res = await attemptSend(auth);
    }
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Cerilas mail send failed (${res.status}): ${errText.slice(0, 250)}`);
  }

  return {
    sent: true,
    recipients: [to, ...(cc || [])],
  };
}

export async function sendContactNotificationEmail(
  payload: ContactMailPayload
): Promise<MailSendResult> {
  const recipients = parseRecipients(payload.recipientList);
  if (recipients.length === 0) {
    return {
      sent: false,
      skipped: true,
      reason: "No valid notification recipient email is configured.",
    };
  }

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeOrg = payload.organization ? escapeHtml(payload.organization) : "—";
  const safeTopic = payload.topic ? escapeHtml(payload.topic) : "Genel İletişim / General Inquiry";
  const safeMessage = escapeHtml(payload.message).replace(/\r?\n/g, "<br/>");
  const subjectTopic = (payload.topic || "Yeni İletişim Mesajı").slice(0, 80);

  const html = `
    <div style="font-family:Roboto,Arial,sans-serif;max-width:620px;margin:0 auto;color:#0a1a2f;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
      <div style="background:#0a1a2f;color:#f8fafc;padding:18px 22px;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#47c1bf;font-weight:700;">ORIGEMUS · CONTACT FORM</div>
        <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;">Yeni İletişim Talebi${payload.id ? ` (#${payload.id})` : ""}</h1>
      </div>
      <div style="padding:20px 22px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
          <tr>
            <td style="padding:7px 0;color:#64748b;width:130px;vertical-align:top;"><strong>Ad Soyad:</strong></td>
            <td style="padding:7px 0;color:#0a1a2f;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#64748b;vertical-align:top;"><strong>E-posta:</strong></td>
            <td style="padding:7px 0;"><a href="mailto:${safeEmail}" style="color:#0d7a78;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#64748b;vertical-align:top;"><strong>Kurum:</strong></td>
            <td style="padding:7px 0;color:#0a1a2f;">${safeOrg}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;color:#64748b;vertical-align:top;"><strong>Konu:</strong></td>
            <td style="padding:7px 0;color:#0a1a2f;">${safeTopic}</td>
          </tr>
        </table>
        <div style="background:#f7f8fa;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;font-size:14px;line-height:1.6;color:#1e293b;">
          ${safeMessage}
        </div>
        <p style="margin:16px 0 0;font-size:12px;color:#64748b;">
          Bu bildirim Origemus iletişim formu üzerinden otomatik olarak gönderilmiştir. Admin panelindeki <strong>Gelen Mesajlar</strong> sekmesinden de tüm kayıtları yönetebilirsiniz.
        </p>
      </div>
    </div>
  `.trim();

  return sendCerilasMail({
    to: recipients[0],
    cc: recipients.slice(1),
    subject: `[Origemus] ${subjectTopic} — ${payload.name.slice(0, 60)}`,
    html,
  });
}
