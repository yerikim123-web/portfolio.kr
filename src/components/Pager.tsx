'use client';
import { useLang } from '@/lib/lang';

/* « ‹ 1 2 3 › » — 페이지가 많으면 현재 페이지 주변만 보이고 나머지는 … 로 줄인다 */
function list(cur: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const s = new Set([1, pages, cur - 1, cur, cur + 1]);
  const nums = [...s].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  nums.forEach((n, i) => { if (i > 0 && n - nums[i - 1] > 1) out.push('…'); out.push(n); });
  return out;
}

export default function Pager({ cur, pages, go }: { cur: number; pages: number; go: (n: number) => void }) {
  const { d } = useLang();
  const t = (n: number) => { go(n); window.scrollTo(0, 0); };
  return (
    <nav className="pager" aria-label="Pagination">
      <button type="button" disabled={cur <= 1} onClick={() => t(1)} aria-label={d.archive.first}>«</button>
      <button type="button" disabled={cur <= 1} onClick={() => t(cur - 1)} aria-label={d.archive.prev}>‹</button>
      {list(cur, pages).map((n, i) => n === '…'
        ? <span key={`e${i}`} className="dots" aria-hidden="true">…</span>
        : <button key={n} type="button" aria-current={n === cur ? 'page' : undefined} onClick={() => t(n)}>{n}</button>)}
      <button type="button" disabled={cur >= pages} onClick={() => t(cur + 1)} aria-label={d.archive.next}>›</button>
      <button type="button" disabled={cur >= pages} onClick={() => t(pages)} aria-label={d.archive.last}>»</button>
    </nav>
  );
}
