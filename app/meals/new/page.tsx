import { mealTypeLabels } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export default async function NewMealPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-xl">
      <form action="/api/meals" method="post" encType="multipart/form-data" className="card space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">提交饮食</h1>
          <p className="text-muted">照片只用于本次 AI 分析，服务端不会长期保存原图。</p>
        </div>
        <label className="label">
          餐次类型
          <select className="input" name="mealType" required>
            {Object.entries(mealTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          餐食照片
          <input className="input" name="image" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="label">
          备注
          <textarea className="input" name="note" rows={4} placeholder="可补充食物名称、份量、烹饪方式等信息" />
        </label>
        <button className="button bg-blue" type="submit">
          开始分析
        </button>
      </form>
    </div>
  );
}
