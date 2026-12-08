import { ServerOff } from "lucide-react";
import { btn } from "./ui";

export function BackendNotice({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
      <div className="flex gap-3">
        <ServerOff className="mt-0.5 shrink-0 text-warning" size={18} aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-medium text-foreground">Flask bağlantısı kurulamadı</p>
          <p className="mt-1 text-muted-foreground">{message}</p>
          <a href="/demo" className={`${btn.base} ${btn.outline} mt-3`}>Demoyu aç</a>
        </div>
      </div>
    </div>
  );
}
