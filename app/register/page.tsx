import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-xl">
      <form action="/api/auth/register" method="post" className="card space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">邀请码注册</h1>
          <p className="text-muted">输入管理员发放的邀请码，创建你的食卡记账号。</p>
        </div>
        <label className="label">
          邀请码
          <input className="input" name="inviteCode" required />
        </label>
        <label className="label">
          邮箱
          <input className="input" name="email" type="email" required />
        </label>
        <label className="label">
          密码
          <input className="input" name="password" type="password" minLength={8} required />
        </label>
        <label className="label">
          每日目标热量
          <input className="input" name="targetCalories" type="number" min={800} max={6000} defaultValue={1800} required />
        </label>
        <button className="button bg-blue" type="submit">
          注册
        </button>
        <p className="text-sm text-muted">
          已有账号？<Link href="/login">去登录</Link>
        </p>
      </form>
    </div>
  );
}
