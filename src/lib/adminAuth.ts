const HASH_KEY = 'annaju_admin_hash_v1';
const SESSION_KEY = 'annaju_admin_session_v1';
const FAIL_KEY = 'annaju_admin_fails_v1';

const SESSION_MS = 8 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 60 * 1000;

interface FailState {
  count: number;
  lockedUntil: number;
}

interface AdminSession {
  nonce: string;
  exp: number;
}

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function readFails(): FailState {
  try {
    const raw = sessionStorage.getItem(FAIL_KEY);
    if (!raw) return { count: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as FailState;
    return {
      count: Number(parsed.count) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

function writeFails(state: FailState) {
  sessionStorage.setItem(FAIL_KEY, JSON.stringify(state));
}

export function hasOwnerPassword(): boolean {
  try {
    return Boolean(localStorage.getItem(HASH_KEY));
  } catch {
    return false;
  }
}

export function lockoutRemainingMs(): number {
  const fails = readFails();
  return Math.max(0, fails.lockedUntil - Date.now());
}

export function passwordIssue(password: string): string | null {
  if (password.length < 8) return 'Use pelo menos 8 caracteres.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Inclua letras e ao menos um número.';
  }
  return null;
}

export async function createOwnerPassword(password: string): Promise<string | null> {
  const issue = passwordIssue(password);
  if (issue) return issue;
  if (hasOwnerPassword()) return 'O acesso do ateliê já foi criado neste navegador.';
  try {
    localStorage.setItem(HASH_KEY, await sha256(password));
    return null;
  } catch {
    return 'Não foi possível guardar a senha neste navegador.';
  }
}

export async function verifyOwnerPassword(
  password: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const remaining = lockoutRemainingMs();
  if (remaining > 0) {
    const seconds = Math.ceil(remaining / 1000);
    return {
      ok: false,
      message: `Muitas tentativas. Aguarde ${seconds}s para tentar de novo.`,
    };
  }

  const stored = localStorage.getItem(HASH_KEY);
  if (!stored) return { ok: false, message: 'Crie a senha de acesso antes de entrar.' };

  const ok = stored === (await sha256(password));
  if (!ok) {
    const fails = readFails();
    const count = fails.count + 1;
    if (count >= MAX_ATTEMPTS) {
      writeFails({ count: 0, lockedUntil: Date.now() + LOCK_MS });
      return {
        ok: false,
        message: 'Muitas tentativas. O acesso fica bloqueado por 1 minuto.',
      };
    }
    writeFails({ count, lockedUntil: 0 });
    const left = MAX_ATTEMPTS - count;
    return {
      ok: false,
      message: `Senha incorreta. ${left} tentativa${left === 1 ? '' : 's'} restante${left === 1 ? '' : 's'}.`,
    };
  }

  sessionStorage.removeItem(FAIL_KEY);
  const session: AdminSession = {
    nonce: crypto.randomUUID(),
    exp: Date.now() + SESSION_MS,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true };
}

export function isAdminSessionValid(): boolean {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw) as AdminSession;
    if (!session.nonce || !session.exp || session.exp < Date.now()) {
      sessionStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function endAdminSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function resetOwnerAccess() {
  localStorage.removeItem(HASH_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(FAIL_KEY);
}
