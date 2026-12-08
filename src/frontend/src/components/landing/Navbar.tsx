import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "../layout/Logo";
import { btn } from "../layout/ui";

const LINKS = [
  { href: "/#ozellikler", label: "Özellikler" },
  { href: "/#nasil-calisir", label: "Nasıl çalışır" },
  { href: "/#sss", label: "SSS" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <nav aria-label="Ana menü" className="container-page flex h-16 items-center justify-between gap-4">
        <Logo onNavigate={close} />
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">{l.label}</a>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 md:flex">
          <a href="/giris" className={`${btn.base} ${btn.ghost}`}>Giriş yap</a>
          <a href="/demo" className={`${btn.base} ${btn.primary}`}>Demoyu aç</a>
        </div>
        <button
          ref={toggle}
          type="button"
          className={`${btn.base} ${btn.ghost} w-11 px-0 md:hidden`}
          aria-expanded={open}
          aria-controls="mobil-menu"
          aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </nav>
      <div id="mobil-menu" hidden={!open} className="border-t border-border bg-background md:hidden">
        <ul className="container-page flex flex-col gap-1 py-3">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <a href={href} onClick={close} className="flex min-h-12 items-center rounded-lg px-3 text-base text-foreground hover:bg-secondary">{label}</a>
            </li>
          ))}
          <li className="mt-2 grid grid-cols-2 gap-2">
            <a href="/giris" onClick={close} className={`${btn.base} ${btn.outline}`}>Giriş yap</a>
            <a href="/demo" onClick={close} className={`${btn.base} ${btn.primary}`}>Demoyu aç</a>
          </li>
        </ul>
      </div>
    </header>
  );
}
