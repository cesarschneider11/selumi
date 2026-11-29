import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { toDbExpense, toDbSale } from "@/lib/db-mappers";
import { isAdminAuthed } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    if (body.type === "expense") {
      const dbExp = toDbExpense(body.data);
      const { error } = await supabase.from("financial_expenses").upsert(dbExp);
      if (error) {
        // Se a tabela ainda não foi criada no Supabase, loga o aviso
        console.warn("Aviso ao salvar despesa no Supabase:", error.message);
        return NextResponse.json({ ok: false, warning: error.message, savedLocally: true });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.type === "sale") {
      const dbSale = toDbSale(body.data);
      const { error } = await supabase.from("financial_sales").upsert(dbSale);
      if (error) {
        console.warn("Aviso ao salvar venda no Supabase:", error.message);
        return NextResponse.json({ ok: false, warning: error.message, savedLocally: true });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Erro no servidor" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!id || !type) {
      return NextResponse.json({ error: "id e type obrigatórios" }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    const table = type === "expense" ? "financial_expenses" : "financial_sales";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      console.warn(`Aviso ao excluir do Supabase (${table}):`, error.message);
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Erro ao excluir" }, { status: 500 });
  }
}
