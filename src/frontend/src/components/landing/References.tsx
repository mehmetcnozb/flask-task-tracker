import { BookOpen, Briefcase, Github, Home } from "lucide-react";
import { REPO_URL } from "../layout/ui";
import { Section } from "./Section";

const SCENARIOS = [
  { icon: BookOpen, who: "Üniversite", text: "Ödev teslimlerini, kısa sınavları ve proje tarihlerini tek listede takip et." },
  { icon: Briefcase, who: "Staj ve iş başvuruları", text: "Her başvuruyu küçük adımlara böl. Son tarihi yaklaşan belgeleri önceliklendir." },
  { icon: Home, who: "Günlük plan", text: "Faturaları, randevuları ve alışverişi not et. Tamamladıklarını listende işaretle." },
];

export function References() {
  return (
    <Section id="senaryolar" title="Örnek kullanım senaryoları">
      <ul className="grid gap-4 md:grid-cols-3">
        {SCENARIOS.map(({ icon: Icon, who, text }) => (
          <li key={who} className="rounded-2xl border border-border bg-card p-6 transition-[border-color,transform] duration-300 hover:border-primary/45 motion-safe:hover:-translate-y-1">
            <Icon size={20} className="text-primary" aria-hidden="true" />
            <h3 className="mt-4 font-semibold">{who}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Github size={16} aria-hidden="true" />
        <span>Web Programlama dersi kapsamında geliştirildi.</span>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary">Projeyi GitHub’da gör</a>
      </p>
    </Section>
  );
}
