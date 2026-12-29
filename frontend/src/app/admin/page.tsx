"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type Resource } from "@/lib/api";

export default function Page() {
  const [resources, setResources] = useState<Resource[]>([]);

  const load = useCallback(() => {
    api<Resource[]>("/resources").then(setResources).catch(console.error);
  }, []);

  useEffect(load, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>, resource?: Resource) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      await api(resource ? `/resources/${resource.id}` : "/resources", resource ? "PATCH" : "POST", {
        name: data.get("name"),
        type: data.get("type"),
        is_active: resource ? data.has("is_active") : true,
      });
      if (!resource) form.reset();
      load();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const row = (r?: Resource) => (
    <form key={r?.id ?? "new"} onSubmit={(e) => save(e, r)} className="flex flex-wrap items-center gap-2">
      <Input name="name" defaultValue={r?.name} placeholder="名称" aria-label="名称" required maxLength={50} className="w-56" />
      <select name="type" defaultValue={r?.type} aria-label="種類" className="h-9 rounded-md border bg-background px-2 text-sm">
        <option value="room">会議室</option>
        <option value="equipment">備品</option>
      </select>
      {r && <label className="text-sm"><input type="checkbox" name="is_active" defaultChecked={r.is_active} /> 利用可</label>}
      <Button size="sm">{r ? "保存する" : "追加する"}</Button>
    </form>
  );

  return (
    <>
      <h1 className="text-xl font-bold">会議室・備品の管理</h1>
      {row()}
      <hr />
      {resources.map((r) => row(r))}
    </>
  );
}
