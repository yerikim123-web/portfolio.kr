'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { defaultLocale, dicts, isLocale, LANG_KEY, type Dict, type Locale } from '@/i18n';

type Ctx = { lang: Locale; d: Dict; setLang: (l: Locale) => void };
const LangContext = createContext<Ctx>({ lang: defaultLocale, d: dicts[defaultLocale], setLang: () => {} });

/* 글 페이지 주소: /journal/read/<번호>/<ko|en|de>/ — 주소의 언어가 가장 먼저 적용된다 */
const READ_RE = /^(\/journal\/read\/[^/]+)(?:\/(ko|en|de))?\/?$/;

export function detectLang(): Locale {
  try {
    const m = location.pathname.match(READ_RE);
    if (m && isLocale(m[2])) return m[2];
    const q = new URLSearchParams(location.search).get('lang');
    if (isLocale(q)) return q;
    const s = localStorage.getItem(LANG_KEY);
    if (isLocale(s)) return s;
  } catch {}
  const n = (navigator.language || 'ko').slice(0, 2);
  return isLocale(n) ? n : defaultLocale;
}

/* 글 페이지에서 언어를 바꾸면 주소 끝의 언어도 같이 바꾼다 (새로고침 없이) */
function syncUrl(l: Locale) {
  try {
    const m = location.pathname.match(READ_RE);
    if (!m || m[2] === l) return;
    history.replaceState(null, '', `${m[1]}/${l}/${location.search}${location.hash}`);
  } catch {}
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Locale>(defaultLocale);
  useEffect(() => {
    const l = detectLang();
    setLangState(l);
    document.documentElement.removeAttribute('data-pending');
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l: Locale) => {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch {}
    syncUrl(l);
  }, []);
  return <LangContext.Provider value={{ lang, d: dicts[lang], setLang }}>{children}</LangContext.Provider>;
}
export const useLang = () => useContext(LangContext);
