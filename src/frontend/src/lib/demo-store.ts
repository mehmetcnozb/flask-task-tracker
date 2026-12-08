import type { TaskSource } from "./task-source";
import { addDaysISO, computeOverdue, type Task, type TaskInput } from "./tasks";

export const DEMO_STORAGE_KEY = "gorev-akisi:demo-tasks:v1";

type StoredTask = Omit<Task, "is_overdue">;

let temporaryTasks: StoredTask[] | undefined;

function createdDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function seedDemoTasks(): StoredTask[] {
  const rows: Array<Omit<StoredTask, "id" | "created_at"> & { age: number }> = [
    { title: "İstatistik ödevini teslim et", description: "4. bölüm alıştırmaları PDF olarak sisteme yüklenecek.", priority: "high", due_date: addDaysISO(-1), is_done: false, age: 6 },
    { title: "Staj başvuru formunu doldur", description: "Özgeçmişi güncelle, ön yazıyı son kez gözden geçir.", priority: "high", due_date: addDaysISO(1), is_done: false, age: 4 },
    { title: "Bitirme projesi literatür taraması", description: "En az beş kaynak bul ve kısa notlar çıkar.", priority: "medium", due_date: addDaysISO(4), is_done: false, age: 5 },
    { title: "Kütüphane kitaplarını iade et", description: "", priority: "low", due_date: addDaysISO(7), is_done: false, age: 3 },
    { title: "Haftalık bütçe tablosunu güncelle", description: "Market ve ulaşım harcamalarını ekle.", priority: "low", due_date: null, is_done: false, age: 2 },
    { title: "Grup sunumu slaytlarını hazırla", description: "Giriş ve sonuç bölümleri.", priority: "medium", due_date: addDaysISO(-2), is_done: true, age: 8 },
  ];
  return rows.map(({ age, ...r }, i) => ({ ...r, id: i + 1, created_at: createdDaysAgo(age) }));
}

function read(): StoredTask[] {
  if (temporaryTasks) return temporaryTasks;
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as StoredTask[];
    }
  } catch {
    /* corrupt or unavailable storage: fall back to seed */
  }
  const seed = seedDemoTasks();
  write(seed);
  return seed;
}

function write(tasks: StoredTask[]): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(tasks));
    temporaryTasks = undefined;
  } catch {
    temporaryTasks = tasks;
  }
}

const withOverdue = (t: StoredTask): Task => ({ ...t, is_overdue: computeOverdue(t) });

export const demoTaskSource: TaskSource = {
  async list() {
    return read().map(withOverdue);
  },
  async create(input: TaskInput) {
    const tasks = read();
    const id = tasks.reduce((m, t) => Math.max(m, t.id), 0) + 1;
    const task: StoredTask = { ...input, id, is_done: false, created_at: new Date().toISOString() };
    write([...tasks, task]);
    return withOverdue(task);
  },
  async update(id, patch) {
    const tasks = read();
    const current = tasks.find((t) => t.id === id);
    if (!current) throw new Error("Görev bulunamadı.");
    const next: StoredTask = { ...current, ...patch };
    write(tasks.map((t) => (t.id === id ? next : t)));
    return withOverdue(next);
  },
  async remove(id) {
    write(read().filter((t) => t.id !== id));
  },
};
