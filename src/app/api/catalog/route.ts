import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { INITIAL_PRODUCTS, INITIAL_SCENTS, INITIAL_CONFIG } from "@/lib/constants";
import {
  fromDbConfig,
  fromDbProduct,
  fromDbScent,
  fromDbOrder,
  fromDbExpense,
  fromDbSale,
} from "@/lib/db-mappers";

export async function GET() {
  try {
    const supabase = getServiceSupabase();
    const [cfg, prods, scs, ords, exps, sales] = await Promise.all([
      supabase.from("store_config").select("*").eq("id", 1).maybeSingle(),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase.from("scents").select("*"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("financial_expenses").select("*").order("date", { ascending: false }),
      supabase.from("financial_sales").select("*").order("date", { ascending: false }),
    ]);

    const config = cfg.data ? fromDbConfig(cfg.data as any) : INITIAL_CONFIG;
    const products = prods.data && prods.data.length ? (prods.data as any[]).map(fromDbProduct) : INITIAL_PRODUCTS;
    const scents = scs.data && scs.data.length ? (scs.data as any[]).map(fromDbScent) : INITIAL_SCENTS;
    const orders = ords.data ? (ords.data as any[]).map(fromDbOrder) : [];
    const expenses = exps.data && Array.isArray(exps.data) && exps.data.length > 0 ? (exps.data as any[]).map(fromDbExpense) : null;
    const manualSales = sales.data && Array.isArray(sales.data) && sales.data.length > 0 ? (sales.data as any[]).map(fromDbSale) : null;

    return NextResponse.json({ config, products, scents, orders, expenses, manualSales });
  } catch (e: any) {
    return NextResponse.json(
      { config: INITIAL_CONFIG, products: INITIAL_PRODUCTS, scents: INITIAL_SCENTS, orders: [], error: e?.message },
      { status: 200 }
    );
  }
}
