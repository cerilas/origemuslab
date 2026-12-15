import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";
import { getCerilasMailStatus, sendContactNotificationEmail } from "@/lib/mailer";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getCerilasMailStatus());
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      recipient?: string;
    };
    const settings = await getSiteSettings();
    const recipientList = (
      body.recipient ||
      settings.global.notification_email ||
      settings.global.contact_email ||
      ""
    ).trim();

    const result = await sendContactNotificationEmail({
      name: "Origemus Admin Test",
      email: settings.global.contact_email || "noreply@origemus.com",
      organization: "Origemus Decision Lab",
      topic: "Cerilas Mail API Test Bildirimi",
      message:
        "Bu test e-postası, iletişim formu bildirim ayarlarının ve Cerilas Mail API bağlantısının doğru çalıştığını doğrulamak için admin panelinden gönderilmiştir.",
      recipientList,
    });

    if (!result.sent) {
      return NextResponse.json(
        {
          ok: false,
          error: result.reason || "Mail could not be sent.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      recipients: result.recipients,
    });
  } catch (error) {
    console.error("POST /api/contact/test-mail error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Test mail failed",
      },
      { status: 500 }
    );
  }
}
