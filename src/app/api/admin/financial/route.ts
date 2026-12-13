import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { fromDbExpense, fromDbOrder, fromDbSale, toDbExpense, toDbSale } from "@/lib/db-mappers";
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
      const table = supabase.from("financial_expenses");
      const { error } = await (body.create ? table.insert(dbExp) : table.update(dbExp).eq("id", dbExp.id)).select("id").single();
      if (error) {
        throw error;
      }
      return NextResponse.json({ ok: true });
    }

    if (body.type === "sale") {
      const dbSale = toDbSale(body.data);
      const table = supabase.from("financial_sales");
      const plan = dbSale.plan;
      if (plan && (!plan.items.length || !plan.payments.length ||
        plan.items.some(i => !Number.isSafeInteger(i.quantity) || i.quantity < 1 || !(i.unitPrice > 0) ||
          Math.round(i.totalAmount * 100) !== Math.round(i.unitPrice * 100) * i.quantity) ||
        plan.payments.some(p => !Number.isSafeInteger(p.cents) || p.cents < 1 || !p.due) ||
        plan.items.reduce((n,i) => n + Math.round(i.totalAmount * 100), 0) !== Math.round(Number(dbSale.total_amount) * 100) ||
        plan.payments.reduce((n,p) => n + p.cents, 0) !== Math.round(Number(dbSale.total_amount) * 100))) {
        return NextResponse.json({ error: "Valores inválidos" }, { status: 400 });
      }
      const operation = body.create ? table.insert(dbSale) : plan
        ? table.update({ plan }).eq("id", dbSale.id).eq("plan->>version", String(plan.version - 1))
        : table.update(dbSale).eq("id", dbSale.id);
      const { error } = await operation.select("id").single();
      if (error) {
        throw error;
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Erro no servidor" }, { status: 500 });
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

    if (!id || (type !== "expense" && type !== "sale")) {
      return NextResponse.json({ error: "id e type obrigatórios" }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    const table = type === "expense" ? "financial_expenses" : "financial_sales";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      throw error;
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir" }, { status: 500 });
  }
}

export async function GET() {
  if (!(await isAdminAuthed())) return NextResponse.json({}, { status: 401 });
  try {
    const db = getServiceSupabase();
    async function history(table: string, date: string) {
      const rows = [];
      let total: number | null = null;
      do {
        const { data, error, count } = await db.from(table)
          .select("*", { count: "exact" }).order(date, { ascending: false }).order("id")
          .range(rows.length, rows.length + 499);
        if (error || count === null || !data || (total !== null && total !== count)) throw new Error();
        total = count;
        if (!data.length && rows.length < total) throw new Error();
        rows.push(...data);
      } while (rows.length < total);
      if (new Set(rows.map(row => row.id)).size !== total) throw new Error();
      return rows;
    }
    const [orders, expenses, sales] = await Promise.all([
      history("orders", "created_at"), history("financial_expenses", "date"),
      history("financial_sales", "date"),
    ]);
    const { error: schemaError } = await db.from("financial_sales").select("plan").limit(1);
    return NextResponse.json({
      plansReady: !schemaError,
      orders: orders.map(fromDbOrder), expenses: expenses.map(fromDbExpense),
      manualSales: sales.map(fromDbSale),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Histórico indisponível" }, { status: 503 });
  }
}
