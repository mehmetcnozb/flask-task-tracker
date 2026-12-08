import { btn } from "../layout/ui";
import { ProductPreview } from "./ProductPreview";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="bg-hero-glow pointer-events-none absolute inset-0" />
      <div className="container-page relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Görevlerini planla.<br />
            <span className="text-primary">Gününü yönet.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Ödevlerini, projelerini ve günlük işlerini tek listede topla. Öncelik ve son tarih belirle,
            gecikenleri gör ve bitenleri işaretle.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/demo" className={`${btn.base} ${btn.primary} h-12 px-6 text-base`}>Demoyu aç</a>
            <a href="/#nasil-calisir" className={`${btn.base} ${btn.outline} h-12 px-6 text-base`}>Nasıl çalışır?</a>
          </div>
        </div>
        <ProductPreview />
      </div>
    </section>
  );
}
