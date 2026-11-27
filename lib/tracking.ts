'use client';

// ─── Client ID ────────────────────────────────────────────────────────────────
// Генерируем/читаем постоянный UUID для пользователя (аналог куки _ga в GA4)

const CLIENT_ID_KEY = 'adlight_cid';

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try {
      return crypto.randomUUID();
    } catch {
      // Fallback if crypto.randomUUID throws in insecure contexts
    }
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const getClientId = (): string => {
  if (typeof window === 'undefined') return '';
  try {
    let cid = localStorage.getItem(CLIENT_ID_KEY);
    if (!cid) {
      cid = generateUUID();
      localStorage.setItem(CLIENT_ID_KEY, cid);
    }
    return cid;
  } catch {
    // Safari Private Mode блокирует localStorage
    return generateUUID();
  }
};

// ─── Читаем куку _fbp / _fbc или fbclid из URL ────────────────────────────────
const getFbp = (): string => {
  if (typeof document === 'undefined') return '';
  try {
    const match = document.cookie.match(/(?:^|;\s*)_fbp=([^;]+)/);
    return match ? match[1] : '';
  } catch {
    return '';
  }
};

const getFbc = (): string => {
  if (typeof window === 'undefined') return '';
  try {
    const cookieMatch = document.cookie.match(/(?:^|;\s*)_fbc=([^;]+)/);
    if (cookieMatch?.[1]) return cookieMatch[1];

    const stored = sessionStorage.getItem('adlight_fbc');
    if (stored) return stored;

    const fbclid = new URLSearchParams(window.location.search).get('fbclid');
    if (fbclid) {
      const fbc = `fb.1.${Date.now()}.${fbclid}`;
      sessionStorage.setItem('adlight_fbc', fbc);
      return fbc;
    }
    return '';
  } catch {
    return '';
  }
};

// ─── Основная утилита ─────────────────────────────────────────────────────────

export const trackEvent = (
  eventName: string,
  eventData: Record<string, unknown> = {}
): void => {
  if (typeof window === 'undefined') return;

  // Обогащаем данными UTM-меток из sessionStorage (собирает AnalyticsTracker)
  const utm: Record<string, string> = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => {
    const v = sessionStorage.getItem(k);
    if (v) utm[k] = v;
  });

  const payload = {
    eventName,
    eventData: { ...eventData, ...utm },
    clientId: getClientId(),
    fbp: getFbp(),
    fbc: getFbc(),
    eventSourceUrl: window.location.href,
  };

  // 1. Клиентская отправка через gtag.js (чтобы клик мгновенно виден в GA4 DebugView)
  try {
    if (typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', eventName, {
        ...eventData,
        ...utm,
        ...(process.env.NODE_ENV !== 'production' ? { debug_mode: true } : {}),
      });
    }
  } catch (e) {
    // Игнорируем блокировки AdBlock
  }

  // 2. Серверная непреложная отправка через /api/track (Vercel Edge)
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
};
