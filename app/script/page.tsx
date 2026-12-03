import type { Metadata } from 'next';
import ScriptView from '@/components/script/ScriptView';

export const metadata: Metadata = {
  title: '발표 대본 — STARTUP ARENA IR',
  robots: { index: false, follow: false },
};

export default function ScriptPage() {
  return <ScriptView />;
}
