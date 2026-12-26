import { NextResponse } from "next/server";
import { getAdminUserFromSession } from "@/lib/auth";

export async function GET() {
  const user = await getAdminUserFromSession();
  if (!user) {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({
    authenticated: true,
    user,
    username: user.username,
  });
}
