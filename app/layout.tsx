import type { Metadata, Viewport } from 'next';
import { Archivo, Geist_Mono } from 'next/font/google';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'STARTUP ARENA — IR Deck 2026.12',
  description:
    '창업캠프의 하루를, 진짜 사업계획으로. 대학 창업캠프에서 모든 팀이 문제 정의부터 발표 덱까지 완성하게 하는 캠프 운영 플랫폼, 스타트업 아레나의 IR 발표 자료입니다.',
  icons: { icon: '/brand-mark.svg' },
};

export const viewport: Viewport = {
  themeColor: '#17150f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${archivo.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
