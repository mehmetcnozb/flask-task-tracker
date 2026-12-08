import { Inbox, LoaderCircle, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError, errorMessage } from "@/lib/api";
import type { TaskSource } from "@/lib/task-source";
import { computeStats, filterTasks, sortTasks, STATUS_LABEL, type StatusFilter, type Task, type TaskInput } from "@/lib/tasks";
import { BackendNotice } from "../layout/BackendNotice";
import { Logo } from "../layout/Logo";
import { btn, field } from "../layout/ui";
import { StatCards } from "./StatCards";
import { TaskFormDialog } from "./TaskFormDialog";
import { TaskItem, TASK_COMPLETION_MS } from "./TaskItem";

interface Props {
  source: TaskSource;
  title: string;
  badge?: string;
  note?: string;
  actions?: ReactNode;
  actionError?: string | null;
  onUnauthorized?: () => void;
}

type Feedback = { tone: "ok" | "error"; text: string } | null;
const FILTERS: StatusFilter[] = ["all", "open", "done", "overdue"];

export function TaskPanel({ source, title, badge, note, actions, actionError, onUnauthorized }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<ApiError | Error | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [mutating, setMutating] = useState(false);
  const [completion, setCompletion] = useState<Task | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const handleError = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401 && onUnauthorized) onUnauthorized();
      setFeedback({ tone: "error", text: errorMessage(e) });
    },
    [onUnauthorized],
  );

  const load = useCallback(async () => {
    setState("loading");
    try {
      setTasks(await source.list());
      setState("ready");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401 && onUnauthorized) return onUnauthorized();
      setLoadError(e instanceof Error ? e : new Error(errorMessage(e)));
      setState("error");
    }
  }, [source, onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => computeStats(tasks), [tasks]);
  const visible = useMemo(() => sortTasks(filterTasks(tasks, query, filter)), [tasks, query, filter]);
  const replace = useCallback((updated: Task) => {
    setTasks((list) => list.map((task) => (task.id === updated.id ? updated : task)));
  }, []);

  useEffect(() => {
    if (!completion) return;
    const timer = window.setTimeout(() => {
      replace(completion);
      setCompletion(null);
      setFeedback({ tone: "ok", text: "Görev tamamlandı." });
    }, TASK_COMPLETION_MS);
    return () => window.clearTimeout(timer);
  }, [completion, replace]);

  const busy = mutating || completion !== null;

  const openNew = () => { setEditing(null); setFormOpen(true); };

  const submitForm = async (input: TaskInput) => {
    try {
      if (editing) {
        replace(await source.update(editing.id, input));
        setFeedback({ tone: "ok", text: "Görev güncellendi." });
      } else {
        const created = await source.create(input);
        setTasks((list) => [...list, created]);
        setFeedback({ tone: "ok", text: "Görev eklendi." });
      }
      setFormOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onUnauthorized?.();
      throw error;
    }
  };

  const toggle = async (task: Task) => {
    setMutating(true);
    try {
      const updated = await source.update(task.id, { is_done: !task.is_done });
      const motionAllowed = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
      if (updated.is_done && motionAllowed) {
        setCompletion(updated);
        return;
      }
      replace(updated);
      setFeedback({ tone: "ok", text: updated.is_done ? "Görev tamamlandı." : "Görev yeniden açıldı." });
    } catch (e) { handleError(e); } finally { setMutating(false); }
  };

  const remove = async (t: Task) => {
    setMutating(true);
    try {
      await source.remove(t.id);
      setTasks((list) => list.filter((x) => x.id !== t.id));
      setFeedback({ tone: "ok", text: "Görev silindi." });
    } catch (e) { handleError(e); } finally { setMutating(false); }
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2">{actions}</div>
        </div>
      </header>
      <main className="container-page py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="min-w-0 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">{title}</h1>
              {badge && <span className="rounded-md border border-primary/50 bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">{badge}</span>}
            </div>
            {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
          </div>
          <button type="button" onClick={openNew} disabled={state !== "ready" || busy} className={`${btn.base} ${btn.primary} shrink-0`}>
            <Plus size={18} aria-hidden="true" /> Yeni görev
          </button>
        </div>

        {actionError && <p role="alert" className="mt-4 rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">{actionError}</p>}
        <div aria-live="polite" className="min-h-0">
          {feedback && (
            <p className={`mt-4 rounded-lg px-3 py-2 text-sm ${feedback.tone === "ok" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{feedback.text}</p>
          )}
        </div>

        {state === "loading" && (
          <p role="status" className="mt-16 flex items-center justify-center gap-2 text-muted-foreground">
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Görevler yükleniyor…
          </p>
        )}

        {state === "error" && loadError && (
          <div className="mt-8 space-y-3">
            {loadError instanceof ApiError && loadError.isUnavailable ? (
              <BackendNotice message={loadError.message} />
            ) : (
              <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">{loadError.message}</p>
            )}
            <button type="button" onClick={() => void load()} className={`${btn.base} ${btn.outline}`}>Tekrar dene</button>
          </div>
        )}

        {state === "ready" && (
          <>
            <section aria-label="Özet" className="mt-6"><StatCards stats={stats} /></section>
            <section aria-label="Görev listesi" className="mt-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative lg:w-80">
                  <label htmlFor="gorev-ara" className="sr-only">Görevlerde ara</label>
                  <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
                  <input id="gorev-ara" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Başlık veya açıklamada ara" className={`${field} pl-9`} />
                </div>
                <div role="group" aria-label="Duruma göre filtrele" className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1 sm:flex">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={filter === f}
                      onClick={() => setFilter(f)}
                      className={`min-h-11 rounded-lg px-3 text-sm transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {STATUS_LABEL[f]}
                    </button>
                  ))}
                </div>
              </div>
              <p className="sr-only" aria-live="polite">{visible.length} görev listeleniyor.</p>
              {visible.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {visible.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      busy={busy}
                      popping={completion?.id === task.id}
                      onToggle={toggle}
                      onEdit={(selected) => { setEditing(selected); setFormOpen(true); }}
                      onDelete={remove}
                    />
                  ))}
                </ul>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-border px-6 py-14 text-center">
                  <Inbox size={28} className="mx-auto text-muted-foreground" aria-hidden="true" />
                  <p className="mt-3 font-medium">{tasks.length === 0 ? "Henüz görev yok" : "Eşleşen görev bulunamadı"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {tasks.length === 0 ? "İlk görevini ekleyerek başla." : "Aramayı veya seçili filtreyi değiştirmeyi dene."}
                  </p>
                  {tasks.length === 0 && (
                    <button type="button" onClick={openNew} className={`${btn.base} ${btn.primary} mt-4`}><Plus size={18} aria-hidden="true" /> Yeni görev</button>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </main>
      <TaskFormDialog open={formOpen} task={editing} onClose={() => setFormOpen(false)} onSubmit={submitForm} />
    </div>
  );
}
