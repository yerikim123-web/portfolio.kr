'use client';
import Link from 'next/link';
import { useLayoutEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/lang';
import type { Writing } from '@/lib/content';

/* 제목을 한 줄에 맞춘다. 넘치면 글자 크기를 18px에서 14px까지 줄이고, 그래도 넘치면 두 줄로 내린다(제목이 잘리지 않게). */
function FitTitle({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = '';
      el.style.whiteSpace = '';
      let size = 18;
      while (el.scrollWidth > el.clientWidth && size > 14) { size -= 0.5; el.style.fontSize = size + 'px'; }
      if (el.scrollWidth > el.clientWidth) el.style.whiteSpace = 'normal';
    };
    fit();
    window.addEventListener('resize', fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener('resize', fit);
  }, [text]);
  return <span ref={ref} className="wl-t">{text}</span>;
}

/* 썸네일을 먼저 보여주고, 누르면 인스타그램 영상을 불러온다(누르기 전에는 외부 요청 없음). */
function VideoFacade({ video, title, label }: { video: NonNullable<Writing['video']>; title: string; label: string }) {
  const [on, setOn] = useState(false);
  if (on || !video.thumb) return <iframe src={video.embed} title={title} loading="lazy" allowFullScreen />;
  return (
    <button type="button" className="vid-th" onClick={() => setOn(true)} aria-label={label}>
      <img src={video.thumb} alt="" />
      <span className="vid-play" aria-hidden="true" />
    </button>
  );
}

const LG: Record<string, Record<string, string>> = {
  ko: { ko: '한', en: '영', de: '독', fr: '불' },
  en: { ko: 'KO', en: 'EN', de: 'DE', fr: 'FR' },
  de: { ko: 'KO', en: 'EN', de: 'DE', fr: 'FR' },
};
export default function WritingList({ items }: { items: Writing[] }) {
  const { d, lang } = useLang();
  return (
    <ul className="wl">
      {items.map((w) => {
        const cat = w.category === 'perspectives' ? d.perspectives.title : d.publicHistory.title;
        const catName = cat.replace(/\(.*\)/, '');
        const typeName = w.type ? d.type[w.type] : '';
        const tag = (
          <>
            <span className="t1">{catName}</span>
            {typeName && <><span className="sep"> · </span><span className="t2">{typeName}</span></>}
          </>
        );
        const cn = w.country ? (d.country as Record<string, string>)[w.country] : '';
        const meta = [w.dateLabel ?? '', cn, w.source].filter(Boolean);
        const lg = w.avail?.map((l) => LG[lang][l]).join(' · ');
        const mt = (meta.length || lg) ? <span className="wl-m">{meta.map((x, i) => <span key={i} className="mp">{x}</span>)}{lg && <span className={meta.length ? 'wl-lg' : 'wl-lg nm'}>{lg}</span>}</span> : null;
        const inner = (
          <>
            <span className="wl-cat">{tag}</span>
            <FitTitle text={w.title} />
            {mt}
            <span className="wl-r" aria-hidden="true">{d.archive.read} {w.url ? '↗' : '→'}</span>
          </>
        );
        if (w.project) {
          const pr = w.project;
          return (
            <li key={w.id} className="proj">
              <div className="wl-sum proj-h">
                <span className="wl-cat">{tag}</span>
                <FitTitle text={w.title} />
                <span className="wl-m">{pr.role} | {pr.period}</span>
              </div>
              <div className="proj-b">
                <p className="proj-s">{pr.summary}</p>
                <ul className="proj-u">{pr.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
                <details className="proj-d">
                  <summary><span className="o-c">{d.video.more}</span><span className="o-o">{d.video.less}</span></summary>
                  <div className="abs-b proj-x">
                    {pr.sections.map((sc, i) => (
                      <section key={i}>
                        <h3>{sc.h}</h3>
                        {sc.p?.map((para, j) => <p key={j}>{para}</p>)}
                        {sc.ul && <ul>{sc.ul.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                      </section>
                    ))}
                  </div>
                </details>
              </div>
            </li>
          );
        }
        if (w.abstract) {
          return (
            <li key={w.id}>
              <details className="abs">
                <summary className="wl-sum">
                  <span className="wl-cat">{tag}</span>
                  <FitTitle text={w.title} />
                  {mt}
                  <span className="wl-r" aria-hidden="true"><span className="o-c">{w.video ? d.video.show : d.abs.show}</span><span className="o-o">{w.video ? d.video.hide : d.abs.hide}</span></span>
                </summary>
                <div className="abs-b">
                  {w.abstract.text.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
                  {w.abstract.keywords && <p className="abs-k"><b>{d.abs.keywords}</b> {w.abstract.keywords}</p>}
                  {w.interviewee && <p className="abs-k"><b>{d.video.who}</b> {w.interviewee}</p>}
                  {w.video && (
                    <div className="vid">
                      <VideoFacade video={w.video} title={w.title} label={`${w.title} – ${d.video.show}`} />
                      <a className="vid-l" href={w.video.url} target="_blank" rel="noopener">{d.video.open} ↗</a>
                    </div>
                  )}
                </div>
              </details>
            </li>
          );
        }
        return (
          <li key={w.id}>
            {w.url ? <a href={w.url} target="_blank" rel="noopener">{inner}</a> : <Link href={`/journal/read/${w.slug}/${lang}/`}>{inner}</Link>}
          </li>
        );
      })}
    </ul>
  );
}
