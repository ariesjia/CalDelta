import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const formData = await request.formData();
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return NextResponse.json({ error: "登录信息不完整" }, { status: 400 });
  }

  const result = await sql<{ id: string; email: string; password_hash: string; role: "user" | "admin" }>`
    select id, email, password_hash, role
    from users
    where email = ${parsed.data.email.toLowerCase()} and status = 'active'
    limit 1
  `;
  const user = result.rows[0];

  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return NextResponse.json({ error: "邮箱或密码不正确" }, { status: 401 });
  }

  await setSessionCookie({ id: user.id, email: user.email, role: user.role });
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
