import { CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/layout/AuthShell";
import { BackendNotice } from "@/components/layout/BackendNotice";
import { FormField } from "@/components/layout/FormField";
import { btn } from "@/components/layout/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { validateLogin, type AuthErrors } from "@/lib/auth-validation";

export function LoginPage({ registered }: { registered: boolean }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [unavailable, setUnavailable] = useState("");

  const revalidate = (u: string, p: string) => submitted && setErrors(validateLogin(u, p));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validateLogin(username, password);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setServerError("");
    setUnavailable("");
    try {
      await api.login(username.trim(), password);
      window.location.assign("/panel");
    } catch (err) {
      if (err instanceof ApiError && err.isUnavailable) setUnavailable(err.message);
      else setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Giriş yap"
      intro="Görevlerine ulaşmak için hesabınla giriş yap."
      footer={<>Hesabın yok mu? <a href="/kayit" className="font-medium text-primary hover:underline">Kayıt ol</a></>}
    >
      {registered && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-lg bg-success/15 px-3 py-2 text-sm text-success">
          <CircleCheck size={16} aria-hidden="true" /> Kaydın oluşturuldu. Şimdi giriş yapabilirsin.
        </p>
      )}
      {unavailable && <div className="mb-5"><BackendNotice message={unavailable} /></div>}
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField id="giris-kullanici" label="Kullanıcı adı" autoComplete="username" value={username} error={errors.username}
          onChange={(e) => { setUsername(e.target.value); revalidate(e.target.value, password); }} />
        <FormField id="giris-sifre" label="Şifre" type="password" autoComplete="current-password" value={password} error={errors.password}
          onChange={(e) => { setPassword(e.target.value); revalidate(username, e.target.value); }} />
        {serverError && <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">{serverError}</p>}
        <button type="submit" disabled={busy} className={`${btn.base} ${btn.primary} w-full`}>{busy ? "Giriş yapılıyor…" : "Giriş yap"}</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Hesap açmadan denemek ister misin? <a href="/demo" className="text-foreground underline underline-offset-4">Demoyu aç</a>
      </p>
    </AuthShell>
  );
}
