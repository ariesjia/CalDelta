import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET() {
  await requireAdmin();

  const result = await sql`
    select users.id, users.email, users.role, users.status, users.created_at, user_profiles.target_calories
    from users
    left join user_profiles on user_profiles.user_id = users.id
    order by users.created_at desc
    limit 100
  `;

  return NextResponse.json({ users: result.rows });
}
