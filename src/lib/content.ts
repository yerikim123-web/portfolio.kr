import type { Locale } from '@/i18n';
import raw from '@/data/writings.json';
import articles from '@/data/articles.json';

/* 실제 글은 운영자가 제공한 것만 넣는다. 분류는 시선과 공공역사 두 가지뿐이다(글 유형 없음). */
export type Category = 'perspectives' | 'public-history';

export type Project = { role: string; period: string; summary: string; bullets: string[]; sections: { h: string; p?: string[]; ul?: string[] }[] };

export type Writing = {
  id: string;
  title: string;
  category: Category;
  url?: string;       // 외부 링크. 외부 URL 또는 내부 글(slug) 중 하나는 필수
  slug?: string;      // 내부 글이면 /journal/read/:slug/ (글 번호 no)
  summary?: string;
  body?: string;      // 관리자가 저장한 본문 (검색 대상)
  image?: string;     // 시선·공공역사 목록과 상세에서만. 홈과 아카이브에서는 쓰지 않는다
  date?: string;      // YYYY-MM-DD, 선택
  dateLabel?: string; // 언어별 표기
  language?: Locale;
  performance?: string;
  venue?: string;
  source?: string;
  type?: 'review' | 'interview' | 'thesis' | 'video' | 'project';
  sortKey?: string;   // 목록 정렬용(표시 안 함)
  project?: Project;  // 프로젝트 항목: 목록에 요약이 보이고 펼치면 상세
  video?: { url: string; embed: string; thumb?: string };  // 영상 항목: 펼치면 영상이 나온다
  interviewee?: string;
  abstract?: { text: string; keywords?: string };  // 있으면 링크 대신 펼쳐보기 목록 항목
  avail?: string[];   // ITDb에서 제공되는 언어 (ko·en·de·fr)
  related?: { performance?: string; performanceName?: string; venueName?: string; creatives?: { url: string; name: string }[] };  // ITDb 공연·인물 링크(사이트 안 글)
  country?: string;   // ISO 국가 코드 (DE, KR, NL, CH)
};

/* 사이트 안에서 읽는 글(ITDb에 올리지 않는 글). 본문은 articles.json에 글 번호별·언어별로 넣는다. */
const ART = articles as Record<string, Partial<Record<Locale, string>>>;
export const articleLangs = (id: string): Locale[] => (['ko', 'en', 'de'] as Locale[]).filter((l) => !!ART[id]?.[l]);
/* 주소 /journal/read/1/ 의 숫자 = writings.json 항목의 "no" */
export const articleNos = (): string[] => (raw as Raw[]).filter((r) => ART[r.id] && r.no != null).map((r) => String(r.no));
export const articleIdByNo = (no: string): string | undefined => (raw as Raw[]).find((r) => ART[r.id] && String(r.no) === no)?.id;
export const articleBody = (id: string, lang: Locale): string | undefined => ART[id]?.[lang];

type Raw = { no?: number; avail?: string[]; id: string; category: Category; langs: string[]; titles: Partial<Record<Locale, string>>; performance: string | null; venue: string | null; performanceT?: Partial<Record<Locale, string>>; venueT?: Partial<Record<Locale, string>>; linkLang?: Partial<Record<Locale, Locale>>; country?: string | null; type?: 'review' | 'interview' | 'thesis' | 'video' | 'project'; sortKey?: string; project?: Partial<Record<Locale, Project>>; date?: string; video?: { url: string; embed: string; thumb?: string }; interviewee?: Partial<Record<Locale, string>>; abstract?: Partial<Record<Locale, { text: string; keywords?: string }>>; metaT?: Partial<Record<Locale, string>>; related?: { performance?: string; creatives?: { url: string; name: Partial<Record<Locale, string>> }[] } };
const PARAM: Record<Locale, string> = { ko: 'kr', en: 'en', de: 'de' };
const BASE = 'https://internationaltheatredatabase.com/article/';

