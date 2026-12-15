import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { isAdminAuthed } from "@/lib/admin-auth";

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthed())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  try {
    const { id, status } = await req.json();
    if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
    const supabase = getServiceSupabase();
    const { error: schemaError } = await supabase.from("orders").select("deleted_at").limit(1);
    if (schemaError && schemaError.code !== "42703") throw schemaError;
    let update = supabase.from("orders").update({ status }).eq("id", id);
    if (!schemaError) update = update.is("deleted_at", null);
    const { error } = await update.select("id").single();
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar pedido" }, { status: 500 });
  }
}
