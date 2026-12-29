"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api, type User } from "@/lib/api";

export default function Header() {
  const path = usePathname();
  const [me, setMe] = useState<User>();

  useEffect(() => {
    if (!["/login", "/register"].includes(path)) api<User>("/me").then(setMe).catch(console.error);
  }, [path]);

  const logout = async () => {
    await api("/logout", "POST");
    location.href = "/login";
  };

  return (
    <header className="flex flex-wrap items-center gap-4 border-b p-4 text-sm">
      <span className="mr-auto text-lg font-bold">施設予約</span>
      {me && (
        <>
          <Link href="/">カレンダー</Link>
          <Link href="/mine">自分の予約</Link>
          {me.is_admin && <Link href="/admin">管理</Link>}
          <Button variant="outline" size="sm" onClick={logout}>ログアウト</Button>
        </>
      )}
    </header>
  );
}
