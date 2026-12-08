import { btn } from "@/components/layout/ui";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { demoTaskSource } from "@/lib/demo-store";

export function DemoPage() {
  return (
    <TaskPanel
      source={demoTaskSource}
      title="Görev paneli"
      badge="Demo"
      note="Demo görevleri ve değişikliklerin bu tarayıcıda saklanır."
      actions={
        <a href="/kayit" className={`${btn.base} ${btn.outline}`}>Hesap oluştur</a>
      }
    />
  );
}
