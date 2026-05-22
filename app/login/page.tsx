import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-xl">
      <form action="/api/auth/login" method="post" className="card space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">登录</h1>
          <p className="text-muted">继续用食卡记记录今天的饮食和热量差。</p>
        </div>
        <label className="label">
          邮箱
          <input className="input" name="email" type="email" required />
        </label>
        <label className="label">
          密码
          <input className="input" name="password" type="password" required />
        </label>
        <button className="button bg-blue" type="submit">
          登录
        </button>
        <p className="text-sm text-muted">
          还没有账号？<Link href="/register">使用邀请码注册</Link>
        </p>
      </form>
    </div>
  );
}
