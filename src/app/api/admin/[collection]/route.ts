import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import {
  createCollectionItem,
  isCollectionKey,
  listCollection,
} from "@/lib/admin-collections";

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/admin/[collection]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { collection } = await context.params;
  if (!isCollectionKey(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }
  try {
    const items = await listCollection(collection);
    return NextResponse.json({ items });
  } catch (error) {
    console.error(`GET /api/admin/${collection} error:`, error);
    return NextResponse.json(
      { error: "Failed to fetch collection" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/admin/[collection]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { collection } = await context.params;
  if (!isCollectionKey(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const created = await createCollectionItem(collection, payload);
    revalidatePath("/", "layout");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error(`POST /api/admin/${collection} error:`, error);
    return NextResponse.json(
      { error: "Failed to create item" },
      { status: 500 }
    );
  }
}
