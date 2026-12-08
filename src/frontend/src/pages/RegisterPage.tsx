import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/layout/AuthShell";
import { BackendNotice } from "@/components/layout/BackendNotice";
import { FormField } from "@/components/layout/FormField";
import { btn } from "@/components/layout/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { validateRegister, type AuthErrors } from "@/lib/auth-validation";

export function RegisterPage() {
  const [v, setV] = useState({ username: "", password: "", password2: "" });
  const [errors, setErrors] = useState<AuthErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [unavailable, setUnavailable] = useState("");

  const update = (k: keyof typeof v, value: string) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (submitted) setErrors(validateRegister(next.username, next.password, next.password2));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validateRegister(v.username, v.password, v.password2);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setServerError("");
    setUnavailable("");
    try {
      await api.register(v.username.trim(), v.password, v.password2);
      window.location.assign("/giris?kayit=basarili");
    } catch (err) {
      if (err instanceof ApiError && err.isUnavailable) setUnavailable(err.message);
      else setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Kayıt ol"
      intro="Kişisel görev listeni oluşturmak için bir hesap aç."
      footer={<>Zaten hesabın var mı? <a href="/giris" className="font-medium text-primary hover:underline">Giriş yap</a></>}
    >
      {unavailable && <div className="mb-5"><BackendNotice message={unavailable} /></div>}
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField id="kayit-kullanici" label="Kullanıcı adı" autoComplete="username" value={v.username} error={errors.username} hint="3 ile 50 karakter arası." onChange={(e) => update("username", e.target.value)} />
        <FormField id="kayit-sifre" label="Şifre" type="password" autoComplete="new-password" value={v.password} error={errors.password} hint="En az 6 karakter." onChange={(e) => update("password", e.target.value)} />
        <FormField id="kayit-sifre2" label="Şifre tekrarı" type="password" autoComplete="new-password" value={v.password2} error={errors.password2} onChange={(e) => update("password2", e.target.value)} />
        {serverError && <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">{serverError}</p>}
        <button type="submit" disabled={busy} className={`${btn.base} ${btn.primary} w-full`}>{busy ? "Kaydediliyor…" : "Hesap oluştur"}</button>
      </form>
    </AuthShell>
  );
}
