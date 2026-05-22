import "server-only";

import { sql, todayInLocalDate } from "@/lib/db";

export async function getProfile(userId: string) {
  const result = await sql<{
    display_name: string | null;
    basal_metabolic_rate: number | null;
    target_calories: number;
    height_cm: number | null;
    weight_kg: string | null;
  }>`
    select display_name, basal_metabolic_rate, target_calories, height_cm, weight_kg
    from user_profiles
    where user_id = ${userId}
    limit 1
  `;

  return result.rows[0] ?? null;
}

export async function getTodayCalories(userId: string) {
  const today = todayInLocalDate();
  const result = await sql<{ total: number | null }>`
    select coalesce(sum(total_calories), 0)::int as total
    from meal_entries
    where user_id = ${userId} and entry_date = ${today}
  `;

  return result.rows[0]?.total ?? 0;
}

export async function getTodayMeals(userId: string) {
  const today = todayInLocalDate();
  const result = await sql<{
    id: string;
    meal_type: string;
    note: string | null;
    total_calories: number;
    commentary: string;
    target_advice: string;
    created_at: string;
  }>`
    select id, meal_type, note, total_calories, commentary, target_advice, created_at
    from meal_entries
    where user_id = ${userId} and entry_date = ${today}
    order by created_at desc
  `;

  return result.rows;
}

export async function getTodayMealItems(userId: string) {
  const today = todayInLocalDate();
  const result = await sql<{
    meal_entry_id: string;
    name: string;
    estimated_portion: string;
    calories: number;
    confidence: string;
  }>`
    select meal_food_items.meal_entry_id,
      meal_food_items.name,
      meal_food_items.estimated_portion,
      meal_food_items.calories,
      meal_food_items.confidence
    from meal_food_items
    join meal_entries on meal_entries.id = meal_food_items.meal_entry_id
    where meal_entries.user_id = ${userId} and meal_entries.entry_date = ${today}
    order by meal_food_items.created_at asc
  `;

  return result.rows;
}

export async function getRecentDailySummaries(userId: string) {
  const result = await sql<{
    summary_date: string;
    target_calories: number;
    total_calories: number;
    calorie_delta: number;
    summary: string | null;
  }>`
    select summary_date, target_calories, total_calories, calorie_delta, summary
    from daily_summaries
    where user_id = ${userId}
    order by summary_date desc
    limit 14
  `;

  return result.rows;
}
