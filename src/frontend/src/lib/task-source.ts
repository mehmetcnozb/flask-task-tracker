import { api } from "./api";
import type { Task, TaskInput, TaskPatch } from "./tasks";

/** Where the task panel reads and writes: the Flask API or the browser-only demo. */
export interface TaskSource {
  list(): Promise<Task[]>;
  create(input: TaskInput): Promise<Task>;
  update(id: number, patch: TaskPatch): Promise<Task>;
  remove(id: number): Promise<void>;
}

export const serverTaskSource: TaskSource = {
  list: api.listTasks,
  create: api.createTask,
  update: api.updateTask,
  remove: api.deleteTask,
};
