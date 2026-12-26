'use client';
import { useEffect, useMemo, useState } from 'react';
import JournalNav from './JournalNav';
import WritingList from './WritingList';
import ArchiveList from './ArchiveList';
import Pager from './Pager';
import { useLang } from '@/lib/lang';
import { byDateDesc, getWritings, sortWritings, type SortMode } from '@/lib/content';

export default function InnerPage({ kind }: { kind: 'perspectives' | 'public-history' | 'archive' }) {
  const { d, lang } = useLang();
  const items = useMemo(() => {
    const list = byDateDesc(getWritings(lang).filter((w) => kind === 'archive' || w.category === kind));
    /* 공공역사는 공연 리뷰 → 논문 → 그 외(인터뷰·영상) 순. 같은 종류 안에서는 최신순을 유지한다. */
    const rank = (t?: string) => (t === 'review' ? 0 : t === 'thesis' ? 1 : 2);
    return kind === 'public-history' ? [...list].sort((a, b) => rank(a.type) - rank(b.type)) : list;
  }, [kind, lang]);
  const [tf, setTf] = useState<'all' | 'review' | 'interview' | 'thesis' | 'video'>('all');
  const types = (['all', 'review', 'interview', 'thesis', 'video'] as const).map((k) => ({ k, n: k === 'all' ? items.length : items.filter((w) => w.type === k).length }));
  const [sortBy, setSortBy] = useState<SortMode>('new');
  const [q, setQ] = useState('');
  const byType = kind !== 'archive' && tf !== 'all' ? items.filter((w) => w.type === tf) : items;
  const qq = q.trim().toLowerCase();
  const filtered = qq ? byType.filter((w) => `${w.title} ${w.summary ?? ''} ${w.body ?? ''}`.toLowerCase().includes(qq)) : byType;
  const shown = sortWritings(filtered, sortBy, lang);
  const SIZE = 10;
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [tf, lang, kind, sortBy, q]);
  const pages = Math.max(1, Math.ceil(shown.length / SIZE));
  const cur = Math.min(page, pages);
  const pageItems = kind === 'archive' ? shown : shown.slice((cur - 1) * SIZE, cur * SIZE);
  const title = kind === 'perspectives' ? d.perspectives.title : kind === 'public-history' ? d.publicHistory.title : d.archive.title;
  const lead = kind === 'perspectives' ? d.perspectives.intro : kind === 'public-history' ? d.publicHistory.desc : '';
  const empty = kind === 'perspectives' ? d.perspectives.empty : d.publicHistory.empty;
  return (
    <div className="wrap">
      <JournalNav />
      <section className="jintro inner">
        <h1 className="jtitle">{title}</h1>
        {lead && lead.split('\n\n').map((para, i) => (
          <p key={i} className={kind === 'public-history' ? 'lead sm' : 'lead'}>
            {para.split('\n').map((ln, j) => <span key={j} className="ln">{j > 0 ? ' ' : ''}{ln}</span>)}
          </p>
        ))}
      </section>
      <section className="jsec">
        {kind === 'public-history' && <h2 className="jlabel">{d.publicHistory.projects}</h2>}
        {kind !== 'archive' && items.length > 0 && (
          <div className="ctl">
            <div className="tf" role="group" aria-label={title}>
              {types.filter((t) => t.k === 'all' || t.n > 0).map((t) => (
                <button key={t.k} type="button" aria-pressed={tf === t.k} onClick={() => setTf(t.k)}>
                  {t.k === 'all' ? d.archive.all : t.k === 'video' ? d.type.other : d.type[t.k]} <span className="n">{t.n}</span>
                </button>
              ))}
            </div>
            <div className="srch">
              <label className="sr" htmlFor="iq">{d.archive.search}</label>
              <form className="sbox" role="search" onSubmit={(e) => e.preventDefault()}>
                <input id="iq" type="search" placeholder={d.archive.placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
                <button type="submit">{d.archive.submit}</button>
              </form>
              {q.trim() !== '' && <button type="button" className="clr" onClick={() => setQ('')}>{d.archive.clear}</button>}
            </div>
          </div>
        )}
        {kind !== 'archive' && items.length > 0 && (
          <div className="rowc">
            <p className="cnt" aria-live="polite">{lang === 'ko' ? `${shown.length}${d.archive.count}` : `${shown.length} ${d.archive.count}`}</p>
            <label className="psz">
              <span className="sr">{d.archive.sort}</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortMode)}>
                <option value="new">{d.archive.sortNew}</option>
                <option value="old">{d.archive.sortOld}</option>
                <option value="abc">{d.archive.sortAbc}</option>
              </select>
            </label>
          </div>
        )}
        {kind === 'archive' ? <ArchiveList /> : shown.length === 0 ? <p className="muted" role="status">{items.length === 0 ? empty : d.archive.none}</p> : <WritingList items={pageItems} />}
        {kind !== 'archive' && pages > 1 && <Pager cur={cur} pages={pages} go={setPage} />}
      </section>
    </div>
  );
}
