import { ListChecks } from "lucide-react";

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a href="/" onClick={onNavigate} className="inline-flex items-center gap-2.5 rounded-md font-semibold text-foreground">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <ListChecks size={18} aria-hidden="true" />
      </span>
      <span className="text-[17px] tracking-tight">Görev Akışı</span>
    </a>
  );
}
