import React, { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import {
  createOwnerPassword,
  hasOwnerPassword,
  passwordIssue,
  resetOwnerAccess,
  verifyOwnerPassword,
} from '../../lib/adminAuth';
import { fieldClass, labelClass, primaryBtnClass } from './ui';

export const AdminLogin: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'setup'>(hasOwnerPassword() ? 'login' : 'setup');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetPhrase, setResetPhrase] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      if (mode === 'setup') {
        if (password !== confirm) {
          setMessage('A confirmação não confere com a senha.');
          return;
        }
        const issue = await createOwnerPassword(password);
        if (issue) {
          setMessage(issue);
          return;
        }
        const session = await verifyOwnerPassword(password);
        if (!session.ok) {
          setMessage(session.message);
          return;
        }
        onSuccess();
        return;
      }
      const session = await verifyOwnerPassword(password);
      if (!session.ok) {
        setMessage(session.message);
        return;
      }
      onSuccess();
    } finally {
      setBusy(false);
    }
  };

  const resetAccess = () => {
    if (resetPhrase.trim().toUpperCase() !== 'REDEFINIR') {
      setMessage('Digite REDEFINIR para apagar a senha deste navegador.');
      return;
    }
    resetOwnerAccess();
    setPassword('');
    setConfirm('');
    setResetPhrase('');
    setResetOpen(false);
    setMode('setup');
    setMessage('Acesso redefinido. Crie uma nova senha.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-[16px] border border-[#EAE6DF] bg-white shadow-[0_18px_50px_rgba(43,43,43,0.06)]">
        <div className="h-1.5 bg-[#C81E1E]" />
        <div className="px-7 py-8 sm:px-9">
          <BrandLogo variant="crimson" />
          <p className="mt-5 text-[11px] font-semibold tracking-[0.22em] text-[#C5A059] uppercase">
            Painel do ateliê
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-medium text-[#2B2B2B]">
            {mode === 'setup' ? 'Criar acesso' : 'Entrar'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6E6E6E]">
            {mode === 'setup'
              ? 'Defina a senha da proprietária. Ela fica protegida por criptografia apenas neste navegador.'
              : 'Área reservada à proprietária da Annaju Closet.'}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="admin-password" className={labelClass}>
                Senha
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C5A059]" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${fieldClass} pl-10`}
                  required
                />
              </div>
              {mode === 'setup' && passwordIssue(password) && password.length > 0 && (
                <p className="mt-1.5 text-xs text-[#6E6E6E]">{passwordIssue(password)}</p>
              )}
            </div>

            {mode === 'setup' && (
              <div>
                <label htmlFor="admin-confirm" className={labelClass}>
                  Confirmar senha
                </label>
                <input
                  id="admin-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  className={fieldClass}
                  required
                />
              </div>
            )}

            {message && (
              <p className="rounded-[10px] border border-[#C5A059]/40 bg-[#FAFAFA] px-3.5 py-2.5 text-xs leading-relaxed text-[#2B2B2B]">
                {message}
              </p>
            )}

            <button type="submit" disabled={busy} className={`${primaryBtnClass} w-full`}>
              {busy ? 'Verificando…' : mode === 'setup' ? 'Criar e entrar' : 'Acessar painel'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-6 border-t border-[#EAE6DF] pt-4">
              <button
                type="button"
                onClick={() => setResetOpen((open) => !open)}
                className="text-xs text-[#6E6E6E] underline-offset-4 hover:text-[#C81E1E] hover:underline cursor-pointer"
              >
                Redefinir acesso neste navegador
              </button>
              {resetOpen && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs leading-relaxed text-[#6E6E6E]">
                    Isso apaga a senha salva neste aparelho. Digite REDEFINIR para confirmar.
                  </p>
                  <input
                    value={resetPhrase}
                    onChange={(event) => setResetPhrase(event.target.value)}
                    className={fieldClass}
                    placeholder="REDEFINIR"
                  />
                  <button type="button" onClick={resetAccess} className="text-xs font-semibold text-[#C81E1E] cursor-pointer">
                    Apagar senha
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
