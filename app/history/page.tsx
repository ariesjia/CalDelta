import { requireUser } from "@/lib/auth";
import { getRecentDailySummaries } from "@/lib/meals";

export default async function HistoryPage() {
  const user = await requireUser();
  const summaries = await getRecentDailySummaries(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">历史记录</h1>
        <p className="text-muted">最近 14 天的目标、摄入和热量差。</p>
      </div>
      <section className="space-y-3">
        {summaries.length === 0 ? (
          <div className="card text-muted">还没有历史记录。</div>
        ) : (
          summaries.map((summary) => (
            <article key={summary.summary_date} className="card flex items-center justify-between">
              <div>
                <h2 className="font-semibold">{summary.summary_date}</h2>
                <p className="text-muted">{summary.summary ?? "暂无当日总结"}</p>
              </div>
              <div className="text-sm">
                <p>目标：{summary.target_calories} 千卡</p>
                <p>摄入：{summary.total_calories} 千卡</p>
                <p>差值：{summary.calorie_delta} 千卡</p>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
