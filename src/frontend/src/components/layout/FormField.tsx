import type { InputHTMLAttributes } from "react";
import { field } from "./ui";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
}

export function FormField({ id, label, error, hint, ...input }: Props) {
  const msg = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} required aria-invalid={Boolean(error)} aria-describedby={msg ? `${id}-msg` : undefined} className={field} {...input} />
      {msg && <p id={`${id}-msg`} className={`mt-1 text-xs ${error ? "text-destructive" : "text-muted-foreground"}`}>{msg}</p>}
    </div>
  );
}
