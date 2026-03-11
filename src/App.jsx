import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
//  CONFIG
// ============================================================
const API_BASE = "http://127.0.0.1:8000";

// ============================================================
//  API HELPERS
// ============================================================
const apiCall = async (endpoint, options = {}, token = null) => {
  const headers = { ...options.headers };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
  return data;
};

// ============================================================
//  DESIGN TOKENS  (dark theme matching screenshots)
// ============================================================
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:        #0d0f14;
    --bg2:       #13161e;
    --bg3:       #1a1e28;
    --border:    rgba(255,255,255,0.07);
    --border2:   rgba(255,255,255,0.12);
    --text:      #e8eaf0;
    --text2:     #8b91a8;
    --text3:     #555d77;
    --teal:      #00d4b8;
    --purple:    #7c5cf6;
    --grad:      linear-gradient(135deg, #00d4b8, #7c5cf6);
    --grad2:     linear-gradient(135deg, #0d0f14, #1a1e28);
    --danger:    #ff4d6d;
    --success:   #22c55e;
    --warn:      #f59e0b;
    --radius:    12px;
    --radius2:   8px;
    --shadow:    0 4px 24px rgba(0,0,0,0.4);
    --shadow2:   0 2px 12px rgba(0,0,0,0.3);
  }

  html, body, #root { height: 100%; font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); }

  h1,h2,h3,h4,h5 { font-family: 'Syne', sans-serif; }

  /* scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg2); }
  ::-webkit-scrollbar-thumb { background: var(--bg3); border-radius: 3px; }

  /* ---- LAYOUT ---- */
  .app-layout { display: flex; height: 100vh; overflow: hidden; }
  .sidebar {
    width: 220px; min-width: 220px; background: var(--bg2);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column; padding: 20px 12px;
  }
  .sidebar-logo {
    display: flex; align-items: center; gap: 10px;
    padding: 4px 8px 20px; font-family: 'Syne', sans-serif;
    font-size: 18px; font-weight: 700; color: var(--text);
  }
  .logo-icon {
    width: 36px; height: 36px; border-radius: 9px;
    background: var(--grad); display: flex; align-items: center;
    justify-content: center; font-size: 16px; font-weight: 800;
    color: #fff; font-family: 'Syne', sans-serif;
  }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 10px; border-radius: var(--radius2);
    cursor: pointer; font-size: 14px; color: var(--text2);
    transition: all 0.15s; user-select: none; position: relative;
    margin-bottom: 2px;
  }
  .nav-item:hover { background: var(--bg3); color: var(--text); }
  .nav-item.active { background: rgba(0,212,184,0.1); color: var(--teal); }
  .nav-item.active::after {
    content: ''; position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
    width: 6px; height: 6px; border-radius: 50%; background: var(--teal);
  }
  .nav-item.danger { color: var(--danger); }
  .nav-item.danger:hover { background: rgba(255,77,109,0.1); }
  .sidebar-bottom { margin-top: auto; }
  .main-content { flex: 1; overflow-y: auto; padding: 32px 36px; }
  .page-header { margin-bottom: 28px; }
  .page-header h1 { font-size: 26px; font-weight: 700; margin-bottom: 4px; }
  .page-header p { color: var(--text2); font-size: 14px; }

  /* ---- CARDS ---- */
  .card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px;
  }
  .card-grid { display: grid; gap: 16px; }
  .stat-card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px; position: relative; overflow: hidden;
  }
  .stat-card-icon {
    width: 44px; height: 44px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; margin-bottom: 12px;
  }
  .stat-card-value { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 700; }
  .stat-card-label { color: var(--text2); font-size: 13px; margin-top: 2px; }
  .stat-card-sub { color: var(--teal); font-size: 12px; margin-top: 4px; }
  .stat-arrow { position: absolute; top: 16px; right: 16px; color: var(--teal); font-size: 18px; }

  /* ---- BUTTONS ---- */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 9px 18px; border-radius: var(--radius2); font-size: 14px; font-weight: 500;
    cursor: pointer; transition: all 0.15s; border: none; font-family: 'DM Sans', sans-serif;
  }
  .btn-grad { background: var(--grad); color: #fff; }
  .btn-grad:hover { opacity: 0.88; transform: translateY(-1px); }
  .btn-outline {
    background: transparent; border: 1px solid var(--border2); color: var(--text);
  }
  .btn-outline:hover { background: var(--bg3); }
  .btn-danger { background: rgba(255,77,109,0.15); color: var(--danger); border: 1px solid rgba(255,77,109,0.3); }
  .btn-danger:hover { background: rgba(255,77,109,0.25); }
  .btn-sm { padding: 6px 13px; font-size: 13px; }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none !important; }
  .btn-full { width: 100%; }
  .btn-ghost { background: var(--bg3); color: var(--text); border: 1px solid var(--border); }
  .btn-ghost:hover { background: var(--bg); border-color: var(--border2); }

  /* ---- FORM ---- */
  .form-group { margin-bottom: 18px; }
  .form-label { font-size: 13px; font-weight: 500; color: var(--text2); margin-bottom: 6px; display: block; }
  .form-input {
    width: 100%; background: var(--bg3); border: 1px solid var(--border2);
    border-radius: var(--radius2); padding: 10px 12px; color: var(--text);
    font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none;
    transition: border-color 0.15s;
  }
  .form-input:focus { border-color: var(--teal); }
  .form-input::placeholder { color: var(--text3); }
  select.form-input { cursor: pointer; }
  .input-icon-wrap { position: relative; }
  .input-icon-wrap .icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--text3); font-size: 16px; }
  .input-icon-wrap .form-input { padding-left: 36px; }
  .input-icon-wrap .eye-btn { position: absolute; right: 11px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text3); cursor: pointer; font-size: 16px; }

  /* ---- AUTH LAYOUT ---- */
  .auth-layout { display: flex; height: 100vh; }
  .auth-left { flex: 0 0 52%; padding: 48px; display: flex; flex-direction: column; }
  .auth-right {
    flex: 1; background: var(--bg2);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    border-left: 1px solid var(--border);
  }
  .auth-right h2 { font-size: 28px; font-weight: 700; text-align: center; margin-bottom: 10px; }
  .auth-right h2 span { background: var(--grad); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .auth-right p { color: var(--text2); text-align: center; font-size: 14px; max-width: 300px; }
  .auth-back { display: flex; align-items: center; gap: 6px; color: var(--text2); font-size: 14px; cursor: pointer; margin-bottom: 32px; }
  .auth-back:hover { color: var(--text); }
  .auth-form-wrap { max-width: 420px; }
  .auth-form-wrap h2 { font-size: 24px; margin-bottom: 6px; }
  .auth-form-wrap p { color: var(--text2); font-size: 14px; margin-bottom: 28px; }
  .auth-link { color: var(--teal); cursor: pointer; text-decoration: none; }
  .auth-link:hover { text-decoration: underline; }
  .auth-footer { margin-top: 18px; text-align: center; font-size: 13px; color: var(--text2); }

  /* ---- TOAST ---- */
  .toast-container { position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; }
  .toast {
    padding: 12px 18px; border-radius: var(--radius2); font-size: 14px; font-weight: 500;
    max-width: 340px; box-shadow: var(--shadow); animation: slideIn 0.2s ease;
  }
  .toast.success { background: #14532d; border: 1px solid #22c55e; color: #86efac; }
  .toast.error { background: #450a0a; border: 1px solid #ef4444; color: #fca5a5; }
  .toast.info { background: #0c1a2e; border: 1px solid var(--teal); color: var(--teal); }
  @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }

  /* ---- WAVEFORM ---- */
  .waveform-bars { display: flex; align-items: center; gap: 3px; height: 60px; }
  .wave-bar {
    width: 4px; border-radius: 2px;
    background: var(--grad); animation: wave 0.8s ease-in-out infinite alternate;
  }
  @keyframes wave {
    from { transform: scaleY(0.2); }
    to { transform: scaleY(1); }
  }

  /* ---- BADGE ---- */
  .badge {
    display: inline-flex; align-items: center; padding: 2px 8px;
    border-radius: 20px; font-size: 11px; font-weight: 600;
  }
  .badge-hot { background: rgba(239,68,68,0.15); color: #f87171; }
  .badge-warm { background: rgba(245,158,11,0.15); color: #fbbf24; }
  .badge-cold { background: rgba(99,102,241,0.15); color: #818cf8; }
  .badge-success { background: rgba(34,197,94,0.15); color: #4ade80; }
  .badge-pending { background: rgba(245,158,11,0.15); color: #fbbf24; }

  /* ---- TABS ---- */
  .tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
  .tab {
    padding: 10px 18px; font-size: 14px; font-weight: 500; cursor: pointer;
    color: var(--text2); border-bottom: 2px solid transparent; margin-bottom: -1px;
    transition: all 0.15s;
  }
  .tab.active { color: var(--teal); border-bottom-color: var(--teal); }
  .tab:hover:not(.active) { color: var(--text); }

  /* ---- QUICK ACTIONS ---- */
  .quick-action {
    display: flex; align-items: center; justify-content: space-between;
    padding: 13px 14px; border-radius: var(--radius2); background: var(--bg3);
    border: 1px solid var(--border); cursor: pointer; transition: all 0.15s;
    margin-bottom: 8px; font-size: 14px; font-weight: 500;
  }
  .quick-action:first-child { background: var(--grad); border-color: transparent; color: #fff; }
  .quick-action:hover:not(:first-child) { background: var(--bg2); border-color: var(--border2); }

  /* ---- TABLE ---- */
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; padding: 10px 14px; color: var(--text2); font-weight: 500; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--border); }
  td { padding: 12px 14px; border-bottom: 1px solid var(--border); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: var(--bg3); }

  /* ---- RECORDING LIST ITEM ---- */
  .rec-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 0; border-bottom: 1px solid var(--border);
  }
  .rec-item:last-child { border-bottom: none; }
  .rec-icon { width: 36px; height: 36px; border-radius: 8px; background: rgba(0,212,184,0.1); display: flex; align-items: center; justify-content: center; color: var(--teal); font-size: 16px; flex-shrink: 0; }
  .rec-info { flex: 1; margin: 0 12px; }
  .rec-info h4 { font-size: 14px; font-weight: 500; }
  .rec-info p { font-size: 12px; color: var(--text2); margin-top: 2px; }
  .rec-duration { font-size: 13px; color: var(--text2); display: flex; align-items: center; gap: 4px; }

  /* ---- PLAN CARD ---- */
  .plan-card {
    border: 1px solid var(--border); border-radius: var(--radius);
    padding: 24px; cursor: pointer; transition: all 0.2s; position: relative;
  }
  .plan-card.popular { border-color: var(--teal); }
  .plan-card:hover { border-color: var(--border2); }
  .popular-badge {
    position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
    background: var(--grad); color: #fff; padding: 2px 12px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
  }
  .plan-name { font-size: 18px; font-weight: 600; margin-bottom: 6px; display: flex; align-items: center; gap: 8px; }
  .plan-price { font-family: 'Syne', sans-serif; font-size: 36px; font-weight: 800; margin-bottom: 4px; }
  .plan-price span { font-size: 14px; font-weight: 400; color: var(--text2); }
  .plan-desc { color: var(--text2); font-size: 13px; margin-bottom: 16px; }
  .plan-features { list-style: none; margin-bottom: 20px; }
  .plan-features li { font-size: 14px; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .plan-features li::before { content: '✓'; color: var(--teal); font-weight: 700; flex-shrink: 0; }

  /* ---- UPLOAD ZONE ---- */
  .upload-zone {
    border: 2px dashed var(--border2); border-radius: var(--radius);
    padding: 40px; text-align: center; cursor: pointer; transition: all 0.2s;
  }
  .upload-zone:hover, .upload-zone.drag-over { border-color: var(--teal); background: rgba(0,212,184,0.04); }
  .upload-zone h3 { font-size: 16px; font-weight: 600; margin-bottom: 6px; }
  .upload-zone p { color: var(--text2); font-size: 13px; }

  /* ---- LANDING ---- */
  .landing { min-height: 100vh; }
  .landing-nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 48px; border-bottom: 1px solid var(--border);
    position: sticky; top: 0; background: rgba(13,15,20,0.9);
    backdrop-filter: blur(12px); z-index: 100;
  }
  .nav-links { display: flex; gap: 28px; font-size: 14px; color: var(--text2); }
  .nav-links span { cursor: pointer; transition: color 0.15s; }
  .nav-links span:hover { color: var(--text); }
  .landing-hero {
    display: flex; flex-direction: column; align-items: center;
    padding: 100px 48px 80px; text-align: center; position: relative;
  }
  .hero-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 14px; border-radius: 20px;
    border: 1px solid rgba(0,212,184,0.3); background: rgba(0,212,184,0.08);
    color: var(--teal); font-size: 13px; margin-bottom: 28px;
  }
  .hero-title {
    font-family: 'Syne', sans-serif; font-size: 58px; font-weight: 800;
    line-height: 1.1; margin-bottom: 20px; max-width: 800px;
  }
  .hero-title span { background: var(--grad); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .hero-sub { color: var(--text2); font-size: 17px; max-width: 520px; margin-bottom: 36px; line-height: 1.6; }
  .hero-btns { display: flex; gap: 12px; }
  .hero-wave { margin-top: 56px; }

  /* ---- MISC ---- */
  .divider { height: 1px; background: var(--border); margin: 20px 0; }
  .flex { display: flex; }
  .flex-center { display: flex; align-items: center; justify-content: center; }
  .flex-between { display: flex; align-items: center; justify-content: space-between; }
  .gap-8 { gap: 8px; }
  .gap-12 { gap: 12px; }
  .text-sm { font-size: 13px; }
  .text-xs { font-size: 12px; }
  .text-muted { color: var(--text2); }
  .text-teal { color: var(--teal); }
  .text-danger { color: var(--danger); }
  .text-success { color: var(--success); }
  .mt-4 { margin-top: 4px; }
  .mt-8 { margin-top: 8px; }
  .mt-12 { margin-top: 12px; }
  .mt-16 { margin-top: 16px; }
  .mt-24 { margin-top: 24px; }
  .mb-12 { margin-bottom: 12px; }
  .mb-16 { margin-bottom: 16px; }
  .mb-20 { margin-bottom: 20px; }
  .fw-600 { font-weight: 600; }
  .spinner {
    width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.2);
    border-top-color: #fff; border-radius: 50%;
    animation: spin 0.7s linear infinite; display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .empty-state { text-align: center; padding: 60px 20px; }
  .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.3; }
  .empty-state h3 { font-size: 16px; font-weight: 600; margin-bottom: 6px; }
  .empty-state p { color: var(--text2); font-size: 14px; margin-bottom: 20px; }
  .analysis-section { margin-bottom: 24px; }
  .analysis-section h3 { font-size: 15px; font-weight: 600; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .info-row { display: flex; gap: 8px; margin-bottom: 8px; font-size: 14px; }
  .info-row strong { color: var(--text2); min-width: 120px; }
  .pill-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill { padding: 4px 10px; background: var(--bg3); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; }
  .current-plan-banner {
    background: linear-gradient(135deg, rgba(0,212,184,0.1), rgba(124,92,246,0.1));
    border: 1px solid rgba(0,212,184,0.2); border-radius: var(--radius);
    padding: 16px 20px; display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 24px;
  }
  .payment-hist-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 0; border-bottom: 1px solid var(--border);
  }
  .payment-hist-item:last-child { border-bottom: none; }
  .tip-item { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--text2); margin-bottom: 10px; }
  .tip-item::before { content: '✓'; color: var(--success); flex-shrink: 0; }
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center; z-index: 1000;
    backdrop-filter: blur(4px);
  }
  .modal {
    background: var(--bg2); border: 1px solid var(--border2);
    border-radius: 16px; padding: 28px; width: 100%; max-width: 480px;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
  }
  .modal h3 { font-size: 18px; font-weight: 700; margin-bottom: 6px; }
  .modal p { color: var(--text2); font-size: 14px; margin-bottom: 20px; }
  .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px; }
`;

// ============================================================
//  INJECT STYLES
// ============================================================
const StyleTag = () => (
  <style dangerouslySetInnerHTML={{ __html: styles }} />
);

// ============================================================
//  TOAST SYSTEM
// ============================================================
let toastSetterRef = null;
const toast = (msg, type = "info") => {
  if (toastSetterRef) toastSetterRef((prev) => [...prev, { msg, type, id: Date.now() }]);
};

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  toastSetterRef = setToasts;
  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => setToasts((p) => p.slice(1)), 3500);
    return () => clearTimeout(timer);
  }, [toasts]);
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
      ))}
    </div>
  );
};

// ============================================================
//  WAVEFORM ANIMATION
// ============================================================
const WaveForm = ({ bars = 24, animated = true }) => (
  <div className="waveform-bars" style={{ justifyContent: "center" }}>
    {Array.from({ length: bars }).map((_, i) => (
      <div
        key={i}
        className="wave-bar"
        style={{
          height: `${Math.sin(i * 0.6) * 25 + 30}px`,
          animationDelay: animated ? `${i * 0.04}s` : "0s",
          animationPlayState: animated ? "running" : "paused",
          opacity: animated ? 1 : 0.4,
        }}
      />
    ))}
  </div>
);

// ============================================================
//  ICONS (inline SVG strings)
// ============================================================
const Icon = ({ name, size = 18, color = "currentColor" }) => {
  const icons = {
    mic: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    ai: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
    voice: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>,
    payment: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    upload: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>,
    clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    arrow: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    arrowUp: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    eyeOff: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
    back: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    stop: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>,
    pause: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>,
    play: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
    save: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
    mail: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    file: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  };
  return icons[name] || null;
};

// ============================================================
//  MAIN APP
// ============================================================
export default function App() {
  const [page, setPage] = useState("landing"); // landing | auth | voice-upload | app
  const [authMode, setAuthMode] = useState("login"); // login | register | forgot
  const [token, setToken] = useState(() => localStorage.getItem("voiq_token") || null);
  const [currentNav, setCurrentNav] = useState("dashboard");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("voiq_user") || "null"); } catch { return null; }
  });

  useEffect(() => {
    if (token) setPage("app");
  }, []);

  const handleLogin = (tkn, userData) => {
    localStorage.setItem("voiq_token", tkn);
    localStorage.setItem("voiq_user", JSON.stringify(userData));
    setToken(tkn);
    setUser(userData);
    if (!userData.voice_uploaded) {
      setPage("voice-upload");
    } else {
      setPage("app");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("voiq_token");
    localStorage.removeItem("voiq_user");
    setToken(null);
    setUser(null);
    setPage("landing");
  };

  const navigate = (nav) => setCurrentNav(nav);

  const renderPage = () => {
    if (page === "landing") return <Landing onGetStarted={() => { setAuthMode("register"); setPage("auth"); }} onSignIn={() => { setAuthMode("login"); setPage("auth"); }} />;
    if (page === "auth") return <AuthPage mode={authMode} setMode={setAuthMode} onLogin={handleLogin} onBack={() => setPage("landing")} />;
    if (page === "voice-upload") return <VoiceUploadPage token={token} onContinue={() => setPage("app")} onSkip={() => setPage("app")} />;
    if (page === "app") return (
      <div className="app-layout">
        <Sidebar currentNav={currentNav} navigate={navigate} onLogout={handleLogout} user={user} />
        <div className="main-content">
          {currentNav === "dashboard" && <DashboardPage token={token} navigate={navigate} />}
          {currentNav === "analyze" && <AnalyzePage token={token} navigate={navigate} />}
          {currentNav === "results" && <ResultsPage token={token} />}
          {currentNav === "voice" && <UpdateVoicePage token={token} />}
          {currentNav === "payments" && <PaymentsPage token={token} />}
          {currentNav === "profile" && <ProfilePage token={token} user={user} />}
        </div>
      </div>
    );
  };

  return (
    <>
      <StyleTag />
      <ToastContainer />
      {renderPage()}
    </>
  );
}

// ============================================================
//  LANDING PAGE
// ============================================================
function Landing({ onGetStarted, onSignIn }) {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="flex flex-center gap-12">
          <div className="logo-icon">V</div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18 }}>VOIQ</span>
        </div>
        <div className="nav-links">
          <span>Features</span>
          <span>How it Works</span>
          <span>Pricing</span>
        </div>
        <div className="flex gap-8 flex-center">
          <button className="btn btn-outline btn-sm" onClick={onSignIn}>Sign In</button>
          <button className="btn btn-grad btn-sm" onClick={onGetStarted}>Get Started</button>
        </div>
      </nav>

      <div className="landing-hero">
        <div className="hero-badge">
          <Icon name="star" size={13} color="var(--teal)" /> AI-Powered Voice Intelligence
        </div>
        <h1 className="hero-title">
          Turn Conversations into{" "}
          <span>Intelligence</span>
        </h1>
        <p className="hero-sub">
          Record. Transcribe. Analyze. Extract Insights — Automatically with Voice AI.
        </p>
        <div className="hero-btns">
          <button className="btn btn-grad" style={{ padding: "12px 28px", fontSize: 15 }} onClick={onGetStarted}>
            Get Started Free <Icon name="arrow" size={16} />
          </button>
          <button className="btn btn-ghost" style={{ padding: "12px 28px", fontSize: 15 }}>
            Try Demo
          </button>
        </div>
        <div className="hero-wave" style={{ width: "100%", maxWidth: 500 }}>
          <WaveForm bars={28} />
          <div className="flex flex-center gap-12 mt-16">
            {["Recording...", "Analyzing...", "Done!"].map((s, i) => (
              <span key={i} style={{
                padding: "5px 14px", borderRadius: 20,
                background: "var(--bg2)", border: "1px solid var(--border)",
                fontSize: 13, color: "var(--text2)"
              }}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  AUTH PAGE
// ============================================================
function AuthPage({ mode, setMode, onLogin, onBack }) {
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === "register") {
        await apiCall("/register", { method: "POST", body: JSON.stringify({ full_name: form.full_name, email: form.email, password: form.password }) });
        toast("Account created! Please sign in.", "success");
        setMode("login");
      } else if (mode === "login") {
        const body = new URLSearchParams({ username: form.email, password: form.password });
        const res = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Login failed");
        toast("Welcome back!", "success");
        onLogin(data.access_token, { full_name: data.user, voice_uploaded: data.voice_uploaded });
      } else if (mode === "forgot") {
        await apiCall(`/forgot-password?email=${encodeURIComponent(form.email)}`, { method: "POST" });
        toast("Reset link sent to your email.", "success");
        setMode("login");
      }
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-left">
        <div className="auth-back" onClick={onBack}>
          <Icon name="back" size={16} /> Back to home
        </div>
        <div className="auth-form-wrap">
          <div className="flex flex-center gap-12 mb-20" style={{ justifyContent: "flex-start" }}>
            <div className="logo-icon">V</div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18 }}>VOIQ</span>
          </div>
          {mode === "login" && <>
            <h2>Welcome back</h2>
            <p>Enter your credentials to access your account</p>
          </>}
          {mode === "register" && <>
            <h2>Create your account</h2>
            <p>Start turning conversations into intelligence</p>
          </>}
          {mode === "forgot" && <>
            <h2>Reset password</h2>
            <p>Enter your email and we'll send a reset link</p>
          </>}

          {mode === "register" && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-icon-wrap">
                <span className="icon"><Icon name="user" size={15} /></span>
                <input className="form-input" placeholder="John Doe" value={form.full_name} onChange={(e) => set("full_name", e.target.value)} />
              </div>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="input-icon-wrap">
              <span className="icon"><Icon name="mail" size={15} /></span>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
            </div>
          </div>
          {mode !== "forgot" && (
            <div className="form-group">
              <div className="flex-between mb-4">
                <label className="form-label" style={{ margin: 0 }}>Password</label>
                {mode === "login" && <span className="auth-link text-sm" onClick={() => setMode("forgot")}>Forgot password?</span>}
              </div>
              <div className="input-icon-wrap">
                <span className="icon"><Icon name="save" size={15} /></span>
                <input className="form-input" type={showPass ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={(e) => set("password", e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />
                <button className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  <Icon name={showPass ? "eyeOff" : "eye"} size={16} />
                </button>
              </div>
            </div>
          )}

          <button className="btn btn-grad btn-full mt-8" onClick={handleSubmit} disabled={loading} style={{ padding: "12px" }}>
            {loading ? <span className="spinner" /> : mode === "login" ? "Sign In" : mode === "register" ? "Continue" : "Send Reset Link"}
          </button>

          <div className="auth-footer">
            {mode === "login" && <>Don't have an account? <span className="auth-link" onClick={() => setMode("register")}>Sign up</span></>}
            {mode === "register" && <>Already have an account? <span className="auth-link" onClick={() => setMode("login")}>Sign in</span></>}
            {mode === "forgot" && <>Remember it? <span className="auth-link" onClick={() => setMode("login")}>Sign in</span></>}
          </div>
        </div>
      </div>
      <div className="auth-right">
        <h2>Turn Voice into <span>Insights</span></h2>
        <p>VOIQ helps you capture, transcribe, and analyze conversations automatically with AI.</p>
        <div style={{ marginTop: 32, width: 240 }}>
          <WaveForm bars={18} />
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  VOICE UPLOAD PAGE
// ============================================================
function VoiceUploadPage({ token, onContinue, onSkip }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);

  const handleUpload = async () => {
    if (!file) { toast("Please select a file first", "error"); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await apiCall("/upload-voice-sample", { method: "POST", body: fd }, token);
      toast("Voice sample uploaded!", "success");
      onContinue();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    await apiCall("/skip-voice-sample", { method: "POST" }, token).catch(() => {});
    onSkip();
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div className="auth-back mb-20" onClick={handleSkip}>
          <Icon name="back" size={16} /> Back to signup
        </div>
        <div className="flex flex-center gap-12 mb-20" style={{ justifyContent: "flex-start" }}>
          <div className="logo-icon">V</div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18 }}>VOIQ</span>
        </div>

        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "var(--grad)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 32 }}>
            <Icon name="mic" size={32} color="#fff" />
          </div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Upload Your Voice Sample</h2>
          <p className="text-muted">Help us personalize your experience with a voice sample</p>
        </div>

        <div
          className={`upload-zone ${drag ? "drag-over" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
          onClick={() => document.getElementById("voice-file-input").click()}
        >
          <Icon name="upload" size={32} color="var(--text3)" />
          <h3 className="mt-12">Drag and drop your voice file</h3>
          <p className="mt-4">or click to browse</p>
          {file && <p className="text-teal mt-8" style={{ fontSize: 14, fontWeight: 500 }}>✓ {file.name}</p>}
        </div>
        <input id="voice-file-input" type="file" accept="audio/*" style={{ display: "none" }} onChange={(e) => setFile(e.target.files[0])} />

        <div className="card mt-16" style={{ padding: 14 }}>
          <p className="text-muted text-sm">
            <strong style={{ color: "var(--text)" }}>Tip:</strong> A 10-30 second clear voice sample works best for personalization
          </p>
        </div>

        <div className="flex gap-12 mt-24">
          <button className="btn btn-ghost btn-full" onClick={handleSkip}>Skip for now</button>
          <button className="btn btn-grad btn-full" onClick={handleUpload} disabled={loading}>
            {loading ? <span className="spinner" /> : <>Continue <Icon name="arrow" size={16} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  SIDEBAR
// ============================================================
function Sidebar({ currentNav, navigate, onLogout, user }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "analyze", label: "Analyze Audio", icon: "mic" },
    { id: "results", label: "AI Results", icon: "ai" },
    { id: "voice", label: "Update Voice", icon: "voice" },
    { id: "payments", label: "Payments", icon: "payment" },
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">V</div>
        VOIQ
      </div>
      {navItems.map((n) => (
        <div key={n.id} className={`nav-item ${currentNav === n.id ? "active" : ""}`} onClick={() => navigate(n.id)}>
          <Icon name={n.icon} size={16} />
          {n.label}
        </div>
      ))}
      <div className="sidebar-bottom">
        <div className={`nav-item ${currentNav === "profile" ? "active" : ""}`} onClick={() => navigate("profile")}>
          <Icon name="user" size={16} /> Profile
        </div>
        <div className="nav-item danger" onClick={onLogout}>
          <Icon name="logout" size={16} /> Logout
        </div>
      </div>
    </aside>
  );
}

// ============================================================
//  DASHBOARD PAGE
// ============================================================
function DashboardPage({ token, navigate }) {
  const [data, setData] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [dash, rec] = await Promise.all([
          apiCall("/dashboard", {}, token),
          apiCall("/recordings/recent", {}, token),
        ]);
        setData(dash);
        setRecent(rec);
      } catch (e) {
        toast(e.message, "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  if (loading) return <div className="flex-center" style={{ height: "100%" }}><span className="spinner" /></div>;

  const stats = [
    { icon: "mic", color: "rgba(0,212,184,0.15)", iconColor: "var(--teal)", value: data?.total_recordings ?? 0, label: "Total Recordings", sub: `+${data?.recordings_this_week ?? 0} this week` },
    { icon: "file", color: "rgba(124,92,246,0.15)", iconColor: "var(--purple)", value: data?.last_analyzed?.time_ago ?? "None", label: "Last Analyzed", sub: data?.last_analyzed?.title },
    { icon: "bell", color: "rgba(245,158,11,0.15)", iconColor: "var(--warn)", value: data?.pending_reminders ?? 0, label: "Pending Reminders", sub: `${data?.due_today ?? 0} due today` },
    { icon: "payment", color: "rgba(0,212,184,0.12)", iconColor: "var(--teal)", value: data?.subscription?.plan ?? "Free", label: "Subscription", sub: data?.subscription?.expires ? `Renews ${new Date(data.subscription.expires).toLocaleDateString("en", { month: "short", day: "numeric" })}` : "Active" },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Welcome back!</h1>
        <p>Here's what's happening with your voice intelligence</p>
      </div>

      <div className="card-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginBottom: 24 }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-arrow"><Icon name="arrowUp" size={16} /></div>
            <div className="stat-card-icon" style={{ background: s.color, color: s.iconColor }}>
              <Icon name={s.icon} size={20} color={s.iconColor} />
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            {s.sub && <div className="stat-card-sub">{s.sub}</div>}
          </div>
        ))}
      </div>

      <div className="card-grid" style={{ gridTemplateColumns: "1fr 2fr" }}>
        <div className="card">
          <h3 className="fw-600 mb-16" style={{ fontFamily: "'Syne',sans-serif" }}>Quick Actions</h3>
          <div className="quick-action" onClick={() => navigate("analyze")}>
            <div className="flex flex-center gap-8"><Icon name="mic" size={16} /> Analyze New Audio</div>
            <Icon name="arrow" size={16} />
          </div>
          <div className="quick-action" onClick={() => navigate("results")}>
            <div className="flex flex-center gap-8"><Icon name="file" size={16} /> View AI Results</div>
            <Icon name="arrow" size={16} />
          </div>
          <div className="quick-action" onClick={() => navigate("voice")}>
            <div className="flex flex-center gap-8"><Icon name="voice" size={16} /> Update Voice Sample</div>
            <Icon name="arrow" size={16} />
          </div>
        </div>

        <div className="card">
          <div className="flex-between mb-16">
            <h3 className="fw-600" style={{ fontFamily: "'Syne',sans-serif" }}>Recent Recordings</h3>
            <span className="text-sm text-teal" style={{ cursor: "pointer" }} onClick={() => navigate("results")}>View all</span>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state" style={{ padding: "24px 0" }}>
              <div className="empty-icon"><Icon name="mic" size={40} color="var(--text3)" /></div>
              <p>No recordings yet. Start recording!</p>
            </div>
          ) : recent.map((r) => (
            <div key={r.id} className="rec-item">
              <div className="rec-icon"><Icon name="file" size={16} /></div>
              <div className="rec-info">
                <h4>{r.title}</h4>
                <p>{new Date(r.created_at).toLocaleDateString("en", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</p>
              </div>
              {r.duration && <div className="rec-duration"><Icon name="clock" size={13} /> {r.duration}</div>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ============================================================
//  ANALYZE AUDIO PAGE
// ============================================================
function AnalyzePage({ token, navigate }) {
  const [tab, setTab] = useState("live");
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [showSave, setShowSave] = useState(false);
  const [title, setTitle] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);

  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setShowSave(true);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
      setPaused(false);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
      toast("Recording started", "info");
    } catch {
      toast("Microphone access denied", "error");
    }
  };

  const stopRecording = () => {
    if (mediaRef.current) mediaRef.current.stop();
    clearInterval(timerRef.current);
    setRecording(false);
    setPaused(false);
  };

  const pauseRecording = () => {
    if (!mediaRef.current) return;
    if (paused) { mediaRef.current.resume(); clearInterval(timerRef.current); timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000); }
    else { mediaRef.current.pause(); clearInterval(timerRef.current); }
    setPaused(!paused);
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleSaveRecording = async () => {
    if (!title.trim()) { toast("Enter a recording name", "error"); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", new File([audioBlob], `${title}.webm`, { type: "audio/webm" }));
      fd.append("title", title);
      await apiCall("/analyze-audio", { method: "POST", body: fd }, token);
      toast("Recording analyzed and saved!", "success");
      setShowSave(false);
      setAudioBlob(null);
      setTitle("");
      navigate("results");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile) { toast("Select a file first", "error"); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("title", uploadFile.name.replace(/\.[^.]+$/, ""));
      await apiCall("/analyze-audio", { method: "POST", body: fd }, token);
      toast("Audio analyzed successfully!", "success");
      setUploadFile(null);
      navigate("results");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Analyze Audio</h1>
        <p>Record live audio or upload a file to transcribe and extract insights</p>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        <div className="tabs">
          <div className={`tab ${tab === "live" ? "active" : ""}`} onClick={() => setTab("live")}>
            <Icon name="mic" size={14} /> Record Live
          </div>
          <div className={`tab ${tab === "upload" ? "active" : ""}`} onClick={() => setTab("upload")}>
            <Icon name="upload" size={14} /> Upload File
          </div>
        </div>

        {tab === "live" && (
          <div style={{ textAlign: "center" }}>
            {!recording && !showSave && (
              <>
                <button className="btn btn-grad" style={{ padding: "12px 32px", fontSize: 15 }} onClick={startRecording}>
                  <Icon name="mic" size={18} /> Start Recording
                </button>
                <p className="text-muted text-sm mt-12">Click to start recording your audio</p>
              </>
            )}

            {recording && (
              <div>
                <WaveForm bars={24} animated={!paused} />
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 40, fontWeight: 700, margin: "12px 0 4px", letterSpacing: 2 }}>
                  {fmt(seconds)}
                </div>
                <p className="text-muted text-sm mb-16">{paused ? "Paused" : "Recording..."}</p>
                <div className="flex flex-center gap-12">
                  <button className="btn btn-ghost" onClick={pauseRecording}>
                    <Icon name={paused ? "play" : "pause"} size={16} /> {paused ? "Resume" : "Pause"}
                  </button>
                  <button className="btn btn-grad" onClick={stopRecording}>
                    <Icon name="stop" size={16} /> Stop
                  </button>
                </div>
              </div>
            )}

            {showSave && !recording && (
              <div style={{ textAlign: "left" }}>
                <h3 className="mb-12" style={{ fontFamily: "'Syne',sans-serif" }}>Save Recording</h3>
                <p className="text-muted text-sm mb-16">Duration: {fmt(seconds)}</p>
                <div className="form-group">
                  <input className="form-input" placeholder="Enter recording name..." value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSaveRecording()} />
                </div>
                <div className="flex gap-12">
                  <button className="btn btn-ghost" onClick={() => { setShowSave(false); setAudioBlob(null); }}>
                    <Icon name="close" size={15} /> Cancel
                  </button>
                  <button className="btn btn-grad" onClick={handleSaveRecording} disabled={uploading}>
                    {uploading ? <span className="spinner" /> : <><Icon name="save" size={15} /> Save & Analyze</>}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "upload" && (
          <div>
            <div
              className={`upload-zone ${drag ? "drag-over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) setUploadFile(f); }}
              onClick={() => document.getElementById("audio-file-input").click()}
            >
              <Icon name="upload" size={32} color="var(--text3)" />
              <h3 className="mt-12">Drop your audio file here</h3>
              <p className="mt-4">MP3, WAV, M4A, OGG, FLAC supported</p>
              {uploadFile && <p className="text-teal mt-8" style={{ fontSize: 14, fontWeight: 500 }}>✓ {uploadFile.name}</p>}
            </div>
            <input id="audio-file-input" type="file" accept="audio/*" style={{ display: "none" }} onChange={(e) => setUploadFile(e.target.files[0])} />
            <button className="btn btn-grad mt-16" onClick={handleFileUpload} disabled={uploading || !uploadFile}>
              {uploading ? <><span className="spinner" /> Analyzing...</> : <><Icon name="ai" size={16} /> Analyze with AI</>}
            </button>
          </div>
        )}

        <div className="divider" />
        <p className="text-muted text-sm flex flex-center gap-8">
          <span>💡</span> For best results, ensure clear audio with minimal background noise
        </p>
      </div>
    </>
  );
}

// ============================================================
//  AI RESULTS PAGE
// ============================================================
function ResultsPage({ token }) {
  const [recordings, setRecordings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [emailModal, setEmailModal] = useState(false);

  useEffect(() => {
    apiCall("/recordings", {}, token)
      .then((d) => setRecordings(d.recordings || []))
      .catch((e) => toast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [token]);

  const loadAnalysis = async (rec) => {
    setSelected(rec);
    setLoadingAnalysis(true);
    try {
      const d = await apiCall(`/recordings/${rec.id}`, {}, token);
      setAnalysis(d.analysis || {});
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const downloadCsv = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/reports/csv/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `recording_${id}_report.csv`; a.click();
      URL.revokeObjectURL(url);
      toast("CSV downloaded!", "success");
    } catch { toast("Download failed", "error"); }
  };

  const syncCrm = async (id, crmType = "hubspot") => {
    try {
      await apiCall("/crm/sync", { method: "POST", body: JSON.stringify({ recording_id: id, crm_type: crmType }) }, token);
      toast(`Synced to ${crmType}!`, "success");
    } catch (e) { toast(e.message, "error"); }
  };

  return (
    <>
      <div className="page-header">
        <h1>AI Results</h1>
        <p>Select a recording to view analysis</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20 }}>
        <div className="card" style={{ height: "fit-content" }}>
          <div className="flex-between mb-16">
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 15 }}>
              <Icon name="mic" size={15} color="var(--teal)" /> Your Recordings
            </h3>
            <button className="btn btn-outline btn-sm">New Recording</button>
          </div>

          {loading ? <div className="flex-center" style={{ padding: 24 }}><span className="spinner" /></div> :
            recordings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon name="mic" size={40} color="var(--text3)" /></div>
                <h3>No recordings yet</h3>
                <p>Start recording to see your audio files here</p>
                <button className="btn btn-grad btn-sm">
                  <Icon name="mic" size={14} /> Start Recording
                </button>
              </div>
            ) : recordings.map((r) => (
              <div key={r.id} className="rec-item" style={{ cursor: "pointer", padding: "12px 8px", borderRadius: 8, background: selected?.id === r.id ? "var(--bg3)" : "transparent" }}
                onClick={() => loadAnalysis(r)}>
                <div className="rec-icon"><Icon name="file" size={15} /></div>
                <div className="rec-info">
                  <h4 style={{ fontSize: 13 }}>{r.title}</h4>
                  <p>{new Date(r.created_at).toLocaleDateString()}</p>
                </div>
                {r.lead_temp && <span className={`badge badge-${r.lead_temp}`}>{r.lead_temp}</span>}
              </div>
            ))}
        </div>

        <div>
          {!selected ? (
            <div className="card empty-state" style={{ padding: 60 }}>
              <div className="empty-icon"><Icon name="ai" size={44} color="var(--text3)" /></div>
              <h3>Select a recording</h3>
              <p>Choose a recording from the left to view its AI analysis</p>
            </div>
          ) : loadingAnalysis ? (
            <div className="card flex-center" style={{ padding: 60 }}><span className="spinner" /></div>
          ) : (
            <div className="card">
              <div className="flex-between mb-20">
                <div>
                  <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20 }}>{selected.title}</h2>
                  <p className="text-muted text-sm mt-4">{new Date(selected.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-8">
                  <button className="btn btn-outline btn-sm" onClick={() => downloadCsv(selected.id)}>
                    <Icon name="download" size={14} /> CSV
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => setEmailModal(true)}>
                    <Icon name="mail" size={14} /> Email
                  </button>
                  <button className="btn btn-grad btn-sm" onClick={() => syncCrm(selected.id, "hubspot")}>
                    Sync CRM
                  </button>
                </div>
              </div>

              {analysis?.executive_summary && (
                <div className="analysis-section">
                  <h3>Executive Summary</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--text2)" }}>{analysis.executive_summary}</p>
                </div>
              )}

              {analysis?.opportunity_classification && (
                <div className="analysis-section">
                  <h3>Opportunity</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {[
                      ["Lead Temperature", <span className={`badge badge-${analysis.opportunity_classification.lead_temperature}`}>{analysis.opportunity_classification.lead_temperature}</span>],
                      ["Deal Probability", `${analysis.opportunity_classification.deal_probability}%`],
                      ["Expected Deal Size", analysis.opportunity_classification.expected_deal_size || "N/A"],
                      ["Decision Maker", analysis.opportunity_classification.decision_maker_name || "Not identified"],
                    ].map(([k, v]) => (
                      <div key={k} className="card" style={{ padding: "12px 14px" }}>
                        <div className="text-xs text-muted mb-4">{k}</div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {analysis?.leads_extracted?.length > 0 && (
                <div className="analysis-section">
                  <h3>Leads Extracted</h3>
                  {analysis.leads_extracted.map((lead, i) => (
                    <div key={i} className="card mb-12" style={{ padding: "14px 16px" }}>
                      <div className="flex-between mb-8">
                        <strong>{lead.name || "Unknown"}</strong>
                        <span className="text-muted text-sm">{lead.designation}</span>
                      </div>
                      {lead.company && <div className="info-row"><strong>Company</strong>{lead.company}</div>}
                      {lead.email && <div className="info-row"><strong>Email</strong>{lead.email}</div>}
                      {lead.phone && <div className="info-row"><strong>Phone</strong>{lead.phone}</div>}
                      {lead.pain_points?.length > 0 && (
                        <div className="mt-8">
                          <div className="text-xs text-muted mb-4">Pain Points</div>
                          <div className="pill-list">{lead.pain_points.map((p, j) => <span key={j} className="pill">{p}</span>)}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {analysis?.action_items?.length > 0 && (
                <div className="analysis-section">
                  <h3>Action Items</h3>
                  {analysis.action_items.map((item, i) => (
                    <div key={i} className="flex gap-12 mb-12" style={{ padding: "12px", background: "var(--bg3)", borderRadius: 8, border: "1px solid var(--border)" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--teal)", flexShrink: 0, marginTop: 5 }} />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{item.action}</div>
                        {item.description && <div className="text-muted text-sm mt-4">{item.description}</div>}
                        {item.due_date && <div className="text-sm" style={{ color: "var(--warn)", marginTop: 4 }}>{item.due_date}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {analysis?.transcript && (
                <div className="analysis-section">
                  <h3>Transcript</h3>
                  <div style={{ background: "var(--bg3)", borderRadius: 8, padding: 16, fontSize: 13, lineHeight: 1.8, color: "var(--text2)", maxHeight: 240, overflowY: "auto", whiteSpace: "pre-wrap" }}>
                    {analysis.transcript}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {emailModal && selected && (
        <EmailModal token={token} recordingId={selected.id} onClose={() => setEmailModal(false)} />
      )}
    </>
  );
}

// ============================================================
//  EMAIL MODAL
// ============================================================
function EmailModal({ token, recordingId, onClose }) {
  const [form, setForm] = useState({ recipient_email: "", recipient_name: "", tone: "consultative" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const generate = async () => {
    setLoading(true);
    try {
      const d = await apiCall("/email/generate-and-send", {
        method: "POST",
        body: JSON.stringify({ recording_id: recordingId, ...form }),
      }, token);
      setResult(d);
      toast("Email generated!", "success");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="flex-between mb-16">
          <h3>Generate Follow-up Email</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="close" size={14} /></button>
        </div>
        {!result ? (
          <>
            <div className="form-group">
              <label className="form-label">Recipient Email</label>
              <input className="form-input" placeholder="prospect@company.com" value={form.recipient_email} onChange={(e) => set("recipient_email", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Recipient Name</label>
              <input className="form-input" placeholder="John Doe" value={form.recipient_name} onChange={(e) => set("recipient_name", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Tone</label>
              <select className="form-input" value={form.tone} onChange={(e) => set("tone", e.target.value)}>
                <option value="consultative">Consultative</option>
                <option value="formal">Formal</option>
                <option value="founder style">Founder Style</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button className="btn btn-grad" onClick={generate} disabled={loading}>
                {loading ? <span className="spinner" /> : <><Icon name="mail" size={15} /> Generate & Send</>}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <div className="form-input" style={{ background: "var(--bg3)", minHeight: 38 }}>{result.subject}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Body</label>
              <div className="form-input" style={{ background: "var(--bg3)", whiteSpace: "pre-wrap", minHeight: 120, overflowY: "auto" }}>{result.body}</div>
            </div>
            <div className="flex-between mt-12">
              <span className={`badge ${result.status === "sent" ? "badge-success" : "badge-pending"}`}>{result.status}</span>
              <button className="btn btn-grad btn-sm" onClick={onClose}>Done</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================
//  UPDATE VOICE PAGE
// ============================================================
function UpdateVoicePage({ token }) {
  const [status, setStatus] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    apiCall("/voice-sample-status", {}, token).then(setStatus).catch(() => {});
  }, [token]);

  const handleUpdate = async () => {
    if (!file) { toast("Select a file first", "error"); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await apiCall("/upload-voice-sample", { method: "POST", body: fd }, token);
      toast("Voice sample updated!", "success");
      const s = await apiCall("/voice-sample-status", {}, token);
      setStatus(s);
      setFile(null);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Update Voice</h1>
        <p>Upload a new voice sample for improved transcription accuracy</p>
      </div>

      <div style={{ maxWidth: 640 }}>
        {status?.voice_uploaded && (
          <div className="card mb-20">
            <h3 className="mb-12" style={{ fontFamily: "'Syne',sans-serif", fontSize: 15 }}>Current Voice Sample</h3>
            <div className="flex flex-center gap-12" style={{ padding: "12px 14px", background: "var(--bg3)", borderRadius: 8, border: "1px solid var(--border)" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(0,212,184,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="mic" size={18} color="var(--teal)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>voice_sample_001.wav</div>
                <div className="text-muted text-xs">Uploaded successfully</div>
              </div>
              <button className="btn btn-ghost btn-sm"><Icon name="play" size={14} /></button>
            </div>
          </div>
        )}

        <div className="card mb-20">
          <h3 className="mb-12" style={{ fontFamily: "'Syne',sans-serif", fontSize: 15 }}>Upload New Voice Sample</h3>
          <div
            className={`upload-zone ${drag ? "drag-over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
            onClick={() => document.getElementById("voice-update-input").click()}
          >
            <Icon name="upload" size={28} color="var(--text3)" />
            <h3 className="mt-12">Drag and drop your voice sample</h3>
            <p className="mt-4">or click to browse your files</p>
            <p className="text-xs text-muted mt-8">30-60 seconds of clear speech recommended</p>
            {file && <p className="text-teal mt-8" style={{ fontSize: 14, fontWeight: 500 }}>✓ {file.name}</p>}
          </div>
          <input id="voice-update-input" type="file" accept="audio/*" style={{ display: "none" }} onChange={(e) => setFile(e.target.files[0])} />

          <button className="btn btn-grad btn-full mt-16" style={{ padding: 12 }} onClick={handleUpdate} disabled={loading || !file}>
            {loading ? <span className="spinner" /> : <><Icon name="mic" size={16} /> Update Voice Sample</>}
          </button>
        </div>

        <div className="card">
          <h3 className="mb-16" style={{ fontFamily: "'Syne',sans-serif", fontSize: 15 }}>Tips for a good voice sample</h3>
          {["Record in a quiet environment with minimal background noise", "Speak naturally at your normal pace and volume", "Include variety: questions, statements, different tones", "Aim for 30-60 seconds of continuous speech"].map((tip, i) => (
            <div key={i} className="tip-item">{tip}</div>
          ))}
        </div>
      </div>
    </>
  );
}

// ============================================================
//  PAYMENTS PAGE
// ============================================================
function PaymentsPage({ token }) {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);

  useEffect(() => {
    apiCall("/subscription", {}, token).then(setSub).catch((e) => toast(e.message, "error")).finally(() => setLoading(false));
  }, [token]);

  const initiatePayment = async (plan, months = 1) => {
    const prices = { Pro: 49900, Enterprise: 149900 };
    setUpgrading(plan);
    try {
      // Step 1: Create Razorpay order
      const order = await apiCall("/payment/create-order", {
        method: "POST",
        body: JSON.stringify({ amount: prices[plan], currency: "INR", plan }),
      }, token);

      // Step 2: Open Razorpay checkout
      if (typeof window.Razorpay === "undefined") {
        // Razorpay SDK not loaded — fall back to direct subscription upgrade for testing
        toast("Razorpay SDK not loaded. Upgrading directly (test mode).", "info");
        await apiCall("/subscription/upgrade", { method: "POST", body: JSON.stringify({ plan, months }) }, token);
        const updated = await apiCall("/subscription", {}, token);
        setSub(updated);
        toast(`Upgraded to ${plan}!`, "success");
        return;
      }

      const rzp = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: "VOIQ",
        description: `${plan} Plan`,
        handler: async (response) => {
          try {
            await apiCall("/payment/verify-payment", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan,
              }),
            }, token);
            await apiCall("/subscription/upgrade", { method: "POST", body: JSON.stringify({ plan, months }) }, token);
            const updated = await apiCall("/subscription", {}, token);
            setSub(updated);
            toast(`Successfully upgraded to ${plan}!`, "success");
          } catch (e) {
            toast(e.message, "error");
          }
        },
        theme: { color: "#00d4b8" },
      });
      rzp.open();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setUpgrading(null);
    }
  };

  const cancelSub = async () => {
    try {
      await apiCall("/subscription/cancel", { method: "POST" }, token);
      const updated = await apiCall("/subscription", {}, token);
      setSub(updated);
      toast("Subscription cancelled", "info");
    } catch (e) { toast(e.message, "error"); }
  };

  const plans = [
    { name: "Free", price: "$0", period: "/month", desc: "Perfect for trying VOIQ", features: ["5 recordings per month", "Basic transcription", "Limited AI analysis", "Email support"], icon: "⚡" },
    { name: "Pro", price: "$19", period: "/month", desc: "For professionals who need more", features: ["Unlimited recordings", "Advanced transcription", "Full AI analysis", "Contact extraction", "Smart reminders", "Priority support"], icon: "✨", popular: true },
    { name: "Enterprise", price: "$49", period: "/month", desc: "For teams and businesses", features: ["Everything in Pro", "Team collaboration", "API access", "Custom integrations", "Dedicated account manager", "SSO & advanced security"], icon: "👑" },
  ];

  if (loading) return <div className="flex-center" style={{ height: 200 }}><span className="spinner" /></div>;

  return (
    <>
      <div className="page-header">
        <h1>Payments & Subscription</h1>
        <p>Manage your subscription and billing</p>
      </div>

      {sub && sub.plan !== "Free" && (
        <div className="current-plan-banner mb-20">
          <div className="flex gap-12 flex-center">
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "var(--grad)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>✨</div>
            <div>
              <div style={{ fontWeight: 600 }}>{sub.plan} Plan</div>
              <div className="text-muted text-sm">Next billing date: {sub.expiry ? new Date(sub.expiry).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" }) : "N/A"}</div>
            </div>
          </div>
          <div className="flex gap-8">
            <button className="btn btn-outline btn-sm"><Icon name="payment" size={14} /> Change Plan</button>
            <button className="btn btn-danger btn-sm" onClick={cancelSub}>Cancel</button>
          </div>
        </div>
      )}

      <h3 className="mb-16" style={{ fontFamily: "'Syne',sans-serif" }}>Available Plans</h3>
      <div className="card-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 32 }}>
        {plans.map((p) => {
          const isCurrent = sub?.plan === p.name;
          return (
            <div key={p.name} className={`plan-card ${p.popular ? "popular" : ""}`}>
              {p.popular && <div className="popular-badge">Popular</div>}
              <div className="plan-name">{p.icon} {p.name}</div>
              <div className="plan-price">{p.price}<span>{p.period}</span></div>
              <div className="plan-desc">{p.desc}</div>
              <ul className="plan-features">
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              {isCurrent ? (
                <button className="btn btn-ghost btn-full" disabled>Current Plan</button>
              ) : p.name === "Free" ? (
                <button className="btn btn-ghost btn-full" onClick={cancelSub}>Upgrade →</button>
              ) : (
                <button className="btn btn-grad btn-full" onClick={() => initiatePayment(p.name)} disabled={upgrading === p.name}>
                  {upgrading === p.name ? <span className="spinner" /> : "Upgrade →"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="card mb-20">
        <div className="flex-between mb-16">
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16 }}>Payment Method</h3>
          <button className="btn btn-outline btn-sm">Update</button>
        </div>
        <div className="flex gap-12 flex-center" style={{ padding: "14px 16px", background: "var(--bg3)", borderRadius: 8, border: "1px solid var(--border)" }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(59,130,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="payment" size={18} color="#60a5fa" />
          </div>
          <div>
            <div style={{ fontWeight: 500 }}>•••• •••• •••• 4242</div>
            <div className="text-muted text-xs">Expires 12/25</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-16" style={{ fontFamily: "'Syne',sans-serif", fontSize: 16 }}>Payment History</h3>
        {[
          { id: "INV-2024-001", date: "Jan 5, 2024", amount: "$19.00" },
          { id: "INV-2023-012", date: "Dec 5, 2023", amount: "$19.00" },
          { id: "INV-2023-011", date: "Nov 5, 2023", amount: "$19.00" },
        ].map((inv) => (
          <div key={inv.id} className="payment-hist-item">
            <div className="flex gap-12 flex-center">
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(0,212,184,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="file" size={16} color="var(--teal)" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{inv.id}</div>
                <div className="text-muted text-xs">{inv.date}</div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 600 }}>{inv.amount}</div>
              <div className="text-success text-xs">Paid</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ============================================================
//  PROFILE PAGE
// ============================================================
function ProfilePage({ token, user }) {
  const [form, setForm] = useState({ full_name: user?.full_name || "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState(null);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    apiCall("/me", {}, token).then(setMe).catch(() => {});
  }, [token]);

  const handleUpdate = async () => {
    const body = {};
    if (form.full_name) body.full_name = form.full_name;
    if (form.email) body.email = form.email;
    if (form.password) body.password = form.password;
    setLoading(true);
    try {
      await apiCall("/update-profile", { method: "PUT", body: JSON.stringify(body) }, token);
      toast("Profile updated!", "success");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your account settings</p>
      </div>

      <div style={{ maxWidth: 520 }}>
        <div className="card mb-20">
          <div className="flex gap-16 flex-center mb-24">
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--grad)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: "#fff" }}>
              {(me?.full_name || user?.full_name || "U")[0].toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20 }}>{me?.full_name || user?.full_name}</h2>
              <p className="text-muted text-sm">{me?.email}</p>
              <p className="text-xs text-muted mt-4">Member since {me?.created_at ? new Date(me.created_at).toLocaleDateString() : "N/A"}</p>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" placeholder={me?.full_name || "Full name"} value={form.full_name} onChange={(e) => set("full_name", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder={me?.email || "Email"} value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" placeholder="Leave blank to keep current" value={form.password} onChange={(e) => set("password", e.target.value)} />
          </div>

          <button className="btn btn-grad" onClick={handleUpdate} disabled={loading}>
            {loading ? <span className="spinner" /> : "Save Changes"}
          </button>
        </div>

        <div className="card">
          <h3 className="mb-16" style={{ fontFamily: "'Syne',sans-serif", fontSize: 15 }}>Account Info</h3>
          <div className="info-row"><strong>Voice Sample</strong>{me?.voice_uploaded ? <span className="text-success">Uploaded</span> : <span className="text-muted">Not uploaded</span>}</div>
          <div className="info-row"><strong>Account ID</strong>#{me?.id}</div>
        </div>
      </div>
    </>
  );
}
