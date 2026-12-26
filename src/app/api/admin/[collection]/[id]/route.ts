import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminTab } from "@/lib/auth";
import {
  deleteCollectionItem,
  isCollectionKey,
  updateCollectionItem,
} from "@/lib/admin-collections";

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/admin/[collection]/[id]">
) {
  const { collection, id: idStr } = await context.params;
  if (!isCollectionKey(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }
  const auth = await requireAdminTab(collection);
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }
  const id = Number(idStr);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const updated = await updateCollectionItem(collection, id, payload);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidatePath("/", "layout");
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error(`PUT /api/admin/${collection}/${id} error:`, error);
    return NextResponse.json(
      { error: "Failed to update item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/admin/[collection]/[id]">
) {
  const { collection, id: idStr } = await context.params;
  if (!isCollectionKey(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }
  const auth = await requireAdminTab(collection);
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }
  const id = Number(idStr);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
  try {
    const deleted = await deleteCollectionItem(collection, id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`DELETE /api/admin/${collection}/${id} error:`, error);
    return NextResponse.json(
      { error: "Failed to delete item" },
      { status: 500 }
    );
  }
}
