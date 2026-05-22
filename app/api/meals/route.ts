import { NextResponse } from "next/server";
import { analyzeMeal, getOpenAIModel, promptVersion } from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { sql, todayInLocalDate } from "@/lib/db";
import { getProfile, getTodayCalories } from "@/lib/meals";
import { mealSchema } from "@/lib/validators";

const maxImageBytes = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const user = await requireUser();
  const formData = await request.formData();
  const image = formData.get("image");

  if (!(image instanceof File)) {
    return NextResponse.json({ error: "请上传餐食照片" }, { status: 400 });
  }

  if (image.size > maxImageBytes) {
    return NextResponse.json({ error: "图片不能超过 5MB" }, { status: 413 });
  }

  const imageMimeType = image.type;
  const imageBase64 = Buffer.from(await image.arrayBuffer()).toString("base64");
  const parsed = mealSchema.safeParse({
    mealType: formData.get("mealType"),
    note: formData.get("note") || "",
    imageBase64,
    imageMimeType
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "餐食信息不完整或图片格式不支持" }, { status: 400 });
  }

  const profile = await getProfile(user.id);
  if (!profile) {
    return NextResponse.json({ error: "请先设置目标热量" }, { status: 400 });
  }

  const today = todayInLocalDate();
  const todayCaloriesBefore = await getTodayCalories(user.id);

  try {
    const result = await analyzeMeal({
      mealType: parsed.data.mealType,
      note: parsed.data.note,
      targetCalories: profile.target_calories,
      todayCaloriesBefore,
      imageBase64: parsed.data.imageBase64,
      imageMimeType: parsed.data.imageMimeType
    });

    const totalAfter = todayCaloriesBefore + result.analysis.totalCalories;
    const calorieDeltaAfter = profile.target_calories - totalAfter;
    const meal = await sql<{ id: string }>`
      insert into meal_entries (
        user_id,
        entry_date,
        meal_type,
        note,
        total_calories,
        commentary,
        target_advice,
        calorie_delta_after,
        model,
        prompt_version
      )
      values (
        ${user.id},
        ${today},
        ${parsed.data.mealType},
        ${parsed.data.note || null},
        ${result.analysis.totalCalories},
        ${result.analysis.commentary},
        ${result.analysis.targetAdvice},
        ${calorieDeltaAfter},
        ${result.model},
        ${promptVersion}
      )
      returning id
    `;

    for (const food of result.analysis.foods) {
      await sql`
        insert into meal_food_items (meal_entry_id, name, estimated_portion, calories, confidence)
        values (${meal.rows[0].id}, ${food.name}, ${food.estimatedPortion}, ${food.calories}, ${food.confidence})
      `;
    }

    await sql`
      insert into daily_summaries (user_id, summary_date, target_calories, total_calories, calorie_delta, summary, updated_at)
      values (
        ${user.id},
        ${today},
        ${profile.target_calories},
        ${totalAfter},
        ${calorieDeltaAfter},
        ${result.analysis.targetAdvice},
        now()
      )
      on conflict (user_id, summary_date) do update set
        target_calories = excluded.target_calories,
        total_calories = excluded.total_calories,
        calorie_delta = excluded.calorie_delta,
        summary = excluded.summary,
        updated_at = now()
    `;

    await sql`
      insert into ai_analysis_logs (
        user_id,
        meal_entry_id,
        model,
        prompt_version,
        status,
        latency_ms,
        input_tokens,
        output_tokens
      )
      values (
        ${user.id},
        ${meal.rows[0].id},
        ${result.model},
        ${promptVersion},
        'success',
        ${result.latencyMs},
        ${result.inputTokens},
        ${result.outputTokens}
      )
    `;

    return NextResponse.redirect(new URL("/", request.url), { status: 303 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 分析失败";
    await sql`
      insert into ai_analysis_logs (user_id, model, prompt_version, status, error_message)
      values (${user.id}, ${getOpenAIModel()}, ${promptVersion}, 'error', ${message})
    `;

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
