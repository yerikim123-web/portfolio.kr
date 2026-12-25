import type { Metadata } from 'next';
import ArticleView from '@/components/ArticleView';
import LangRedirect from '@/components/LangRedirect';
import { articleNos } from '@/lib/content';

export const dynamicParams = false;
export const metadata: Metadata = { title: '글 | Yeri Kim' };
export function generateStaticParams() { return articleNos().map((no) => ({ no })); }
export default async function Page({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  return <><LangRedirect no={no} /><ArticleView no={no} /></>;
}
