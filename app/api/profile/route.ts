import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { profileSchema } from "@/lib/validators";

function nullableNumber(value: number | "") {
  return value === "" ? null : value;
}

export async function POST(request: Request) {
  const user = await requireUser();
  const formData = await request.formData();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return NextResponse.json({ error: "目标信息不完整或格式不正确" }, { status: 400 });
  }

  await sql`
    insert into user_profiles (
      user_id,
      display_name,
      basal_metabolic_rate,
      target_calories,
      height_cm,
      weight_kg,
      updated_at
    )
    values (
      ${user.id},
      ${parsed.data.displayName || null},
      ${nullableNumber(parsed.data.basalMetabolicRate ?? "")},
      ${parsed.data.targetCalories},
      ${nullableNumber(parsed.data.heightCm ?? "")},
      ${nullableNumber(parsed.data.weightKg ?? "")},
      now()
    )
    on conflict (user_id) do update set
      display_name = excluded.display_name,
      basal_metabolic_rate = excluded.basal_metabolic_rate,
      target_calories = excluded.target_calories,
      height_cm = excluded.height_cm,
      weight_kg = excluded.weight_kg,
      updated_at = now()
  `;

  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
