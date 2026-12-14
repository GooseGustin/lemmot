import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)} />;
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="bar grow" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
      <span style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

export function Ring({ value, size = 52, stroke = 5, color = 'var(--grn)', children, label }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode; label: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg role="img" aria-label={label} width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sunk)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * Math.min(1, value)} ${c}`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', font: '600 12px var(--sans)' }}>{children}</div>
    </div>
  );
}

let pushToast: ((m: string) => void) | null = null;
export const toast = (m: string) => pushToast?.(m);
export function ToastHost() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    pushToast = (m) => { setMsg(m); clearTimeout(t); t = setTimeout(() => setMsg(''), 2600); };
    return () => { pushToast = null; clearTimeout(t); };
  }, []);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}

export function OfflineBanner() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return <div className="banner banner--info" role="status"><span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--ind)' }} />You're offline. Downloaded lessons still work.</div>;
}

export function BackLink({ onClick, label }: { onClick: () => void; label: string }) {
  return <button className="link-btn" style={{ color: 'var(--tx2)', fontWeight: 500, alignSelf: 'flex-start' }} onClick={onClick}><Icon name="left" size={20} />{label}</button>;
}

export function UnitArt({ size = 72 }: { size?: number }) {
  return (
    <div aria-hidden="true" style={{ width: size, height: size, borderRadius: 14, background: 'var(--goldBg)', overflow: 'hidden', flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 72 72"><circle cx="52" cy="20" r="8" fill="var(--gold)" /><path d="M0 60 L22 30 L38 50 L50 38 L72 60 V72 H0z" fill="var(--lat)" /><path d="M0 72 L18 52 L34 66 L44 58 L72 72z" fill="var(--grn)" /></svg>
    </div>
  );
}
