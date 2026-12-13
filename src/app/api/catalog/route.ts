import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { INITIAL_PRODUCTS, INITIAL_SCENTS, INITIAL_CONFIG } from "@/lib/constants";
import {
  fromDbConfig,
  fromDbProduct,
  fromDbScent,
} from "@/lib/db-mappers";

export async function GET() {
  try {
    const supabase = getServiceSupabase();
    const [cfg, prods, scs] = await Promise.all([
      supabase.from("store_config").select("*").eq("id", 1).maybeSingle(),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase.from("scents").select("*"),
    ]);

    const config = cfg.data ? fromDbConfig(cfg.data as any) : INITIAL_CONFIG;
    const products = prods.data && prods.data.length ? (prods.data as any[]).map(fromDbProduct) : INITIAL_PRODUCTS;
    const scents = scs.data && scs.data.length ? (scs.data as any[]).map(fromDbScent) : INITIAL_SCENTS;
    return NextResponse.json({ config, products, scents });
  } catch (e: any) {
    return NextResponse.json(
      { config: INITIAL_CONFIG, products: INITIAL_PRODUCTS, scents: INITIAL_SCENTS, error: e?.message },
      { status: 200 }
    );
  }
}
