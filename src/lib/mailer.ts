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
  authToken?: string;
  adminToken?: string;
  session?: {
    token?: string;
  };
  data?: {
    token?: string;
    accessToken?: string;
    access_token?: string;
    jwt?: string;
    sessionToken?: string;
  };
  result?: {
    token?: string;
  };
}

interface CerilasAuth {
  token: string;
  cookieHeader?: string;
}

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

const DEFAULT_CERILAS_MAIL_BASE_URL = "https://cerilas.com";

function normalizeBaseUrl(raw: string): string {
  let cleaned = cleanEnvValue(raw).replace(/\/+$/, "");
  if (!cleaned) return DEFAULT_CERILAS_MAIL_BASE_URL;

  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  cleaned = cleaned
    .replace(/\/api\/mail\/send\/?$/i, "")
    .replace(/\/api\/auth\/login\/?$/i, "")
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");

  try {
    const parsed = new URL(cleaned);
    if (parsed.hostname.toLowerCase() === "mail.cerilas.com") {
      parsed.hostname = "cerilas.com";
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, "");
  } catch {
    return DEFAULT_CERILAS_MAIL_BASE_URL;
  }
}

function formatFetchError(step: string, url: string, err: unknown): Error {
  const baseMsg = err instanceof Error ? err.message : String(err);
  const cause = (
    err as { cause?: { code?: string; message?: string; hostname?: string } } | null
  )?.cause;
  const causeParts = [cause?.code, cause?.hostname, cause?.message].filter(Boolean);
  const causeDetail = causeParts.length > 0 ? causeParts.join(" · ") : "";
  return new Error(
    `Cerilas ${step} network error (${url}): ${baseMsg}${causeDetail ? ` [${causeDetail}]` : ""}`
  );
}

function getMailConfig() {
  const baseUrl = normalizeBaseUrl(
    process.env.CERILAS_MAIL_BASE_URL || process.env.CERILAS_MAIL_URL || ""
  );

  const email = cleanEnvValue(process.env.CERILAS_MAIL_EMAIL);
  const password = cleanEnvValue(process.env.CERILAS_MAIL_PASSWORD);
  const rawSenderId = Number(cleanEnvValue(process.env.CERILAS_MAIL_SENDER_ID) || "1");
  const senderId = Number.isFinite(rawSenderId) && rawSenderId > 0 ? rawSenderId : 1;
  const hasAuth = Boolean(email && password);

  return {
    baseUrl,
    email,
    password,
    senderId,
    hasAuth,
  };
}

