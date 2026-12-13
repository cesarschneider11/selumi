import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, COOKIE_NAME } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_SECRET } = process.env;
  if (!ADMIN_USERNAME?.trim() || !ADMIN_PASSWORD?.trim() || !ADMIN_SECRET?.trim()) {
    return NextResponse.json({ error: "Login indisponível. Confira as variáveis do servidor." }, { status: 503 });
  }
  try {
    const { username, password } = await req.json();
    if (typeof username === "string" && username.trim() === ADMIN_USERNAME.trim() && password === ADMIN_PASSWORD) {
      const token = createAdminToken();
      const res = NextResponse.json({ ok: true });
      res.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }
    return NextResponse.json({ ok: false, error: "Credenciais inválidas" }, { status: 401 });
  } catch {
    return NextResponse.json({ ok: false, error: "Requisição inválida" }, { status: 400 });
  }
}
