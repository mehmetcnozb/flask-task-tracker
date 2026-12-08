import { LoaderCircle, LogOut } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AuthShell } from "@/components/layout/AuthShell";
import { BackendNotice } from "@/components/layout/BackendNotice";
import { btn } from "@/components/layout/ui";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { api, ApiError, errorMessage, type User } from "@/lib/api";
import { serverTaskSource } from "@/lib/task-source";

export function PanelPage() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const toLogin = useCallback(() => window.location.replace("/giris"), []);

  useEffect(() => {
    let active = true;
    api.getSession().then(
      ({ user }) => { if (!active) return; if (user) setUser(user); else toLogin(); },
      (e) => { if (active) setError(e instanceof ApiError && e.isUnavailable ? e.message : errorMessage(e)); },
    );
    return () => { active = false; };
  }, [toLogin]);

  const signOut = async () => {
    setSigningOut(true);
    setError(null);
    try {
      await api.logout();
      window.location.assign("/");
    } catch (e) {
      setError(errorMessage(e));
      setSigningOut(false);
    }
  };

  if (error && !user) {
    return <AuthShell title="Görev paneli"><BackendNotice message={error} /></AuthShell>;
  }
  if (!user) {
    return (
      <p role="status" className="flex min-h-screen items-center justify-center gap-2 text-muted-foreground">
        <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Oturum kontrol ediliyor…
      </p>
    );
  }
  return (
    <TaskPanel
      source={serverTaskSource}
      title={`Merhaba, ${user.username}`}
      note="Görevlerin hesabına kaydedilir."
      actionError={error}
      onUnauthorized={toLogin}
      actions={
        <button type="button" onClick={signOut} disabled={signingOut} className={`${btn.base} ${btn.outline}`}>
          <LogOut size={16} aria-hidden="true" /> Çıkış yap
        </button>
      }
    />
  );
}
