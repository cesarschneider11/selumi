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

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { type, id, restore, version, status } = await req.json();
    if (typeof id !== "string" || !id || typeof restore !== "boolean" ||
        !["client","expense","sale","order"].includes(type)) {
      return NextResponse.json({ error: "id e type obrigatórios" }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    if (type === "client") {
      const clients = supabase.from("archived_clients");
      const change = restore ? clients.delete().eq("id", id) : clients.insert({ id });
      const { error } = await change.select("id").single();
      if (error) throw error;
    } else {
      const table = type === "order" ? "orders" : type === "expense" ? "financial_expenses" : "financial_sales";
      let change = supabase.from(table).update({ deleted_at: restore ? null : new Date().toISOString() }).eq("id", id);
      change = restore ? change.not("deleted_at","is",null) : change.is("deleted_at",null);
      if (type === "order") {
        change = status == null ? change.is("status",null) : change.eq("status",status);
      }
      if (type === "sale") {
        change = version == null ? change.is("plan",null) : change.eq("plan->>version",String(version));
      }
      const { error } = await change.select("id").single();
      if (error) throw error;
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Alteração não confirmada. Recarregue o painel e confira o registro." }, { status: 409 });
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
    const { error: archiveError } = await db.from("archived_clients").select("id").limit(1);
    const { error: orderError } = await db.from("orders").select("deleted_at").limit(1);
    const archived = archiveError ? [] : await history("archived_clients","created_at");
    return NextResponse.json({
      archivedClients: archived.map(row => row.id),
      archiveReady: !archiveError && !schemaError,
      orderTrashReady: !orderError,
      trash: {
        orders: orders.filter(row => row.deleted_at).map(fromDbOrder),
        sales: sales.filter(row => row.deleted_at).map(fromDbSale),
        expenses: expenses.filter(row => row.deleted_at).map(fromDbExpense),
      },
      plansReady: !schemaError,
      orders: orders.filter(row => !row.deleted_at).map(fromDbOrder),
      expenses: expenses.filter(row => !row.deleted_at).map(fromDbExpense),
      manualSales: sales.filter(row => !row.deleted_at).map(fromDbSale),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Histórico indisponível" }, { status: 503 });
  }
}
