// Shared utilities
import { translations } from './translations.js';
import { currentLanguage } from './state.js';
import { scheduleToastDismiss as scheduleToastTimer } from './fx/toast-timer.js';

export {
  APP_LOCALE_MAP,
  formatLocaleDate,
  formatLocaleNumber,
  formatLocalePercent,
  resolveIntlLocale,
} from './locale-format.js';

export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function cssToken(value, fallback = 'unknown') {
  const token = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return token || fallback;
}

export function appT(key, vars = {}) {
  let s = (translations[currentLanguage] || translations.en)[key] || translations.en[key] || key;
  Object.entries(vars).forEach(([k, v]) => {
    s = s.replaceAll(`{${k}}`, String(v));
  });
  return s;
}

export function debounce(fn, wait = 180) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

// Toast spring motion (17.0.1) loads after boot so it never delays the first
// paint. Until it arrives, or when it cannot load, toasts use the stylesheet's
// plain fade exactly as before.
let toastMotion = null;
let toastMotionRequested = false;

function requestToastMotion() {
  if (toastMotionRequested) return;
  toastMotionRequested = true;
  import('./fx/interface-polish.js').then(
    (module) => {
      toastMotion = module;
    },
    () => {}
  );
}

function prepareToastContainer(container) {
  // Toasts are status messages: let assistive technology announce them
  // without moving focus. Pages can still set their own role.
  if (!container.hasAttribute('role')) container.setAttribute('role', 'status');
  if (!container.hasAttribute('aria-live')) container.setAttribute('aria-live', 'polite');
}

export function dismissToast(toast) {
  if (!toast?.isConnected) return;
  if (toastMotion?.leaveToast(toast)) return;
  toast.style.animation = 'toast-in 0.3s ease reverse both';
  window.setTimeout(() => toast.remove(), 300);
}

// The dismiss countdown pauses while a toast is hovered or focused.
export function scheduleToastDismiss(toast, duration) {
  return scheduleToastTimer(toast, duration, dismissToast);
}

export function appendToast(container, toast) {
  prepareToastContainer(container);
  if (toastMotion) toastMotion.addToast(container, toast);
  else container.appendChild(toast);
}

export function installShowToast() {
  window.showToast = function showToast(msg, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${cssToken(type, 'info')}`;
    toast.textContent = msg;
    appendToast(container, toast);
    scheduleToastDismiss(toast, duration);
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(requestToastMotion, { timeout: 4000 });
  } else {
    window.setTimeout(requestToastMotion, 1200);
  }
}

export function isLocalDevHost() {
  const host = String(globalThis?.location?.hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host)
  );
}
