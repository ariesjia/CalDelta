import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export async function Nav() {
  const user = await getSessionUser();

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold">
          食卡记
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link href="/meals/new">提交饮食</Link>
              <Link href="/history">历史</Link>
              <Link href="/settings">目标</Link>
              {user.role === "admin" ? <Link href="/admin">管理端</Link> : null}
              <form action="/api/auth/logout" method="post">
                <button type="submit">退出</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">登录</Link>
              <Link href="/register">邀请码注册</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
