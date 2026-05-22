import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/meals";

export default async function SettingsPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  return (
    <div className="mx-auto max-w-xl">
      <form action="/api/profile" method="post" className="card space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">目标设置</h1>
          <p className="text-muted">目标热量会用于每次 AI 分析和今日热量差计算。</p>
        </div>
        <label className="label">
          昵称
          <input className="input" name="displayName" defaultValue={profile?.display_name ?? ""} />
        </label>
        <label className="label">
          目标基础代谢
          <input className="input" name="basalMetabolicRate" type="number" defaultValue={profile?.basal_metabolic_rate ?? ""} />
        </label>
        <label className="label">
          每日目标热量
          <input className="input" name="targetCalories" type="number" min={800} max={6000} defaultValue={profile?.target_calories ?? 1800} required />
        </label>
        <div className="grid gap-4 md-grid-2">
          <label className="label">
            身高 cm
            <input className="input" name="heightCm" type="number" defaultValue={profile?.height_cm ?? ""} />
          </label>
          <label className="label">
            体重 kg
            <input className="input" name="weightKg" type="number" step="0.1" defaultValue={profile?.weight_kg ?? ""} />
          </label>
        </div>
        <button className="button bg-blue" type="submit">
          保存目标
        </button>
      </form>
    </div>
  );
}
