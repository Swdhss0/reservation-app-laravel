"use client";

import { useCallback, useEffect, useState } from "react";
import ReservationForm from "@/components/ReservationForm";
import { Button } from "@/components/ui/button";
import { api, time, type Reservation, type Resource } from "@/lib/api";

export default function Page() {
  const [items, setItems] = useState<Reservation[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [editing, setEditing] = useState<Reservation>();

  const load = useCallback(() => {
    api<Reservation[]>("/reservations?mine=1").then(setItems).catch(console.error);
  }, []);

  useEffect(() => {
    load();
    api<Resource[]>("/resources").then(setResources).catch(console.error);
  }, [load]);

  return (
    <>
      <h1 className="text-xl font-bold">自分の予約</h1>
      {editing && <ReservationForm resources={resources} date="" editing={editing} onDone={() => { setEditing(undefined); load(); }} />}
      {!items.length && <p className="text-muted-foreground">今後の予約はありません。</p>}
      {items.map((r) => (
        <div key={r.id} className="flex items-center justify-between gap-2 border-b py-2">
          <p>{new Date(r.starts_at).toLocaleDateString("ja-JP")} {time(r.starts_at)}–{time(r.ends_at)}　{r.resource.name}　{r.title}</p>
          <Button variant="outline" size="sm" onClick={() => setEditing(r)}>変更・取消</Button>
        </div>
      ))}
    </>
  );
}
