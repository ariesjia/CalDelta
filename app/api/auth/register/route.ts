import { NextResponse } from "next/server";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { sql } from "@/lib/db";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const formData = await request.formData();
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return NextResponse.json({ error: "注册信息不完整或格式不正确" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await sql`select id from users where email = ${email} limit 1`;
  if (existing.rowCount) {
    return NextResponse.json({ error: "该邮箱已注册" }, { status: 409 });
  }

  const invite = await sql<{ id: string }>`
    update invite_codes
    set used_count = used_count + 1
    where code = ${parsed.data.inviteCode}
      and status = 'active'
      and used_count < max_uses
      and (expires_at is null or expires_at > now())
    returning id
  `;

  if (!invite.rowCount) {
    return NextResponse.json({ error: "邀请码无效、已过期或已用完" }, { status: 403 });
  }

  const user = await sql<{ id: string; email: string; role: "user" | "admin" }>`
    insert into users (email, password_hash, invite_code_id)
    values (${email}, ${hashPassword(parsed.data.password)}, ${invite.rows[0].id})
    returning id, email, role
  `;

  await sql`
    insert into user_profiles (user_id, target_calories)
    values (${user.rows[0].id}, ${parsed.data.targetCalories})
  `;

  await setSessionCookie(user.rows[0]);
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
