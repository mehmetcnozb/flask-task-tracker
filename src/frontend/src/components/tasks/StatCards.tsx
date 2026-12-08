import { AlarmClock, CircleCheckBig, CircleDot, ListTodo } from "lucide-react";
import type { TaskStats } from "@/lib/tasks";

export function StatCards({ stats }: { stats: TaskStats }) {
  const items = [
    { label: "Toplam", value: stats.total, icon: ListTodo, tone: "text-primary" },
    { label: "Açık", value: stats.open, icon: CircleDot, tone: "text-foreground" },
    { label: "Tamamlanan", value: stats.done, icon: CircleCheckBig, tone: "text-success" },
    { label: "Geciken", value: stats.overdue, icon: AlarmClock, tone: "text-destructive" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className="rounded-xl border border-border bg-card p-4">
          <dt className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon size={16} className={tone} aria-hidden="true" />
            {label}
          </dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
