import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { mealTypeLabels, type MealType } from "@/lib/db";
import { getProfile, getTodayCalories, getTodayMealItems, getTodayMeals } from "@/lib/meals";

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  const meals = await getTodayMeals(user.id);
  const items = await getTodayMealItems(user.id);
  const targetCalories = profile?.target_calories ?? 2000;
  const totalCalories = await getTodayCalories(user.id);
  const delta = targetCalories - totalCalories;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md-grid-3">
        <div className="card">
          <p className="text-sm text-muted">今日目标</p>
          <p className="text-4xl font-semibold">{targetCalories}</p>
          <p className="text-sm text-muted">千卡</p>
        </div>
        <div className="card">
          <p className="text-sm text-muted">已摄入</p>
          <p className="text-4xl font-semibold">{totalCalories}</p>
          <p className="text-sm text-muted">千卡</p>
        </div>
        <div className="card">
          <p className="text-sm text-muted">{delta >= 0 ? "剩余热量" : "超出热量"}</p>
          <p className="text-4xl font-semibold">{Math.abs(delta)}</p>
          <p className="text-sm text-muted">千卡</p>
        </div>
      </section>

      <section className="card flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">今日饮食记录</h1>
          <p className="text-muted">拍照提交餐食，系统会估算热量并给出下一步建议。</p>
        </div>
        <Link className="button bg-blue" href="/meals/new">
          提交饮食
        </Link>
      </section>

      <section className="space-y-4">
        {meals.length === 0 ? (
          <div className="card">
            <p className="text-muted">今天还没有记录。先提交一餐来建立今日热量差。</p>
          </div>
        ) : (
          meals.map((meal) => {
            const foodItems = items.filter((item) => item.meal_entry_id === meal.id);
            return (
              <article key={meal.id} className="card space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    {mealTypeLabels[meal.meal_type as MealType]} · {meal.total_calories} 千卡
                  </h2>
                  <span className="text-sm text-muted">
                    {new Date(meal.created_at).toLocaleTimeString("zh-CN", {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
                <p>{meal.commentary}</p>
                <p className="text-muted">{meal.target_advice}</p>
                <div className="grid gap-3 md-grid-3">
                  {foodItems.map((item) => (
                    <div key={`${meal.id}-${item.name}`} className="rounded-xl border p-4">
                      <strong>{item.name}</strong>
                      <p className="text-sm text-muted">{item.estimated_portion}</p>
                      <p className="text-sm">{item.calories} 千卡 · {item.confidence}</p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
