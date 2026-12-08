import { Check, Circle } from "lucide-react";

const ROWS = [
  { title: "Fizik raporunu yaz", date: "Bugün", tag: "Yüksek", tone: "text-destructive border-destructive/40", done: false },
  { title: "Toplantı notlarını düzenle", date: "Yarın", tag: "Orta", tone: "text-warning border-warning/40", done: false },
  { title: "Kayıt belgelerini yükle", date: "Tamamlandı", tag: "Düşük", tone: "text-muted-foreground border-border", done: true },
];

const STATS = [
  { label: "Toplam", value: 12 },
  { label: "Açık", value: 7 },
  { label: "Geciken", value: 1 },
];

/** Static illustration of the task panel, drawn with markup rather than a screenshot. */
export function ProductPreview() {
  return (
    <figure aria-label="Örnek görev paneli. Görev özeti, son tarihler ve öncelikler." className="relative min-w-0 rounded-2xl border border-border bg-card p-1.5 shadow-2xl shadow-background">
      <div className="flex items-center gap-1.5 px-3 py-2">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 truncate text-xs text-muted-foreground">Görev Akışı</span>
      </div>
      <div className="rounded-xl border border-border bg-background p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Bu haftaki görevler</p>
          <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">+ Yeni görev</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card px-3 py-2">
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              <p className="text-lg font-semibold">{s.value}</p>
            </div>
          ))}
        </div>
        <ul className="mt-4 space-y-2">
          {ROWS.map((r) => (
            <li key={r.title} className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
              {r.done ? (
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-success text-background"><Check size={12} strokeWidth={3} /></span>
              ) : (
                <Circle size={20} className="shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <p className={`text-sm [overflow-wrap:anywhere] ${r.done ? "text-muted-foreground line-through" : ""}`}>{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.date}</p>
              </div>
              <span className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] ${r.tone}`}>{r.tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
