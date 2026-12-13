import { NextResponse } from "next/server";

// Older admin clients must never replace the live catalog with demo data.
export function POST() {
  return NextResponse.json({ error: "Restauração de demonstração desativada." }, { status: 410 });
}
