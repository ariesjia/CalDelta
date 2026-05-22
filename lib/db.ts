import { sql } from "@vercel/postgres";

export { sql };

export type UserRole = "user" | "admin";
export type MealType = "breakfast" | "lunch" | "afternoon_tea" | "dinner" | "late_night" | "snack";

export const mealTypeLabels: Record<MealType, string> = {
  breakfast: "早餐",
  lunch: "午餐",
  afternoon_tea: "下午茶",
  dinner: "晚餐",
  late_night: "夜宵",
  snack: "加餐"
};

export function todayInLocalDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}
