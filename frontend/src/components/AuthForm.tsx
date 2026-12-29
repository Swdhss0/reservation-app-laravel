"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

const labels = { name: "名前", email: "メールアドレス", password: "パスワード（8文字以上）" };

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const register = mode === "register";
  const fields = register ? (["name", "email", "password"] as const) : (["email", "password"] as const);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api(`/${mode}`, "POST", Object.fromEntries(new FormData(e.currentTarget)));
      location.href = "/";
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 p-4">
      {fields.map((f) => (
        <Input key={f} name={f} required placeholder={labels[f]} aria-label={labels[f]}
          type={f === "email" || f === "password" ? f : "text"} />
      ))}
      {error && <p role="alert" className="text-red-500">{error}</p>}
      <Button className="w-full">{register ? "登録する" : "ログインする"}</Button>
      <Link className="block text-sm underline" href={register ? "/login" : "/register"}>
        {register ? "ログインはこちら" : "アカウントを作成"}
      </Link>
    </form>
  );
}
