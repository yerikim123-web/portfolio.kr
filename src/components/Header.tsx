'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLang } from '@/lib/lang';
import { locales } from '@/i18n';

export default function Header() {
  const { lang, d, setLang } = useLang();
  const path = usePathname() || '/';
  const inJournal = path.startsWith('/journal');
  /* 주소에 journal이 들어간 저널 전용 사이트에서는 업무 포트폴리오 전환 버튼을 숨기고 로고·집 버튼을 저널 첫 화면으로 보낸다. */
  const [jo, setJo] = useState(false);
  useEffect(() => { setJo(/journal/i.test(location.hostname)); }, []);
  const homeHref = jo ? '/journal-start/' : '/home/';
  return (
    <header className="hd">
      <div className="wrap hd-in">
        <div className="bw">
          <Link className="brand" href={homeHref}>{d.brand}</Link>
          <Link className="homebtn" href={homeHref} aria-label={d.nav.home} title={d.nav.home}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h4.5v-5.5h4V20h4.5V10"/></svg>
          </Link>
        </div>
        {!jo && (
          <nav className="toggle" aria-label={d.nav.main}>
            <a href="/portfolio/">{d.nav.portfolio}</a>
            <Link href="/journal/" aria-current={inJournal ? 'page' : undefined}>{d.nav.journal}</Link>
          </nav>
        )}
        <div className="lang" role="group" aria-label="Language">
          {locales.map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={l === lang} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>
    </header>
  );
}