export function getCerilasMailStatus() {
  const cfg = getMailConfig();
  return {
    configured: Boolean(cfg.baseUrl && cfg.hasAuth),
    hasBaseUrl: Boolean(cfg.baseUrl),
    hasAuth: cfg.hasAuth,
    senderId: cfg.senderId,
    baseUrl: cfg.baseUrl,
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

async function loginCerilas(cfg: ReturnType<typeof getMailConfig>): Promise<CerilasAuth> {
  if (!cfg.baseUrl || !cfg.hasAuth) {
    throw new Error("Cerilas Mail API credentials are not configured.");
  }

  const loginUrl = `${cfg.baseUrl}/api/auth/login`;
  let res: Response;
  try {
    res = await fetch(loginUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "Origemus-Mailer/1.0",
      },
      body: JSON.stringify({ email: cfg.email, password: cfg.password }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    throw formatFetchError("login", loginUrl, err);
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Cerilas login failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json().catch(() => ({}))) as LoginResponseShape;
  const headerToken =
    res.headers.get("authorization") || res.headers.get("x-auth-token") || "";
  const token = (
    data.token ||
    data.accessToken ||
    data.access_token ||
    data.jwt ||
    data.sessionToken ||
    data.authToken ||
    data.adminToken ||
    data.session?.token ||
    data.data?.token ||
    data.data?.accessToken ||
    data.data?.access_token ||
    data.data?.jwt ||
    data.data?.sessionToken ||
    data.result?.token ||
    headerToken
  )
    .replace(/^bearer\s+/i, "")
    .trim();

  const cookieHeader = extractCookieHeader(res.headers);

  if (!token && !cookieHeader) {
    throw new Error("Cerilas login response did not include an auth token or session cookie.");
  }

  return { token, cookieHeader };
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
        "Cerilas Mail API env variables (CERILAS_MAIL_BASE_URL, CERILAS_MAIL_EMAIL, CERILAS_MAIL_PASSWORD) are not set.",
    };
  }

  const auth = await loginCerilas(cfg);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "User-Agent": "Origemus-Mailer/1.0",
  };
  if (auth.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }
  if (auth.cookieHeader) {
    headers.Cookie = auth.cookieHeader;
  }

  const sendUrl = `${cfg.baseUrl}/api/mail/send`;
  let res: Response;
  try {
    res = await fetch(sendUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        senderId: cfg.senderId,
        to,
        ...(cc && cc.length > 0 ? { cc } : {}),
        subject,
        html,
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    throw formatFetchError("send", sendUrl, err);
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

export async function sendAdminCredentialsEmail({
  to,
  fullName,
  username,
  password,
  loginUrl,
  permissionLabels,
  isReset = false,
}: {
  to: string;
  fullName: string;
  username: string;
  password: string;
  loginUrl: string;
  permissionLabels: string[];
  isReset?: boolean;
}): Promise<MailSendResult> {
  const safeName = escapeHtml(fullName || username);
  const safeUser = escapeHtml(username);
  const safeEmail = escapeHtml(to);
  const safePass = escapeHtml(password);
  const safeUrl = escapeHtml(loginUrl);
  const safePerms =
    permissionLabels.length > 0
      ? permissionLabels.map((p) => `<li style="margin:3px 0;">${escapeHtml(p)}</li>`).join("")
      : "<li>Genel Panel Erişimi</li>";

  const subject = isReset
    ? "[Origemus Admin] Şifreniz Sıfırlandı"
    : "[Origemus Admin] Yönetim Paneli Hesabınız Oluşturuldu";

  const heading = isReset
    ? "Origemus Admin Şifre Sıfırlama"
    : "Origemus Yönetim Paneli Daveti";

  const intro = isReset
    ? "Yönetim paneli giriş şifreniz süper yönetici tarafından sıfırlandı. Aşağıdaki bilgilerle giriş yapabilirsiniz:"
    : "Origemus yönetim paneli için hesabınız oluşturuldu. Aşağıdaki bilgilerle yalnızca yetkili olduğunuz sayfalara erişebilirsiniz:";

  const html = `
    <div style="font-family:Inter,Roboto,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;background:#ffffff;">
      <div style="background:#0a1a2f;color:#ffffff;padding:18px 22px;">
        <div style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#2dd4bf;font-weight:700;">ORIGEMUS ADMIN CONSOLE</div>
        <h2 style="margin:6px 0 0;font-size:18px;font-weight:700;">${heading}</h2>
      </div>
      <div style="padding:20px 22px;color:#0a1a2f;">
        <p style="margin:0 0 12px;font-size:14px;">Merhaba <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:#334155;">${intro}</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
          <tr>
            <td style="padding:9px 12px;color:#64748b;width:150px;"><strong>Giriş Adresi:</strong></td>
            <td style="padding:9px 12px;"><a href="${safeUrl}" style="color:#0d7a78;font-weight:600;">${safeUrl}</a></td>
          </tr>
          <tr>
            <td style="padding:9px 12px;color:#64748b;"><strong>Kullanıcı Adı / E-posta:</strong></td>
            <td style="padding:9px 12px;"><code>${safeUser}</code> veya <code>${safeEmail}</code></td>
          </tr>
          <tr>
            <td style="padding:9px 12px;color:#64748b;"><strong>Geçici Şifreniz:</strong></td>
            <td style="padding:9px 12px;"><code style="font-size:15px;font-weight:700;background:#e2e8f0;padding:3px 8px;border-radius:4px;">${safePass}</code></td>
          </tr>
        </table>
        <div style="margin-bottom:16px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:6px;">Yetkili Olduğunuz Bölümler</div>
          <ul style="margin:0;padding-left:18px;font-size:13.5px;color:#1e293b;">${safePerms}</ul>
        </div>
        <p style="margin:0;font-size:12.5px;color:#64748b;">
          Güvenliğiniz için giriş yaptıktan sonra <strong>Güvenlik</strong> sekmesi açıksa şifrenizi güncelleyebilirsiniz.
        </p>
      </div>
    </div>
  `.trim();

  return sendCerilasMail({
    to,
    subject,
    html,
  });
}

export async function sendMemberPasswordResetEmail({
  to,
  fullName,
  resetUrl,
}: {
  to: string;
  fullName: string;
  resetUrl: string;
}): Promise<MailSendResult> {
  const safeName = escapeHtml(fullName || to);
  const safeUrl = escapeHtml(resetUrl);

  const html = `
    <div style="font-family:Inter,Roboto,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;background:#ffffff;">
      <div style="background:#0a1a2f;color:#ffffff;padding:18px 22px;">
        <div style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#2dd4bf;font-weight:700;">ORIGEMUS DECISION LAB</div>
        <h2 style="margin:6px 0 0;font-size:18px;font-weight:700;">Şifre Sıfırlama Bağlantısı</h2>
      </div>
      <div style="padding:20px 22px;color:#0a1a2f;">
        <p style="margin:0 0 12px;font-size:14px;">Merhaba <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:#334155;">
          Origemus hesabınız için şifre sıfırlama talebi aldık. Yeni şifrenizi belirlemek için aşağıdaki bağlantıya tıklayabilirsiniz (bağlantı 1 saat geçerlidir):
        </p>
        <p style="margin:0 0 18px;">
          <a href="${safeUrl}" style="display:inline-block;background:#0d7a78;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:10px 18px;border-radius:6px;">
            Şifremi Sıfırla
          </a>
        </p>
        <p style="margin:0 0 8px;font-size:12px;color:#64748b;word-break:break-all;">
          Buton çalışmazsa bu adresi tarayıcınıza yapıştırın: <br/>
          <a href="${safeUrl}" style="color:#0d7a78;">${safeUrl}</a>
        </p>
        <p style="margin:12px 0 0;font-size:12px;color:#64748b;">
          Bu talebi siz oluşturmadıysanız bu e-postayı görmezden gelebilirsiniz.
        </p>
      </div>
    </div>
  `.trim();

  return sendCerilasMail({
    to,
    subject: "[Origemus] Şifre Sıfırlama Talebi",
    html,
  });
}
