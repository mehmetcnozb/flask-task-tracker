import { CalendarDays, Check, Pencil, Trash2 } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { formatDate, PRIORITY_LABEL, type Priority, type Task } from "@/lib/tasks";
import { btn } from "../layout/ui";

const PRIORITY_TONE: Record<Priority, string> = {
  high: "border-destructive/40 text-destructive",
  medium: "border-warning/40 text-warning",
  low: "border-border text-muted-foreground",
};

export const TASK_COMPLETION_MS = 560;

const POP_STYLE = { "--task-pop-duration": `${TASK_COMPLETION_MS}ms` } as CSSProperties;
const BUBBLE_PATHS = [
  [-34, -18, 8],
  [-21, -32, 11],
  [17, -34, 7],
  [47, -25, 12],
  [76, -6, 8],
  [54, 22, 9],
  [18, 35, 11],
  [-29, 22, 7],
];

interface Props {
  task: Task;
  busy: boolean;
  popping: boolean;
  onToggle(task: Task): void;
  onEdit(task: Task): void;
  onDelete(task: Task): void;
}

export function TaskItem({ task, busy, popping, onToggle, onEdit, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false);
  const deleteButton = useRef<HTMLButtonElement>(null);

  const cancelDelete = () => {
    setConfirming(false);
    requestAnimationFrame(() => deleteButton.current?.focus());
  };
  const done = task.is_done || popping;
  const overdue = task.is_overdue && !done;
  return (
    <li
      className={`relative rounded-xl border bg-card p-4 ${overdue ? "border-destructive/40" : "border-border"} ${popping ? "task-card-popping" : ""}`}
      style={popping ? POP_STYLE : undefined}
    >
      {popping && (
        <div className="task-burst" aria-hidden="true">
          <span className="task-burst-ring" />
          {BUBBLE_PATHS.map(([x, y, size]) => (
            <span
              key={`${x},${y}`}
              className="task-burst-bubble"
              style={{ "--bubble-x": `${x}px`, "--bubble-y": `${y}px`, "--bubble-size": `${size}px` } as CSSProperties}
            />
          ))}
        </div>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => onToggle(task)}
          aria-label={done ? `“${task.title}” görevini yeniden aç` : `“${task.title}” görevini tamamlandı olarak işaretle`}
          className="-m-2.5 grid size-11 shrink-0 place-items-center rounded-full"
        >
          <span className={`grid size-6 place-items-center rounded-full border-2 transition-colors ${done ? "border-success bg-success text-background" : "border-muted-foreground hover:border-primary"}`}>
            {done && <Check size={14} strokeWidth={3} aria-hidden="true" />}
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <h3 className={`font-medium [overflow-wrap:anywhere] ${done ? "text-muted-foreground line-through" : ""}`}>{task.title}</h3>
          {task.description && <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{task.description}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-md border px-2 py-0.5 ${PRIORITY_TONE[task.priority]}`}>Öncelik: {PRIORITY_LABEL[task.priority]}</span>
            {task.due_date ? (
              <span className={`inline-flex min-w-0 items-center gap-1 ${overdue ? "text-destructive" : "text-muted-foreground"}`}>
                <CalendarDays size={14} aria-hidden="true" className="shrink-0" />
                <span>Son tarih <time dateTime={task.due_date}>{formatDate(task.due_date)}</time></span>
              </span>
            ) : (
              <span className="text-muted-foreground">Son tarih yok</span>
            )}
            {overdue && <span className="rounded-md bg-destructive/15 px-2 py-0.5 font-medium text-destructive">Gecikti</span>}
            {done && <span className="rounded-md bg-success/15 px-2 py-0.5 font-medium text-success">Tamamlandı</span>}
          </div>
        </div>
        {!confirming && (
          <div className="flex shrink-0 items-start gap-1">
            <button type="button" disabled={busy} onClick={() => onEdit(task)} aria-label={`“${task.title}” görevini düzenle`} className={`${btn.base} ${btn.ghost} w-11 px-0`}>
              <Pencil size={16} aria-hidden="true" />
            </button>
            <button ref={deleteButton} type="button" disabled={busy} onClick={() => setConfirming(true)} aria-label={`“${task.title}” görevini sil`} className={`${btn.base} ${btn.ghost} w-11 px-0 hover:text-destructive`}>
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      {confirming && (
        <div role="group" aria-label="Silme onayı" onKeyDown={(event) => { if (event.key === "Escape") cancelDelete(); }} className="mt-3 flex flex-col gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">Bu görev kalıcı olarak silinsin mi?</p>
          <div className="flex gap-2">
            <button type="button" autoFocus onClick={cancelDelete} className={`${btn.base} ${btn.outline}`}>Vazgeç</button>
            <button type="button" disabled={busy} onClick={() => { setConfirming(false); onDelete(task); }} className={`${btn.base} ${btn.danger}`}>Sil</button>
          </div>
        </div>
      )}
    </li>
  );
}
