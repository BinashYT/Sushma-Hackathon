import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request) {
  await connection();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const url = new URL(request.url);
  const userId = url.searchParams.get("user_id");
  const side = url.searchParams.get("side");
  if (!userId || !["front", "back"].includes(side)) {
    return NextResponse.json({ error: "Invalid document request" }, { status: 400 });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
    return NextResponse.json({ error: "Invalid document owner" }, { status: 400 });
  }

  const { data: verification } = await supabase
    .from("identity_verifications")
    .select("document_path,document_back_path")
    .eq("user_id", userId)
    .maybeSingle();
  if (!verification) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const path = side === "back" ? verification.document_back_path : verification.document_path;
  if (!path || !path.startsWith(`${userId}/`)) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const { data: blob, error: downloadError } = await supabase.storage
    .from("identity-documents")
    .download(path);
  if (downloadError || !blob) {
    return NextResponse.json({ error: "Document unavailable" }, { status: 404 });
  }

  const body = await blob.arrayBuffer();
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": blob.type || "application/octet-stream",
      "Content-Disposition": "inline",
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      "Pragma": "no-cache",
      "Expires": "0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
