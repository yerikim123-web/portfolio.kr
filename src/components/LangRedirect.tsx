'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { detectLang } from '@/lib/lang';

/* 예전 주소 /journal/read/1/ 로 들어오면 /journal/read/1/<언어>/ 로 보낸다 */
export default function LangRedirect({ no }: { no: string }) {
  const router = useRouter();
  useEffect(() => { router.replace(`/journal/read/${no}/${detectLang()}/`); }, [no, router]);
  return null;
}
