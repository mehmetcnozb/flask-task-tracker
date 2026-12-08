import { FAQ } from "@/components/landing/FAQ";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { Navbar } from "@/components/landing/Navbar";
import { References } from "@/components/landing/References";
import { Workflow } from "@/components/landing/Workflow";

export function HomePage() {
  return (
    <>
      <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">İçeriğe geç</a>
      <Navbar />
      <main id="icerik" tabIndex={-1}>
        <Hero />
        <Features />
        <Workflow />
        <References />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
