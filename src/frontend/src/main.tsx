import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { HomePage } from "./pages/HomePage";
import "./styles.css";

const DemoPage = lazy(() => import("./pages/DemoPage").then(({ DemoPage }) => ({ default: DemoPage })));
const PanelPage = lazy(() => import("./pages/PanelPage").then(({ PanelPage }) => ({ default: PanelPage })));
const LoginPage = lazy(() => import("./pages/LoginPage").then(({ LoginPage }) => ({ default: LoginPage })));
const RegisterPage = lazy(() => import("./pages/RegisterPage").then(({ RegisterPage }) => ({ default: RegisterPage })));

const path = window.location.pathname.replace(/\/+$/, "") || "/";
const titles: Record<string, string> = {
  "/demo": "Demo",
  "/panel": "Görev paneli",
  "/giris": "Giriş yap",
  "/kayit": "Kayıt ol",
};
if (titles[path]) document.title = `${titles[path]} | Görev Akışı`;

function App() {
  switch (path) {
    case "/":
      return <HomePage />;
    case "/demo":
      return <DemoPage />;
    case "/panel":
      return <PanelPage />;
    case "/giris":
      return <LoginPage registered={new URLSearchParams(window.location.search).get("kayit") === "basarili"} />;
    case "/kayit":
      return <RegisterPage />;
    default:
      return (
        <main className="container-page py-20">
          <h1 className="text-3xl font-semibold">Sayfa bulunamadı</h1>
          <a href="/" className="mt-4 inline-block text-primary underline">Ana sayfaya dön</a>
        </main>
      );
  }
}

const root = document.getElementById("root")!;
root.addEventListener("click", (event) => {
  if (event.detail !== 0 || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  if (!(event.target instanceof Element)) return;

  const control = event.target.closest("button:not(:disabled), a[href], summary");
  control?.animate(
    [
      { scale: "1", filter: "brightness(1)" },
      { scale: "0.96", filter: "brightness(1.13)", offset: 0.35 },
      { scale: "1", filter: "brightness(1)" },
    ],
    { duration: 180, easing: "ease-out" },
  );
}, { capture: true, passive: true });

createRoot(root).render(
  <StrictMode>
    <Suspense fallback={<p role="status" className="container-page py-12 text-muted-foreground">Sayfa yükleniyor…</p>}>
      <App />
    </Suspense>
  </StrictMode>,
);
