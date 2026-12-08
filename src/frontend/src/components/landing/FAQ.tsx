import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Section } from "./Section";

const ITEMS = [
  { q: "Görevlerim nerede saklanıyor?", a: "Hesabınla giriş yaptığında görevlerin uygulamanın Flask sunucusundaki veritabanında, yalnızca senin hesabına bağlı olarak saklanır. Demo sayfasındaki değişiklikler ise sadece kullandığın tarayıcıda tutulur." },
  { q: "Bir görev ne zaman “geciken” sayılır?", a: "Son tarihi bugünden önce olan ve henüz tamamlanmamış her görev geciken sayılır. Görevi tamamladığında ya da tarihini ileri aldığında bu durum kalkar." },
  { q: "Demoyu kullanmak için hesap açmam gerekir mi?", a: "Demoyu doğrudan açarak görev ekleyebilir, düzenleyebilir, tamamlayabilir ve silebilirsin. Demo görevleri bu tarayıcıda saklanır." },
  { q: "Tamamladığım bir görevi geri alabilir miyim?", a: "Tamamlanan görevin yanındaki işarete basarak görevi yeniden açabilirsin. Görev açık görevler arasına geri döner." },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="sss" title="Sıkça sorulan sorular">
      <div className="max-w-3xl divide-y divide-border rounded-2xl border border-border bg-card">
        {ITEMS.map((item, i) => {
          const expanded = open === i;
          return (
            <div key={item.q}>
              <h3>
                <button
                  type="button"
                  id={`sss-${i}-soru`}
                  aria-expanded={expanded}
                  aria-controls={`sss-${i}-cevap`}
                  onClick={() => setOpen(expanded ? null : i)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium transition-colors duration-300 hover:text-primary"
                >
                  {item.q}
                  <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <div
                id={`sss-${i}-cevap`}
                role="region"
                aria-labelledby={`sss-${i}-soru`}
                aria-hidden={!expanded}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <div className="min-h-0 overflow-hidden">
                  <p className="px-5 pb-5 leading-relaxed text-muted-foreground">{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
