import { CalendarClock, ChartNoAxesColumn, Search } from "lucide-react";
import { Section } from "./Section";

const FEATURES = [
  { icon: CalendarClock, title: "Öncelik ve son tarih", text: "Her göreve düşük, orta ya da yüksek öncelik ve isteğe bağlı bir son tarih ver. Tarihi yaklaşan işler listenin başına gelir." },
  { icon: Search, title: "Arama ve filtreler", text: "Başlığa ya da açıklamaya göre ara. Açık, tamamlanan ve geciken görevleri tek tıkla filtrele." },
  { icon: ChartNoAxesColumn, title: "İlerleme özeti", text: "Kaç görevin açık, tamamlanmış ve gecikmiş olduğunu tek bakışta gör." },
];

export function Features() {
  return (
    <Section id="ozellikler" title="Görevlerini tek yerden yönet">
      <ul className="grid gap-4 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-2xl border border-border bg-card p-6 transition-[border-color,transform] duration-300 hover:border-primary/45 motion-safe:hover:-translate-y-1">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
              <Icon size={22} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-semibold">{title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
