import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function AdminPage() {
  await requireAdmin();

  const [users, invites, logs, recentInvites, recentLogs] = await Promise.all([
    sql<{ total: number }>`select count(*)::int as total from users`,
    sql<{ total: number }>`select count(*)::int as total from invite_codes where status = 'active'`,
    sql<{ total: number }>`select count(*)::int as total from ai_analysis_logs where created_at > now() - interval '24 hours'`,
    sql<{
      code: string;
      max_uses: number;
      used_count: number;
      status: string;
      note: string | null;
      created_at: string;
    }>`
      select code, max_uses, used_count, status, note, created_at
      from invite_codes
      order by created_at desc
      limit 8
    `,
    sql<{
      model: string;
      status: string;
      latency_ms: number | null;
      error_message: string | null;
      created_at: string;
    }>`
      select model, status, latency_ms, error_message, created_at
      from ai_analysis_logs
      order by created_at desc
      limit 8
    `
  ]);

  const recentUsers = await sql<{
    email: string;
    role: string;
    status: string;
    created_at: string;
    target_calories: number | null;
  }>`
    select users.email, users.role, users.status, users.created_at, user_profiles.target_calories
    from users
    left join user_profiles on user_profiles.user_id = users.id
    order by users.created_at desc
    limit 10
  `;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">管理端</h1>
        <p className="text-muted">管理邀请码、用户和 AI 调用情况。</p>
      </div>

      <section className="grid gap-4 md-grid-3">
        <div className="card">
          <p className="text-muted">用户数</p>
          <p className="text-4xl font-semibold">{users.rows[0].total}</p>
        </div>
        <div className="card">
          <p className="text-muted">可用邀请码</p>
          <p className="text-4xl font-semibold">{invites.rows[0].total}</p>
        </div>
        <div className="card">
          <p className="text-muted">24h AI 调用</p>
          <p className="text-4xl font-semibold">{logs.rows[0].total}</p>
        </div>
      </section>

      <section className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">邀请码管理</h2>
          <span className="text-sm text-muted">模型：{process.env.OPENAI_MODEL || "gpt-4.1-mini"}</span>
        </div>
        <form action="/api/admin/invites" method="post" className="grid gap-4 md-grid-3">
          <label className="label">
            邀请码
            <input className="input" name="code" placeholder="留空自动生成" />
          </label>
          <label className="label">
            可用次数
            <input className="input" name="maxUses" type="number" min={1} defaultValue={1} required />
          </label>
          <label className="label">
            备注
            <input className="input" name="note" />
          </label>
          <button className="button bg-blue" type="submit">
            创建
          </button>
        </form>
        <div className="space-y-3">
          {recentInvites.rows.map((invite) => (
            <div key={invite.code} className="flex items-center justify-between rounded-xl border p-4">
              <div>
                <strong>{invite.code}</strong>
                <p className="text-sm text-muted">{invite.note || "无备注"}</p>
              </div>
              <span className="text-sm text-muted">
                {invite.status} · {invite.used_count}/{invite.max_uses}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">最近用户</h2>
        {recentUsers.rows.map((user) => (
          <div key={user.email} className="flex items-center justify-between rounded-xl border p-4">
            <div>
              <strong>{user.email}</strong>
              <p className="text-sm text-muted">
                {user.role} · {user.status} · 目标 {user.target_calories ?? "-"} 千卡
              </p>
            </div>
            <span className="text-sm text-muted">{new Date(user.created_at).toLocaleDateString("zh-CN")}</span>
          </div>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">最近 AI 调用</h2>
        {recentLogs.rows.length === 0 ? (
          <p className="text-muted">暂无调用日志。</p>
        ) : (
          recentLogs.rows.map((log) => (
            <div key={`${log.created_at}-${log.model}`} className="flex items-center justify-between rounded-xl border p-4">
              <div>
                <strong>{log.model}</strong>
                <p className="text-sm text-muted">{log.error_message || `${log.latency_ms ?? "-"} ms`}</p>
              </div>
              <span className="text-sm text-muted">{log.status}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
