import { Github } from "lucide-react";
import { Logo } from "../layout/Logo";
import { REPO_URL } from "../layout/ui";

const linkCls = "text-muted-foreground transition-colors hover:text-foreground";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">Kişisel görevlerini öncelik ve son tarihle düzenlemen için sade bir görev takipçisi.</p>
          <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="GitHub'da kaynak kodu" className="mt-4 inline-grid size-11 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground">
            <Github size={18} aria-hidden="true" />
          </a>
        </div>
        <nav aria-label="Hızlı bağlantılar">
          <h2 className="text-sm font-semibold">Hızlı bağlantılar</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href="/#ozellikler" className={linkCls}>Özellikler</a></li>
            <li><a href="/#nasil-calisir" className={linkCls}>Nasıl çalışır</a></li>
            <li><a href="/demo" className={linkCls}>Demo</a></li>
            <li><a href="/giris" className={linkCls}>Giriş yap</a></li>
            <li><a href="/kayit" className={linkCls}>Kayıt ol</a></li>
          </ul>
        </nav>
        <div>
          <h2 className="text-sm font-semibold">Proje</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href={REPO_URL} target="_blank" rel="noreferrer" className={linkCls}>Kaynak kod</a></li>
            <li><a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer" className={linkCls}>Geri bildirim gönder</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="container-page py-5 text-xs text-muted-foreground">© {new Date().getFullYear()} Görev Akışı. Tüm hakları saklıdır.</p>
      </div>
    </footer>
  );
}
