import { ArrowRight, CircleCheckBig, Flag, Plus } from "lucide-react";
import { Section } from "./Section";

const STEPS = [
  { icon: Plus, title: "Ekle", text: "Başlığı yaz, istersen kısa bir açıklama ve son tarih ekle." },
  { icon: Flag, title: "Önceliklendir", text: "Önceliği seç; tarihi yaklaşan ve önemli işler öne çıksın." },
  { icon: CircleCheckBig, title: "Tamamla", text: "Bitirdiğin görevi işaretle. Gerekirse tek tıkla yeniden aç." },
];

export function Workflow() {
  return (
    <div className="border-y border-border/60 bg-surface">
      <Section id="nasil-calisir" title="Nasıl çalışır?">
        <ol className="grid gap-4 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-2xl border border-border bg-background p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full border border-primary/50 text-sm font-semibold text-primary">{i + 1}</span>
                <Icon size={20} className="text-muted-foreground" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
              {i < STEPS.length - 1 && (
                <ArrowRight size={16} className="absolute -right-6 top-1/2 hidden -translate-y-1/2 text-primary md:block" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
