import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { errorMessage } from "@/lib/api";
import { normalizeTaskInput, PRIORITIES, PRIORITY_LABEL, TITLE_MAX, validateTaskInput, type Priority, type Task, type TaskFormErrors, type TaskInput } from "@/lib/tasks";
import { btn, field } from "../layout/ui";

interface Props {
  open: boolean;
  task: Task | null;
  onClose(): void;
  onSubmit(input: TaskInput): Promise<void>;
}

const empty: TaskInput = { title: "", description: "", priority: "medium", due_date: null };

export function TaskFormDialog({ open, task, onClose, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const id = useId();
  const [values, setValues] = useState<TaskInput>(empty);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      setValues(task ? { title: task.title, description: task.description, priority: task.priority, due_date: task.due_date } : empty);
      setErrors({});
      setTouched(false);
      setFormError("");
      if (!d.open) {
        d.showModal();
        titleInput.current?.focus();
      }
    } else if (d.open) d.close();
  }, [open, task]);

  const set = <K extends keyof TaskInput>(k: K, v: TaskInput[K]) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (touched) setErrors(validateTaskInput(next));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const errs = validateTaskInput(values);
    setErrors(errs);
    if (errs.title) {
      titleInput.current?.focus();
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await onSubmit(normalizeTaskInput(values));
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(event) => { if (saving) event.preventDefault(); }}
      aria-labelledby={`${id}-heading`}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl"
    >
      <form onSubmit={submit} noValidate className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id={`${id}-heading`} className="text-lg font-semibold">{task ? "Görevi düzenle" : "Yeni görev"}</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Kapat" className={`${btn.base} ${btn.ghost} w-11 px-0`}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor={`${id}-title`} className="mb-1.5 block text-sm font-medium">Başlık</label>
            <input
              id={`${id}-title`}
              ref={titleInput}
              required
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={`${id}-title-hint`}
              className={field}
            />
            <p id={`${id}-title-hint`} className={`mt-1 text-xs ${errors.title ? "text-destructive" : "text-muted-foreground"}`}>
              {errors.title ?? `Zorunlu, en fazla ${TITLE_MAX} karakter (${values.title.trim().length}/${TITLE_MAX}).`}
            </p>
          </div>
          <div>
            <label htmlFor={`${id}-desc`} className="mb-1.5 block text-sm font-medium">Açıklama <span className="font-normal text-muted-foreground">(isteğe bağlı)</span></label>
            <textarea id={`${id}-desc`} rows={3} value={values.description} onChange={(e) => set("description", e.target.value)} className={field} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-priority`} className="mb-1.5 block text-sm font-medium">Öncelik</label>
              <select id={`${id}-priority`} value={values.priority} onChange={(e) => set("priority", e.target.value as Priority)} className={field}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-due`} className="mb-1.5 block text-sm font-medium">Son tarih <span className="font-normal text-muted-foreground">(isteğe bağlı)</span></label>
              <input id={`${id}-due`} type="date" value={values.due_date ?? ""} onChange={(e) => set("due_date", e.target.value || null)} className={field} />
            </div>
          </div>
          {formError && <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">{formError}</p>}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={saving} className={`${btn.base} ${btn.outline}`}>Vazgeç</button>
          <button type="submit" disabled={saving} className={`${btn.base} ${btn.primary}`}>
            {saving ? "Kaydediliyor…" : task ? "Değişiklikleri kaydet" : "Görevi ekle"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
