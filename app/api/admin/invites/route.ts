import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

const createInviteSchema = z.object({
  code: z.string().trim().max(64).optional().or(z.literal("")),
  maxUses: z.coerce.number().int().min(1).max(100),
  note: z.string().trim().max(200).optional().or(z.literal(""))
});

export async function POST(request: Request) {
  await requireAdmin();
  const formData = await request.formData();
  const parsed = createInviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return NextResponse.json({ error: "邀请码参数不正确" }, { status: 400 });
  }

  const code = parsed.data.code || randomBytes(5).toString("base64url").toUpperCase();

  await sql`
    insert into invite_codes (code, max_uses, note)
    values (${code}, ${parsed.data.maxUses}, ${parsed.data.note || null})
  `;

  return NextResponse.redirect(new URL("/admin", request.url), { status: 303 });
}
