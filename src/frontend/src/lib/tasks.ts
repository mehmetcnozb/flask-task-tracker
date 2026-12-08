export type Priority = "low" | "medium" | "high";

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  due_date: string | null;
  is_done: boolean;
  is_overdue: boolean;
  created_at: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: Priority;
  due_date: string | null;
}

export type TaskPatch = TaskInput | { is_done: boolean };

export type StatusFilter = "all" | "open" | "done" | "overdue";

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
};

export const PRIORITIES: Priority[] = ["high", "medium", "low"];

export const STATUS_LABEL: Record<StatusFilter, string> = {
  all: "Tümü",
  open: "Açık",
  done: "Tamamlanan",
  overdue: "Geciken",
};

export const TITLE_MAX = 120;

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** Local calendar date as YYYY-MM-DD. */
export function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addDaysISO(days: number, from: Date = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function computeOverdue(task: Pick<Task, "is_done" | "due_date">, today = toISODate(new Date())): boolean {
  return !task.is_done && task.due_date !== null && task.due_date < today;
}

/** Unfinished tasks with a due date first (earliest first), then undated open tasks, then completed ones. */
export function sortTasks(tasks: Task[]): Task[] {
  const group = (t: Task) => (t.is_done ? 2 : t.due_date ? 0 : 1);
  return [...tasks].sort((a, b) => {
    const g = group(a) - group(b);
    if (g !== 0) return g;
    if (group(a) === 0 && a.due_date && b.due_date && a.due_date !== b.due_date) {
      return a.due_date < b.due_date ? -1 : 1;
    }
    const p = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (p !== 0 && !a.is_done) return p;
    return b.created_at.localeCompare(a.created_at);
  });
}

export interface TaskStats {
  total: number;
  open: number;
  done: number;
  overdue: number;
}

export function computeStats(tasks: Task[]): TaskStats {
  const done = tasks.filter((t) => t.is_done).length;
  return {
    total: tasks.length,
    open: tasks.length - done,
    done,
    overdue: tasks.filter((t) => t.is_overdue).length,
  };
}

export function filterTasks(tasks: Task[], query: string, status: StatusFilter): Task[] {
  const q = query.trim().toLocaleLowerCase("tr-TR");
  return tasks.filter((t) => {
    if (status === "open" && t.is_done) return false;
    if (status === "done" && !t.is_done) return false;
    if (status === "overdue" && !t.is_overdue) return false;
    if (!q) return true;
    return `${t.title} ${t.description}`.toLocaleLowerCase("tr-TR").includes(q);
  });
}

export function formatDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export type TaskFormErrors = Partial<Record<"title", string>>;

export function validateTaskInput(input: Pick<TaskInput, "title">): TaskFormErrors {
  const title = input.title.trim();
  if (!title) return { title: "Başlık zorunludur." };
  if (title.length > TITLE_MAX) return { title: `Başlık en fazla ${TITLE_MAX} karakter olabilir.` };
  return {};
}

export function normalizeTaskInput(input: TaskInput): TaskInput {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    priority: input.priority,
    due_date: input.due_date ? input.due_date : null,
  };
}
