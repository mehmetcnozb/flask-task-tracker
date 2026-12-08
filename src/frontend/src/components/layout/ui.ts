/** Shared class strings so buttons and fields look the same on every page. */
export const btn = {
  base: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-[background-color,color,border-color,box-shadow,transform] duration-300 motion-safe:hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0",
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_4px_24px_-10px_var(--color-primary)]",
  outline: "border border-border bg-transparent text-foreground hover:bg-secondary",
  ghost: "text-muted-foreground hover:bg-secondary hover:text-foreground",
  danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
};

export const field =
  "block w-full min-h-11 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 aria-[invalid=true]:border-destructive";

export const REPO_URL = "https://github.com/mehmetcnozb/flask-task-tracker";
