/**
 * ui.tsx — primitivas de interface do app (rótulos, campos, cartões).
 * Sem dependência externa de componentes: tudo é HTML + Tailwind, com
 * foco visível e contraste AA na paleta bordô.
 */
import type { ReactNode } from 'react';

export function SectionTitle({ index, title, children }: { index: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-4">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-2xl font-bold text-wine-300" aria-hidden="true">
          {index}
        </span>
        <h2 className="font-display text-xl font-bold text-wine-900 sm:text-2xl">{title}</h2>
      </div>
      {children ? <p className="mt-1 text-sm text-ink-soft">{children}</p> : null}
      <div className="rule-double mt-3" aria-hidden="true" />
    </div>
  );
}

export function Field({ label, hint, children, error }: { label: string; hint?: string; children: ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-wine-900">{label}</span>
      {hint ? <span className="mt-0.5 block text-xs text-ink-faint">{hint}</span> : null}
      <span className="mt-1.5 block">{children}</span>
      {error ? (
        <span role="alert" className="mt-1 block text-xs font-semibold text-wine-700">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export const inputClassName =
  'w-full rounded-lg border border-wine-200 bg-white px-3 py-2 text-base text-ink shadow-sm outline-none placeholder:text-ink-faint focus:border-wine-700 focus:ring-2 focus:ring-wine-200';

export const selectClassName = inputClassName;

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-wine-200 bg-card p-5 shadow-[0_1px_0_rgba(107,29,58,0.08),0_8px_24px_rgba(43,10,20,0.06)] sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function WarningBanner({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="rounded-xl border border-gold-600/40 bg-gold-100 px-4 py-3 text-sm leading-relaxed text-wine-950"
    >
      <strong className="font-display">Atenção — simulação educativa.</strong> {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg bg-wine-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-wine-900 focus:outline-none focus:ring-2 focus:ring-wine-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="rounded-lg border border-wine-300 bg-white px-4 py-2 text-sm font-semibold text-wine-800 transition hover:bg-wine-50 focus:outline-none focus:ring-2 focus:ring-wine-200"
    >
      {children}
    </button>
  );
}
