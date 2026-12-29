"use client";

import { useCallback, useEffect, useState } from "react";
import ReservationForm from "@/components/ReservationForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, time, type Reservation, type Resource, type User } from "@/lib/api";

const DAY = 86_400_000;
const iso = (d: Date) => d.toLocaleDateString("sv-SE");

export default function Page() {
  const [date, setDate] = useState("");
  const [week, setWeek] = useState(false);
  const [me, setMe] = useState<User>();
  const [resources, setResources] = useState<Resource[]>([]);
  const [items, setItems] = useState<Reservation[]>([]);
  const [editing, setEditing] = useState<Reservation>();

  const days = date
    ? Array.from({ length: week ? 7 : 1 }, (_, i) => new Date(new Date(`${date}T00:00`).getTime() + i * DAY))
    : [];

  const load = useCallback(async () => {
    if (!date) return;
    const from = new Date(`${date}T00:00`);
    const to = new Date(from.getTime() + (week ? 7 : 1) * DAY);
    setItems(await api<Reservation[]>(`/reservations?from=${from.toISOString()}&to=${to.toISOString()}`));
  }, [date, week]);

  useEffect(() => {
    setDate(iso(new Date()));
    api<User>("/me").then(setMe).catch(console.error);
    api<Resource[]>("/resources").then(setResources).catch(console.error);
  }, []);

  useEffect(() => {
    load().catch(console.error);
  }, [load]);

  const block = (r: Reservation, style?: React.CSSProperties) => (
    <button key={r.id} style={style} title={`${r.title}（${r.user.name}）`}
      disabled={!me?.is_admin && me?.id !== r.user.id} onClick={() => setEditing(r)}
      className="block overflow-hidden whitespace-nowrap rounded bg-primary px-1 py-1 text-left text-xs text-primary-foreground disabled:bg-muted disabled:text-foreground">
      {time(r.starts_at)}–{time(r.ends_at)} {r.title}
    </button>
  );

  const percent = (value: string) =>
    Math.min(100, Math.max(0, ((new Date(value).getTime() - days[0].getTime()) / DAY) * 100));

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="表示する日付" className="w-40" />
        <Button variant={week ? "outline" : "default"} onClick={() => setWeek(false)}>日</Button>
        <Button variant={week ? "default" : "outline"} onClick={() => setWeek(true)}>週</Button>
      </div>
      <ReservationForm resources={resources} date={date} editing={editing}
        onDone={() => { setEditing(undefined); load().catch(console.error); }} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border text-sm">
          <thead>
            <tr>
              <th className="w-32 border p-2">対象</th>
              {week ? days.map((d) => (
                <th key={iso(d)} className="border p-2">{d.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric", weekday: "short" })}</th>
              )) : (
                <th className="border p-0">
                  <div className="grid grid-cols-8 text-left text-xs">{[0, 3, 6, 9, 12, 15, 18, 21].map((h) => <span key={h}>{h}時</span>)}</div>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {resources.filter((r) => r.is_active).map((res) => {
              const own = items.filter((i) => i.resource_id === res.id);
              return (
                <tr key={res.id}>
                  <th className="border p-2 text-left">{res.name}</th>
                  {week ? days.map((d) => (
                    <td key={iso(d)} className="space-y-1 border p-1 align-top">
                      {own.filter((i) => iso(new Date(i.starts_at)) === iso(d)).map((i) => block(i))}
                    </td>
                  )) : (
                    <td className="border p-0">
                      <div className="relative h-10">
                        {days.length > 0 && own.map((i) => block(i, {
                          position: "absolute", top: 4, left: `${percent(i.starts_at)}%`,
                          width: `${percent(i.ends_at) - percent(i.starts_at)}%`,
                        }))}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
