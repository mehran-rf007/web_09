// آپلود تصویر سایت در باکت عمومی site-assets (فقط مدیر)
import { NextRequest, NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin";
import { createServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "site-assets";

export async function POST(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی مدیر لازم است" }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const slot = (form.get("slot") as string) || "asset";
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "فایل ارسال نشد" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const safeSlot = slot.replace(/[^a-z0-9-_]/gi, "");
  const path = `${safeSlot}/${Date.now()}.${ext || "png"}`;

  const svc = createServiceSupabase();
  const { error } = await svc.storage
    .from(BUCKET)
    .upload(path, buf, { contentType: file.type || "image/png", upsert: true });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ path });
}