/* 언어별 목록. 해당 언어로 제공되는 글만 포함하고, 제목이 없으면 한국어 제목을 쓴다. 링크 끝 ?lang= 값이 언어를 결정한다. */
/* 날짜 표기: 한국어 2026.11.28 / 영어(미국식) Nov 28, 2026 / 독일어 28.11.2026 */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function formatDate(iso: string, lang: Locale): string {
  const [y, m, d] = iso.split('-');
  if (lang === 'en') return `${MON[+m - 1]} ${+d}, ${y}`;
  if (lang === 'de') return `${d}.${m}.${y}`;
  return `${y}.${m}.${d}`;
}
export function getWritings(lang: Locale): Writing[] {
  return (raw as Raw[])
    .filter((r) => r.langs.includes(lang))
    .map((r) => ({
      id: r.id,
      title: r.titles[lang] ?? (lang === 'de' ? r.titles.en : undefined) ?? r.titles.ko ?? '',
      category: r.category,
      slug: ART[r.id] && r.no != null ? String(r.no) : undefined,
      url: r.abstract || r.project || ART[r.id] ? undefined : `${BASE}${r.id}?lang=${PARAM[r.linkLang?.[lang] ?? lang]}`,
      abstract: r.abstract?.[lang],
      body: r.abstract?.[lang]?.text ?? r.project?.[lang]?.summary ?? ART[r.id]?.[lang],
      language: lang,
      type: r.type,
      date: r.date,
      sortKey: r.sortKey,
      project: r.project?.[lang],
      dateLabel: r.date ? formatDate(r.date, lang) : undefined,
      video: r.video,
      interviewee: r.interviewee?.[lang],
      country: r.country ?? undefined,
      avail: r.avail,
      related: r.related ? { performance: r.related.performance, performanceName: r.performanceT?.[lang] ?? r.performance ?? undefined, venueName: r.venueT?.[lang] ?? r.venue ?? undefined, creatives: r.related.creatives?.map((c) => ({ url: c.url, name: c.name[lang] ?? c.name.en ?? c.name.ko ?? '' })) } : undefined,
      source: r.metaT?.[lang] ?? ([r.performanceT?.[lang] ?? r.performance, r.venueT?.[lang] ?? r.venue].filter(Boolean).join(' · ') || undefined),
    }));
}
/* Journal 홈 미리보기 3개. 지정한 글을 먼저 쓰고, 해당 언어로 없는 글은 다음 최신 글로 채운다. */
export const FEATURED_IDS = ['439', '395', '383'];
export function getFeatured(lang: Locale): Writing[] {
  const all = byDateDesc(getWritings(lang));
  const pick = FEATURED_IDS.map((id) => all.find((w) => w.id === id)).filter((w): w is Writing => !!w);
  const rest = all.filter((w) => !FEATURED_IDS.includes(w.id));
  return [...pick, ...rest].slice(0, 3);
}
/* 최신순. 날짜는 쓰지 않으므로 ITDb 글 번호가 큰 순서(= 목록 순서)를 유지한다. */
export function byDateDesc(list: Writing[]): Writing[] {
  /* 날짜가 있는 항목(영상 등)은 ITDb 글보다 위에, 날짜 최신순으로 둔다. */
  return [...list].sort((a, b) => (a.date || b.date || a.sortKey || b.sortKey) ? (b.sortKey ?? b.date ?? '').localeCompare(a.sortKey ?? a.date ?? '') : Number(b.id) - Number(a.id));
}

/* 정렬 선택: 'new' 최신순, 'old' 오래된순(날짜 있는 글 먼저, 날짜 없는 글은 아래), 'abc' 제목 가나다·알파벳순 */
export type SortMode = 'new' | 'old' | 'abc';
export function sortWritings(list: Writing[], mode: SortMode, lang: string): Writing[] {
  if (mode === 'abc') return [...list].sort((a, b) => a.title.localeCompare(b.title, lang));
  if (mode === 'old') {
    const key = (w: Writing) => w.sortKey ?? w.date ?? '';
    const dated = list.filter((w) => key(w)).sort((a, b) => key(a).localeCompare(key(b)));
    return [...dated, ...list.filter((w) => !key(w))];
  }
  return list;
}
