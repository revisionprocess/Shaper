import { useEffect, useRef, useState, type ReactNode } from 'react';
import { create } from 'zustand';

/* --------------------------------- buttons -------------------------------- */

export function IconButton(props: {
  icon: ReactNode;
  label: string;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  active?: boolean;
  disabledReason?: string;
  className?: string;
}) {
  const tip = props.disabled && props.disabledReason ? props.disabledReason : props.shortcut ? `${props.label}  ${props.shortcut}` : props.label;
  return (
    <button
      type="button"
      className={`icon-btn ${props.active ? 'is-active' : ''} ${props.className ?? ''}`}
      aria-label={props.label}
      aria-pressed={props.active}
      data-tip={tip}
      onClick={props.onClick}
      disabled={props.disabled}
    >
      {props.icon}
    </button>
  );
}

/* ------------------------------- number field ------------------------------ */

/**
 * Numeric input that commits on Enter/blur, reverts on Escape, and steps with
 * the arrow keys (Shift = ×10). `value` null shows an empty "mixed" field.
 */
export function NumberField(props: {
  label: string;
  value: number | null;
  onCommit: (v: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  decimals?: number;
  tip?: string;
  disabled?: boolean;
  placeholder?: string;
}) {
  const { value, decimals = 0 } = props;
  const fmt = (v: number | null) => (v === null ? '' : String(Math.round(v * 10 ** decimals) / 10 ** decimals));
  const [text, setText] = useState(fmt(value));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(fmt(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const clamp = (v: number) => Math.min(props.max ?? Infinity, Math.max(props.min ?? -Infinity, v));
  const commit = (raw: string) => {
    const v = parseFloat(raw);
    if (Number.isFinite(v)) {
      const c = clamp(v);
      props.onCommit(c);
      setText(fmt(c));
    } else setText(fmt(value));
  };
  return (
    <label className="num-field" data-tip={props.tip}>
      <span className="num-label">{props.label}</span>
      <input
        type="text"
        inputMode="decimal"
        value={text}
        placeholder={props.placeholder ?? (value === null ? 'Mixed' : '')}
        disabled={props.disabled}
        aria-label={props.tip ?? props.label}
        onFocus={(e) => {
          focused.current = true;
          e.currentTarget.select();
        }}
        onBlur={(e) => {
          focused.current = false;
          if (e.currentTarget.value !== fmt(value)) commit(e.currentTarget.value);
        }}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit(text);
            e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            setText(fmt(value));
            e.currentTarget.blur();
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const base = parseFloat(text);
            const cur = Number.isFinite(base) ? base : (value ?? 0);
            const step = (props.step ?? 1) * (e.shiftKey ? 10 : 1) * (e.key === 'ArrowUp' ? 1 : -1);
            commit(String(cur + step));
          }
        }}
      />
      {props.suffix && <span className="num-suffix">{props.suffix}</span>}
    </label>
  );
}

/* ---------------------------------- toggle --------------------------------- */

export function Switch(props: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.checked}
      aria-label={props.label}
      className={`switch ${props.checked ? 'on' : ''}`}
      disabled={props.disabled}
      onClick={() => props.onChange(!props.checked)}
    >
      <span />
    </button>
  );
}

/* --------------------------------- tooltips -------------------------------- */

/** One global tooltip for every element with a data-tip attribute. */
export function TooltipLayer() {
  const [tip, setTip] = useState<{ text: string; x: number; y: number; below: boolean } | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    let current: Element | null = null;
    const over = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-tip]') ?? null;
      if (el === current) return;
      current = el;
      window.clearTimeout(timer);
      setTip(null);
      const text = el?.getAttribute('data-tip');
      if (!el || !text) return;
      timer = window.setTimeout(() => {
        const r = el.getBoundingClientRect();
        const below = r.top < 60;
        setTip({ text, x: r.left + r.width / 2, y: below ? r.bottom + 6 : r.top - 6, below });
      }, 450);
    };
    const hide = () => {
      window.clearTimeout(timer);
      current = null;
      setTip(null);
    };
    document.addEventListener('mouseover', over);
    document.addEventListener('pointerdown', hide);
    document.addEventListener('keydown', hide);
    return () => {
      document.removeEventListener('mouseover', over);
      document.removeEventListener('pointerdown', hide);
      document.removeEventListener('keydown', hide);
    };
  }, []);
  if (!tip) return null;
  const left = Math.min(Math.max(tip.x, 90), window.innerWidth - 90);
  return (
    <div className={`tooltip ${tip.below ? 'below' : ''}`} style={{ left, top: tip.y }} role="tooltip">
      {tip.text}
    </div>
  );
}

/* ---------------------------------- modal ---------------------------------- */

export function Modal(props: { title: string; onClose: () => void; children: ReactNode; width?: number; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    (ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current?.querySelector<HTMLElement>('button, input'))?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        props.onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && props.onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={props.title} ref={ref} style={{ width: props.width ?? 420 }}>
        <div className="modal-head">{props.title}</div>
        <div className="modal-body">{props.children}</div>
        {props.footer && <div className="modal-foot">{props.footer}</div>}
      </div>
    </div>
  );
}

/* --------------------------- confirm dialog service ------------------------- */

interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}
export const useDialogs = create<{ confirm: ConfirmRequest | null; open: string | null; setOpen: (o: string | null) => void }>((set) => ({
  confirm: null,
  open: null,
  setOpen: (open) => set({ open }),
}));

export function confirmAction(opts: Omit<ConfirmRequest, 'resolve'>): Promise<boolean> {
  return new Promise((resolve) => useDialogs.setState({ confirm: { ...opts, resolve } }));
}

export function ConfirmHost() {
  const req = useDialogs((s) => s.confirm);
  if (!req) return null;
  const done = (ok: boolean) => {
    useDialogs.setState({ confirm: null });
    req.resolve(ok);
  };
  return (
    <Modal
      title={req.title}
      onClose={() => done(false)}
      footer={
        <>
          <button className="btn" onClick={() => done(false)}>
            Cancel
          </button>
          <button className={`btn ${req.danger ? 'btn-danger' : 'btn-primary'}`} data-autofocus onClick={() => done(true)}>
            {req.confirmLabel}
          </button>
        </>
      }
    >
      <p className="modal-text">{req.message}</p>
    </Modal>
  );
}
