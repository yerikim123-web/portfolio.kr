import type { Metadata } from 'next';
import ArticleView from '@/components/ArticleView';
import { articleNos } from '@/lib/content';
import { locales } from '@/i18n';

/* /journal/read/<번호>/<ko|en|de>/ */
export const dynamicParams = false;
export const metadata: Metadata = { title: '글 | Yeri Kim' };
export function generateStaticParams() {
  return articleNos().flatMap((no) => locales.map((lang) => ({ no, lang })));
}
export default async function Page({ params }: { params: Promise<{ no: string; lang: string }> }) {
  const { no } = await params;
  return <ArticleView no={no} />;
}
