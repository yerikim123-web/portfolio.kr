'use client';
import Link from 'next/link';
import { Fragment, useEffect, useState } from 'react';
import JournalNav from './JournalNav';
import { useLang } from '@/lib/lang';
import { articleBody, articleIdByNo, articleLangs, formatDate, getWritings } from '@/lib/content';

/* 본문 표기: 빈 줄로 문단 구분, ## 소제목, ### 작은 소제목, - 목록, > 인용, ![설명](이미지 주소) 이미지,
   **굵게**, *기울임*, [글자](https://주소) 링크 */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[\^\d+\]|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        let m: RegExpMatchArray | null;
        if ((m = p.match(/^\[\^(\d+)\]$/))) return <sup key={i}>{m[1]}</sup>;
        if ((m = p.match(/^\*\*\*([^*]+)\*\*\*$/))) return <strong key={i}><em>{m[1]}</em></strong>;
        if ((m = p.match(/^\*\*([^*]+)\*\*$/))) return <strong key={i}>{m[1]}</strong>;
        if ((m = p.match(/^\*([^*]+)\*$/))) return <em key={i}>{m[1]}</em>;
        if ((m = p.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/))) return <a key={i} href={m[2]} target="_blank" rel="noopener">{m[1]}</a>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

function Body({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        let m: RegExpMatchArray | null;
        if (/^\[\^\d+\]:/.test(b)) {
          if (i > 0 && /^\[\^\d+\]:/.test(blocks[i - 1])) return null;
          const group: RegExpMatchArray[] = [];
          for (let j = i; j < blocks.length; j++) { const x = blocks[j].match(/^\[\^(\d+)\]:\s*([\s\S]*)$/); if (!x) break; group.push(x); }
          return <ol key={i} className="ar-fn">{group.map((x) => <li key={x[1]}><span>{x[1]}</span> <Inline text={x[2]} /></li>)}</ol>;
        }
        if (b.startsWith('^ ')) return <p key={i} className="ar-credit"><Inline text={b.slice(2)} /></p>;
        if (b.startsWith('### ')) return <h3 key={i}><Inline text={b.slice(4)} /></h3>;
        if (b.startsWith('## ')) return <h2 key={i}><Inline text={b.slice(3)} /></h2>;
        if ((m = b.match(/^!\[([^\]]*)\]\(((?:\/|https:\/\/)[^)\s]+)\)$/))) {
          return <figure key={i}><img src={m[2]} alt={m[1]} loading="lazy" />{m[1] && <figcaption>{m[1]}</figcaption>}</figure>;
        }
        const lines = b.split('\n');
        if (lines.every((l) => l.startsWith('- '))) return <ul key={i}>{lines.map((l, j) => <li key={j}><Inline text={l.slice(2)} /></li>)}</ul>;
        if (lines.every((l) => l.startsWith('> '))) return <blockquote key={i}><Inline text={lines.map((l) => l.slice(2)).join(' ')} /></blockquote>;
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={l} /></Fragment>)}</p>;
      })}
    </>
  );
}

const LANG_NAME = { ko: '한국어', en: 'English', de: 'Deutsch' } as const;

export default function ArticleView({ no }: { no?: string }) {
  const { d, lang } = useLang();
  const [id, setId] = useState<string | null | undefined>(no ? articleIdByNo(no) ?? null : undefined);
  useEffect(() => { if (!no) setId(new URLSearchParams(location.search).get('id')); }, [no]);
  const have = id ? articleLangs(id) : [];
  const useL = have.includes(lang) ? lang : have.includes('en') ? 'en' : have[0];
  const w = id && useL ? getWritings(useL).find((x) => x.id === id) : undefined;
  const body = id && useL ? articleBody(id, useL) : undefined;
  useEffect(() => { if (w) document.title = `${w.title} | Yeri Kim`; }, [w?.title]);
  if (id === undefined) return <div className="wrap"><JournalNav /></div>;
  if (!w || !body || !useL) {
    return <div className="wrap"><JournalNav /><section className="ar"><p className="muted">{d.archive.none}</p></section></div>;
  }
  const catTitle = w.category === 'perspectives' ? d.perspectives.title : d.publicHistory.title;
  const catName = catTitle.replace(/\(.*\)/, '');
  const meta = [w.date ? formatDate(w.date, lang) : '', w.source].filter(Boolean).join(' · ');
  return (
    <div className="wrap">
      <JournalNav />
      <article className="ar">
        <nav className="ar-bc" aria-label="Breadcrumb">
          <Link href="/journal/">{d.nav.journal}</Link>
          <span className="sep" aria-hidden="true">&gt;</span>
          <Link href="/journal/archive/">{d.journal.archive}</Link>
          <span className="sep" aria-hidden="true">&gt;</span>
          <Link href={`/journal/${w.category}/`}>{catName}{w.type ? ` · ${d.type[w.type]}` : ''}</Link>
        </nav>
        <h1 className="ar-h">{w.title}</h1>
        <p className="ar-meta">{meta && <span>{meta}</span>}<span className="ar-lg">{LANG_NAME[useL]}</span></p>
        {useL !== lang && <p className="ar-note">{d.article.only.replace('{l}', d.article.ln[useL])}</p>}
        <div className="ar-grid">
          <div className="ar-b" lang={useL}><Body text={body} /></div>
          {w.related && (
            <aside className="ar-side">
              {w.related.performance && (
                <div className="ar-sg">
                  <h2>{d.article.perfH}</h2>
                  <a href={w.related.performance} target="_blank" rel="noopener"><span>{w.related.performanceName} ↗</span>{w.related.venueName && <small>{w.related.venueName}</small>}</a>
                </div>
              )}
              {!!w.related.creatives?.length && (
                <div className="ar-sg">
                  <h2>{d.article.crH}</h2>
                  {w.related.creatives.map((c) => <a key={c.url} href={c.url} target="_blank" rel="noopener"><span>{c.name} ↗</span><small>{d.article.actor}</small></a>)}
                </div>
              )}
            </aside>
          )}
        </div>
      </article>
    </div>
  );
}
