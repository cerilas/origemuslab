import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { getContactMessages, getSiteSettings } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";
import { sendContactNotificationEmail } from "@/lib/mailer";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const messages = await getContactMessages();
    return NextResponse.json({ items: messages });
  } catch (error) {
    console.error("GET /api/contact error:", error);
    return NextResponse.json(
      { error: "Failed to load messages" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDbReady();
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      organization?: string;
      topic?: string;
      message?: string;
      website?: string; // honeypot
    };

    if (body.website) {
      // Honeypot triggered - silently succeed
      return NextResponse.json({ ok: true });
    }

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const organization = (body.organization || "").trim();
    const topic = (body.topic || "").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const { rows } = await query<{ id: number }>(
      `INSERT INTO contact_messages (name, email, organization, topic, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        name.slice(0, 150),
        email.slice(0, 200),
        organization.slice(0, 200),
        topic.slice(0, 200),
        message.slice(0, 5000),
      ]
    );

    const messageId = rows[0]?.id;

    let mailSent = false;
    let mailReason: string | undefined;
    try {
      const settings = await getSiteSettings();
      const recipientList = (
        settings.global.notification_email ||
        settings.global.contact_email ||
        ""
      ).trim();

      const mailRes = await sendContactNotificationEmail({
        id: messageId,
        name: name.slice(0, 150),
        email: email.slice(0, 200),
        organization: organization.slice(0, 200),
        topic: topic.slice(0, 200),
        message: message.slice(0, 5000),
        recipientList,
      });
      mailSent = mailRes.sent;
      if (!mailRes.sent && mailRes.reason) {
        mailReason = mailRes.reason;
      }
    } catch (mailError) {
      mailReason =
        mailError instanceof Error ? mailError.message : "Mail delivery error";
      console.error("POST /api/contact auto-mail error:", mailError);
    }

    return NextResponse.json(
      { ok: true, id: messageId, mailSent, mailReason },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { error: "Failed to submit inquiry" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureDbReady();
    const body = (await request.json()) as { id?: number; status?: string };
    const id = Number(body.id);
    const status = (body.status || "").trim();
    if (!Number.isInteger(id) || !["new", "read", "archived"].includes(status)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    await query("UPDATE contact_messages SET status = $1 WHERE id = $2", [
      status,
      id,
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/contact error:", error);
    return NextResponse.json(
      { error: "Failed to update message" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureDbReady();
    const idParam = request.nextUrl.searchParams.get("id");
    const id = Number(idParam);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    await query("DELETE FROM contact_messages WHERE id = $1", [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/contact error:", error);
    return NextResponse.json(
      { error: "Failed to delete message" },
      { status: 500 }
    );
  }
}
