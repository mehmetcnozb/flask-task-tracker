export interface AuthErrors {
  username?: string;
  password?: string;
  password2?: string;
}

export function validateUsername(v: string): string | undefined {
  const u = v.trim();
  if (!u) return "Kullanıcı adı zorunludur.";
  if (u.length < 3 || u.length > 50) return "Kullanıcı adı 3 ile 50 karakter arasında olmalıdır.";
  return undefined;
}

export function validatePassword(v: string, min = 6): string | undefined {
  if (!v) return "Şifre zorunludur.";
  if (v.length < min) return `Şifre en az ${min} karakter olmalıdır.`;
  return undefined;
}

function compact(e: AuthErrors): AuthErrors {
  const out: AuthErrors = {};
  if (e.username) out.username = e.username;
  if (e.password) out.password = e.password;
  if (e.password2) out.password2 = e.password2;
  return out;
}

export function validateLogin(username: string, password: string): AuthErrors {
  const u = validateUsername(username);
  const p = password ? undefined : "Şifre zorunludur.";
  return compact({ ...(u ? { username: u } : {}), ...(p ? { password: p } : {}) });
}

export function validateRegister(username: string, password: string, password2: string): AuthErrors {
  const u = validateUsername(username);
  const p = validatePassword(password);
  const p2 = !password2 ? "Şifre tekrarı zorunludur." : password2 !== password ? "Şifreler eşleşmiyor." : undefined;
  return compact({
    ...(u ? { username: u } : {}),
    ...(p ? { password: p } : {}),
    ...(p2 ? { password2: p2 } : {}),
  });
}
