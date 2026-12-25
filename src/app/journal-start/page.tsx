import JournalHome from '@/components/JournalHome';
import type { Metadata } from 'next';

/* 저널 전용 사이트(주소에 journal이 들어간 사이트)의 첫 화면. vercel.json 이 이 주소의 / 를 여기로 보낸다.
   링크 미리보기에 뜨는 제목·소개글은 아래 두 줄에서 바꾼다. */
const TITLE = '김예리 Yeri Kim';
const DESC = '비평, 공연 리뷰, 인터뷰, 공공역사';
export const metadata: Metadata = { title: TITLE, description: DESC, openGraph: { title: TITLE, description: DESC } };
export default function Page() { return <JournalHome hero />; }
