"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, time, type Reservation, type Resource } from "@/lib/api";

type Props = { resources: Resource[]; date: string; editing?: Reservation; onDone: () => void };

export default function ReservationForm({ resources, date, editing, onDone }: Props) {
  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      onDone();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = {
      resource_id: v.resource_id,
      title: v.title,
      starts_at: new Date(`${v.date}T${v.start}`).toISOString(),
      ends_at: new Date(`${v.date}T${v.end}`).toISOString(),
    };
    run(() => api(editing ? `/reservations/${editing.id}` : "/reservations", editing ? "PATCH" : "POST", body));
  }

  return (
    <form key={editing?.id ?? "new"} onSubmit={submit} className="flex flex-wrap gap-2 rounded-lg border p-4">
      <select name="resource_id" defaultValue={editing?.resource_id} aria-label="対象" className="h-9 rounded-md border bg-background px-2 text-sm">
        {resources.filter((r) => r.is_active).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
      </select>
      <Input name="title" defaultValue={editing?.title} placeholder="用件" aria-label="用件" required maxLength={100} className="w-48" />
      <Input name="date" type="date" defaultValue={editing ? new Date(editing.starts_at).toLocaleDateString("sv-SE") : date} aria-label="日付" required className="w-40" />
      <Input name="start" type="time" defaultValue={editing ? time(editing.starts_at) : "10:00"} aria-label="開始" required className="w-28" />
      <Input name="end" type="time" defaultValue={editing ? time(editing.ends_at) : "11:00"} aria-label="終了" required className="w-28" />
      <Button>{editing ? "変更する" : "予約する"}</Button>
      {editing && (
        <>
          <Button type="button" variant="outline" onClick={() => confirm("この予約を取り消しますか？") && run(() => api(`/reservations/${editing.id}`, "DELETE"))}>予約を取り消す</Button>
          <Button type="button" variant="ghost" onClick={onDone}>閉じる</Button>
        </>
      )}
    </form>
  );
}
